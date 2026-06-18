import { generateDeepSeekChatResponse, getDeepSeekModel, isDeepSeekConfigured } from "@/lib/llm/deepseek-provider";
import { generateOpenAIChatResponse, getOpenAIModel, isOpenAIConfigured } from "@/lib/llm/openai-provider";
import { llmProviders, type GenerateChatResponseInput, type GenerateChatResponseResult, type LlmProvider, type ProviderStatus } from "@/lib/llm/types";

export type { GenerateChatResponseInput, GenerateChatResponseResult, LlmMessage, LlmProvider, ProviderStatus } from "@/lib/llm/types";

export function normalizeLlmProvider(provider?: string | null): LlmProvider {
  return llmProviders.includes(provider as LlmProvider) ? (provider as LlmProvider) : "openai";
}

export function getDefaultLlmProvider() {
  return normalizeLlmProvider(process.env.DEFAULT_LLM_PROVIDER);
}

export async function generateChatResponse(input: GenerateChatResponseInput): Promise<GenerateChatResponseResult> {
  const provider = normalizeLlmProvider(input.provider ?? process.env.DEFAULT_LLM_PROVIDER);

  if (provider === "deepseek") {
    return generateDeepSeekChatResponse(input);
  }

  return generateOpenAIChatResponse(input);
}

export function getProviderStatuses(): ProviderStatus[] {
  return [
    {
      provider: "openai",
      label: "ChatGPT / OpenAI",
      configured: isOpenAIConfigured(),
      defaultModel: getOpenAIModel()
    },
    {
      provider: "deepseek",
      label: "DeepSeek",
      configured: isDeepSeekConfigured(),
      defaultModel: getDeepSeekModel()
    }
  ];
}
