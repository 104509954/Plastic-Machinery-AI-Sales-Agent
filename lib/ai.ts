import OpenAI from "openai";
import { z } from "zod";
import { leadExtractionPrompt, systemPrompt } from "@/lib/prompts";
import type { Lead } from "@/lib/types";
import { productKnowledgeText } from "@/data/products";
import { buildRagContext, searchRelevantChunks } from "@/lib/vector-search";
import { saveConversationMessage, saveOrUpdateLead } from "@/lib/supabase-data";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const leadSchema = z.object({
  customerName: z.string().default(""),
  companyName: z.string().default(""),
  contactMethod: z.string().default(""),
  productInterest: z.string().default(""),
  materialType: z.string().default(""),
  requiredCapacity: z.string().default(""),
  budgetRange: z.string().default(""),
  urgency: z.string().default(""),
  notes: z.string().default(""),
  conversationSummary: z.string().default("")
});

export type ChatResult = {
  answer: string;
  sources: { source: string; score: number; text: string }[];
  lead: Lead | null;
  leadSaved: boolean;
  mode: "openai" | "offline";
};

function offlineAnswer(question: string, context: string, hasSources: boolean) {
  const lower = question.toLowerCase();
  const wantsCrusher = /破碎|crusher|crush|废料|水口/.test(lower);
  const wantsMixer = /混料|搅拌|mixer|mix/.test(lower);
  const wantsCooling = /冷却|cooling|tower|水温/.test(lower);
  const wantsLoader = /吸料|上料|loader|vacuum/.test(lower);
  const wantsLine = /产线|整线|solution|line|工厂/.test(lower);

  const recommendations = [
    wantsCrusher ? "塑料破碎机：适合处理水口料、边角料和回收废塑料，选型重点是材料硬度、最大料块尺寸、筛网孔径和 kg/h 产能。" : "",
    wantsMixer ? "塑料混料机：适合原料、色母和回收料混合，选型重点是单批重量、混合均匀度、是否频繁换色。" : "",
    wantsCooling ? "冷却塔：适合注塑机、挤出线和模具循环水降温，选型需要设备数量、热负荷、进出水温和当地气候。" : "",
    wantsLoader ? "真空吸料机：适合颗粒料自动上料，选型重点是输送距离、高度、小时用料量和粉尘情况。" : "",
    wantsLine ? "整线方案：适合新建工厂或扩产项目，需要材料、目标产能、厂房布局、自动化程度和预算范围。" : ""
  ].filter(Boolean);

  const base = recommendations.length
    ? recommendations.join("\n")
    : "我可以帮助你做塑料辅机初步选型。请先说明材料类型、设备用途、目标产能、现场设备数量和预算范围。";

  return [
    hasSources ? "根据已上传文档和当前产品知识，我的初步建议如下：" : "目前没有检索到足够匹配的上传文档，下面是基于通用产品知识的谨慎建议：",
    base,
    "",
    "为了准备更准确的报价，请补充：1）材料类型；2）每小时或每天处理量；3）现有设备/产线情况；4）目标机器；5）联系人和电话/邮箱。",
    context ? "\n参考上下文已用于辅助判断，但离线模式不会调用大模型生成详细答案。" : ""
  ].join("\n");
}

async function callOpenAI(messages: { role: "system" | "user" | "assistant"; content: string }[]) {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.chat.completions.create({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0.2,
    messages
  });
  return response.choices[0]?.message?.content?.trim() ?? "";
}

async function extractLead(messages: ChatMessage[], answer: string): Promise<Lead | null> {
  const transcript = [...messages, { role: "assistant" as const, content: answer }]
    .map((message) => `${message.role}: ${message.content}`)
    .join("\n");

  if (!process.env.OPENAI_API_KEY) {
    const text = transcript;
    const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    const contactMatch = text.match(/(?:电话|手机|微信|邮箱|email|phone|tel)(?:\s+is)?[:：\s]*([A-Za-z0-9@._+\-\u4e00-\u9fa5]{5,})/i);
    const capacityMatch = text.match(/(\d+\s*(?:kg\/h|公斤\/小时|吨\/天|t\/d|台|kg|公斤))/i);
    const productMatch = text.match(/(破碎机|混料机|冷却塔|吸料机|上料机|生产线|crusher|mixer|cooling tower|loader)/i);
    const materialMatch = text.match(/\b(PP|PE|ABS|PC|PET|PVC|PA|PS)\b/i);
    if (!contactMatch && !capacityMatch && !productMatch) return null;
    return {
      customerName: "",
      companyName: "",
      contactMethod: emailMatch?.[0] ?? contactMatch?.[1] ?? "",
      productInterest: productMatch?.[1] ?? "",
      materialType: materialMatch?.[1]?.toUpperCase() ?? "",
      requiredCapacity: capacityMatch?.[1] ?? "",
      budgetRange: "",
      urgency: "",
      notes: "Offline extraction; please review manually.",
      conversationSummary: transcript.slice(-900)
    };
  }

  try {
    const raw = await callOpenAI([
      { role: "system", content: leadExtractionPrompt },
      { role: "user", content: transcript }
    ]);
    const parsed = leadSchema.parse(JSON.parse(raw));
    const usefulFields = [
      parsed.contactMethod,
      parsed.productInterest,
      parsed.materialType,
      parsed.requiredCapacity,
      parsed.customerName,
      parsed.companyName
    ].filter(Boolean);
    return usefulFields.length >= 2 ? parsed : null;
  } catch {
    return null;
  }
}

export async function answerChat(messages: ChatMessage[], sessionId = crypto.randomUUID()): Promise<ChatResult> {
  const latest = messages.at(-1)?.content ?? "";
  await saveConversationMessage(sessionId, "user", latest);

  const retrieved = await searchRelevantChunks(latest, 5);
  const context = buildRagContext(retrieved);
  const hasSources = retrieved.length > 0;

  const answer = process.env.OPENAI_API_KEY
    ? await callOpenAI([
        { role: "system", content: systemPrompt },
        {
          role: "user",
          content: [
            `上传文档检索结果：\n${context || "没有检索到相关上传文档。"}`,
            `通用产品知识：\n${productKnowledgeText()}`,
            "请回答客户最新问题。如果使用上传文档，请引用来源；如果没有相关文档，明确说明并只给通用建议。"
          ].join("\n\n")
        },
        ...messages
      ])
    : offlineAnswer(latest, context, hasSources);

  const lead = await extractLead(messages, answer);
  let leadSaved = false;
  if (lead) {
    const savedLeadId = await saveOrUpdateLead(lead);
    leadSaved = savedLeadId !== "supabase-not-configured";
  }

  await saveConversationMessage(sessionId, "assistant", answer);

  return {
    answer,
    sources: retrieved.map((chunk) => ({
      source: chunk.source_name,
      score: Number(chunk.similarity.toFixed(3)),
      text: chunk.content.slice(0, 260)
    })),
    lead,
    leadSaved,
    mode: process.env.OPENAI_API_KEY ? "openai" : "offline"
  };
}
