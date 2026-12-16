import { embedMany } from "ai";
import { googleProvider } from "./config.js";

const content = [
  "This text will be converted to an embedding",
];

async function main() {
  const { embeddings } = await embedMany({
    model: googleProvider.textEmbeddingModel("gemini-embedding-001"),
    values: content,
  });

  console.log("Count:", embeddings.length);
  console.log("Vector length:", embeddings[0].length);
  console.log("First 5 values:", embeddings[0].slice(0, 5));
}

main().catch(console.error);