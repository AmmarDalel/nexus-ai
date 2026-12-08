-- Index HNSW pour la recherche sémantique (base de connaissances).
-- Les requêtes filtrent toujours par "tenantId" : un client ne voit jamais les contenus d'un autre.
CREATE INDEX IF NOT EXISTS document_chunks_embedding_hnsw
  ON document_chunks USING hnsw (embedding vector_cosine_ops)
  WITH (m = 16, ef_construction = 64);
