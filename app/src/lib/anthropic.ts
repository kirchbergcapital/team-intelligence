import Anthropic from "@anthropic-ai/sdk";

// API key must be loaded from environment — never hardcode
const apiKey = process.env.ANTHROPIC_API_KEY;

if (!apiKey && process.env.NODE_ENV !== "test") {
  console.warn(
    "[anthropic] ANTHROPIC_API_KEY is not set. AI agent features will fail. " +
    "Load from Apple Keychain: security find-generic-password -s dev-api-keys -a ANTHROPIC_API_KEY -w"
  );
}

export const anthropic = new Anthropic({
  apiKey: apiKey ?? "missing-key",
});

export const AI_MODEL = "claude-sonnet-4-6";
export const AI_MAX_TOKENS = 4096;
