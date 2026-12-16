import { createGoogleGenerativeAI } from "@ai-sdk/google";
import "dotenv/config"
const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!apiKey) {
  throw new Error("Gemini API key is not available");
}

export const googleProvider = createGoogleGenerativeAI({
  apiKey,
});