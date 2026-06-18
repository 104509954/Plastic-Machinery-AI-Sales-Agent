import OpenAI from "openai";
import type { GenerateChatResponseInput, GenerateChatResponseResult, LlmMessage } from "@/lib/llm/types";

const defaultOpenAIModel = "gpt-4o-mini";

export function getOpenAIModel(model?: string) {
  return model || process.env.OPENAI_MODEL || defaultOpenAIModel;
}

export function isOpenAIConfigured() {
  return Boolean(process.env.OPENAI_API_KEY);
}

export async function generateOpenAIChatResponse(input: Omit<GenerateChatResponseInput, "provider"> & { messages: LlmMessage[] }): Promise<GenerateChatResponseResult> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OpenAI API key is not configured. Please add OPENAI_API_KEY.");
  }

  const model = getOpenAIModel(input.model);
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.chat.completions.create({
    model,
    temperature: input.temperature ?? 0.2,
    messages: input.messages
  });

  return {
    content: response.choices[0]?.message?.content?.trim() ?? "",
    provider: "openai",
    model
  };
}
