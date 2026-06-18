import OpenAI from "openai";
import type { GenerateChatResponseInput, GenerateChatResponseResult, LlmMessage } from "@/lib/llm/types";

const defaultDeepSeekModel = "deepseek-chat";

export function getDeepSeekModel(model?: string) {
  return model || process.env.DEEPSEEK_MODEL || defaultDeepSeekModel;
}

export function isDeepSeekConfigured() {
  return Boolean(process.env.DEEPSEEK_API_KEY);
}

export async function generateDeepSeekChatResponse(input: Omit<GenerateChatResponseInput, "provider"> & { messages: LlmMessage[] }): Promise<GenerateChatResponseResult> {
  if (!process.env.DEEPSEEK_API_KEY) {
    throw new Error("DeepSeek API key is not configured. Please add DEEPSEEK_API_KEY.");
  }

  const model = getDeepSeekModel(input.model);
  const client = new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: "https://api.deepseek.com"
  });
  const response = await client.chat.completions.create({
    model,
    temperature: input.temperature ?? 0.2,
    messages: input.messages
  });

  return {
    content: response.choices[0]?.message?.content?.trim() ?? "",
    provider: "deepseek",
    model
  };
}
