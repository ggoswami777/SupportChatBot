-- Enable pgvector extension
create extension if not exists vector;

-- Create the documents table
create table if not exists documents (
    id bigserial primary key,
    content text, -- stores text chunk
    metadata jsonb, -- stores metadata like the source filename
    embedding vector(1536) -- matches gemini-embedding-001 with outputDimensionality: 1536
);

-- Create the function to search documents using cosine similarity
-- (Drop the function first if you are recreating it)
drop function if exists match_documents(vector(1536), int, float, jsonb);

create or replace function match_documents(
    query_embedding vector(1536), -- matches the embedding dimensions
    match_count int default 5, -- how many results to return (defaults to 5)
    match_threshold float default 0.3,
    filter jsonb default '{}'
) returns table (
    id bigint,
    content text,
    metadata jsonb,
    similarity float
)
language plpgsql
as $$
#variable_conflict use_column
begin
    return query
    select
        documents.id,
        documents.content,
        documents.metadata,
        -- Calculate cosine similarity (1 - cosine distance)
        -- <=> is the cosine distance operator
        1 - (documents.embedding <=> query_embedding) as similarity
    from documents
    where 1 - (documents.embedding <=> query_embedding) > match_threshold
      and (filter = '{}'::jsonb or documents.metadata @> filter)
    order by documents.embedding <=> query_embedding asc
    limit match_count;
end;
$$;
