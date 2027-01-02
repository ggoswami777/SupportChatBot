import { embed } from "ai";
import { SIMILARITY_MATCH_COUNT, EMBEDDING_MODEL_NAME } from "./constants.js";
import { googleProvider, supabase } from "./config.js";

export async function retrieveSimilarDocs(query) {
    // Create vector embeddings based on the query
    const { embedding } = await embed({
        model: googleProvider.textEmbeddingModel(EMBEDDING_MODEL_NAME),
        value: query,
        providerOptions: {
            google: {
                outputDimensionality: 1536,
            },
        },
    });

    // Retrieve similar docs from Supabase based on embeddings
    const { data: documents, error: matchError } = await supabase.rpc(
        "match_documents",
        {
            query_embedding: embedding,
            match_count: SIMILARITY_MATCH_COUNT,
        }
    );

    if (matchError) {
        throw new Error(`Failed to fetch docs from supabase. Error: ${matchError.message}`);
    }

    return documents ?? [];
}
