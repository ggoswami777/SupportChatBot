import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createClient } from "@supabase/supabase-js";
import "dotenv/config"

const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

if (!apiKey) {
  throw new Error("Gemini API key is not available");
}

export const googleProvider = createGoogleGenerativeAI({
  apiKey,
});

// supabase config
const supabasePrivateKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!supabasePrivateKey) throw new Error(`SUPABASE_SERVICE_ROLE_KEY is missing or invalid`);
const url=process.env.SUPABASE_URL;
if(!url) throw new Error(`SUPABASE_URL is missing or invalid`);
export const supabase=createClient(url,supabasePrivateKey);