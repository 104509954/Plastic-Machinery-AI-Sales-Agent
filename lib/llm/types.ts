export const llmProviders = ["openai", "deepseek"] as const;

export type LlmProvider = (typeof llmProviders)[number];

export type LlmMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type GenerateChatResponseInput = {
  provider?: string;
  messages: LlmMessage[];
  temperature?: number;
  model?: string;
};

export type GenerateChatResponseResult = {
  content: string;
  provider: LlmProvider;
  model: string;
};

export type ProviderStatus = {
  provider: LlmProvider;
  label: string;
  configured: boolean;
  defaultModel: string;
};
