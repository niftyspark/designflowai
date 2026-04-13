import OpenAI from 'openai';

let aiClientInstance: OpenAI | null = null;

export function getAIClient(): OpenAI {
  if (!aiClientInstance) {
    const apiKey = process.env.FOUREVERLAND_API_KEY;
    if (!apiKey) {
      // During build or if key is missing, we return a mock or throw only when used
      console.warn('FOUREVERLAND_API_KEY is missing. AI features will not work.');
    }
    aiClientInstance = new OpenAI({
      baseURL: 'https://ai.api.4everland.org/api/v1',
      apiKey: apiKey || 'missing-key',
      defaultHeaders: {
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://designflow.ai',
        'X-Title': 'DesignFlow AI',
      },
    });
  }
  return aiClientInstance;
}

// Model configurations
export const AI_MODELS = {
  // Primary design reasoning — best for complex design planning
  DESIGN_PLANNER: 'anthropic/claude-sonnet-4.6',
  
  // Complex multi-step tasks — highest capability
  ORCHESTRATOR: 'anthropic/claude-opus-4.6',
  
  // Multi-agent coordination
  MULTI_AGENT: 'x-ai/grok-4.20-multi-agent-beta',
  
  // Fast iterations and simple edits
  FAST_EDIT: 'z-ai/glm-5-turbo',
} as const;

// Helper for structured AI calls
export async function aiChat(options: {
  model: string;
  messages: OpenAI.Chat.ChatCompletionMessageParam[];
  temperature?: number;
  maxTokens?: number;
  responseFormat?: { type: 'json_object' };
  stream?: boolean;
}) {
  const client = getAIClient();
  const response = await client.chat.completions.create({
    model: options.model,
    messages: options.messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4096,
    response_format: options.responseFormat,
    stream: options.stream ?? false,
  });

  return response;
}

// Streaming helper
export async function* aiChatStream(options: {
  model: string;
  messages: OpenAI.Chat.ChatCompletionMessageParam[];
  temperature?: number;
  maxTokens?: number;
}) {
  const client = getAIClient();
  const stream = await client.chat.completions.create({
    model: options.model,
    messages: options.messages,
    temperature: options.temperature ?? 0.7,
    max_tokens: options.maxTokens ?? 4096,
    stream: true,
  });

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) yield content;
  }
}
