import { generateText } from "ai";
import { googleProvider } from "./config.js";
import { ANSWERING_MODEL } from "./constants.js";
import { retrieveSimilarDocs } from "./retrieveSimilarDocs.js";
import { combineDocuments, getRagPrompt } from "./utils.js";

const query = "Give mission overview";

async function main(query) {
  const retrievedDocs = await retrieveSimilarDocs(query);
  console.log(retrievedDocs);

  const contextString = combineDocuments(retrievedDocs);
  const prompt = getRagPrompt(contextString, query);

  const { text } = await generateText({
    model: googleProvider(ANSWERING_MODEL),
    prompt,
  });

  console.log(text);
}

main(query).catch(console.error);
