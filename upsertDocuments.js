import { embed } from "ai";
import { googleProvider, supabase } from "./config.js";
import fs from 'fs';
import path from "path";
import { fileURLToPath } from "url";

// configuration
const SOURCE_DOCUMENTS_DIR='docs';
const EMBEDDING_MODEL_NAME='gemini-embedding-001';
const SUPABASE_TABLE_NAME='documents';
const CLEAR_SUPABASE_TABLE_CONTENTS=true;

// GET __dirname equivalent in ES modules
const __filename=fileURLToPath(import.meta.url);
const __dirname=path.dirname(__filename);

// --- Ingestion logic ---
export async function ingestDocuments() {
    const docsDirPath=path.join(__dirname,SOURCE_DOCUMENTS_DIR);
    console.log(`Ingesting documents from directory: ${docsDirPath}`);

    // stores all documenst to insert across all files
    const allDocumentsToInsert=[];

    try{
        if(
            !fs.existsSync(docsDirPath) || 
            !fs.lstatSync(docsDirPath).isDirectory()
        ){
            throw new Error(
                `Source documents directory not found at ${docsDirPath}.Please create it and add files`
            )
        }
        
        //  Read all files from directory
        const files=fs.readdirSync(docsDirPath);
        if(files.length===0){
            console.log(
                `No files found in ${docsDirPath}.Nothing to ingest.`
            )
            return;
        }
        console.log(`Found ${files.length} files to process.`);

        if(CLEAR_SUPABASE_TABLE_CONTENTS){
            console.log(`Clearing existing documents from table '${SUPABASE_TABLE_NAME}'...`);
            const {error:deleteError}=await supabase.from(SUPABASE_TABLE_NAME).delete().neq('id',-1);
            if(deleteError){
                console.warn(
                    `Warning: Could not clear exisiting documents: ${deleteError.message}`
                );
            }else{
                console.log('Existing documents cleared.');
            }
        }
        for(const filename of files){
            const filePath=path.join(docsDirPath,filename);
            if(!fs.lstatSync(filePath).isFile()){
                continue;
            }
            console.log(`Processing file: ${filename}...`);

            // Read file content
            const fileContent=fs.readFileSync(filePath,'utf-8');
            console.log(`-Read ${fileContent.length} characters.`);

            try {
                const { embedding } = await embed({
                    model: googleProvider.textEmbeddingModel(EMBEDDING_MODEL_NAME),
                    value: fileContent,
                    providerOptions: {
                        google: {
                            outputDimensionality: 1536,
                        },
                    },
                });
                allDocumentsToInsert.push({
                    content:fileContent,
                    embedding,
                    metadata:{source:filename},
                });
                console.log(`-Embedded content from ${filename}`);
            } catch (embedError) {
                console.error(`Failed to embed content from ${filename}:${embedError.message}`);
            }
        }
        if (allDocumentsToInsert.length === 0) {
            console.log(
                `No documents were successfully embedd across all files . Aborting upload.`
            );
            return;
        }

        console.log(
            `Total documents successfully prepared for insertion : ${allDocumentsToInsert.length}\n\n${JSON.stringify(allDocumentsToInsert, null, 2)}`
        );

        // store all collected documents in supabase

        console.log(
            `Uploading ${allDocumentsToInsert.length} documents to supabase table ${SUPABASE_TABLE_NAME} ...`
        );

        const { error: insertError } = await supabase.from(SUPABASE_TABLE_NAME).insert(allDocumentsToInsert);
        if (insertError) {
            console.error('Error inserting documents into Supabase:', insertError);
            throw new Error(`Supabase insert failed: ${insertError.message}`);
        } else {
            console.log(
                `Successfully inserted ${allDocumentsToInsert.length} documents into supabase`
            );
        }
        console.log('---Ingestion complete:---');
    } catch (error) {
        console.error('---Ingestion failed---');
        console.error('Error during ingestion process:', error);
        process.exit(1);
    }
}