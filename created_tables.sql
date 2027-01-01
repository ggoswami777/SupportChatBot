-- enable pgvector extension
create extension if not exists vector;

-- Create the documents table
create table documents(
    id bigserial primary key,
    content text, -- stores text chunk
    metadata jsonb, --stores metadata like the source filename
    embedding vector(1536) --Matches the dimensions of gemini-embedding-001 (outputDimensionality: 1536)
    
);