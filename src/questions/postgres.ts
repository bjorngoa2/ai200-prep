import type { QuestionDraft } from '../types';

export const POSTGRES: QuestionDraft[] = [
  // ---------------------------------------------------------------------------
  // pg-sdk-connect
  // ---------------------------------------------------------------------------
  {
    id: 'pg-entra', skill: 'pg-sdk-connect', topic: 'Microsoft Entra authentication',
    q: 'Your Python app connects to Azure Database for PostgreSQL flexible server by using a managed identity. What does it pass as the password?',
    options: ['The managed identity\'s object ID, which the server maps to a role', 'An Entra access token for the `https://ossrdbms-aad.database.windows.net/.default` scope', 'The Key Vault URI that holds the server admin password, resolved at sign-in', 'An empty string, because the managed identity is passed to the server in the TLS client certificate'],
    answers: [1],
    explanation: 'With Microsoft Entra authentication, an access token for the OSS RDBMS resource is used as the password. Tokens expire, so long-lived apps must get a fresh token when they open new connections.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/security/security-connect-with-managed-identity',
  },
  {
    id: 'pg-sdk-token-scope', skill: 'pg-sdk-connect', topic: 'Microsoft Entra authentication',
    q: 'You are writing a passwordless connection helper for Azure Database for PostgreSQL flexible server. Which value should replace `<scope>`?',
    code: `from azure.identity import DefaultAzureCredential
import psycopg

credential = DefaultAzureCredential()
token = credential.get_token("<scope>")

conn = psycopg.connect(
  host="contoso-pg.postgres.database.azure.com",
  dbname="appdb",
  user="contoso-api-identity",
  password=token.token,
  sslmode="require",
)`,
    options: ['`https://database.windows.net/.default`', '`https://management.azure.com/.default`', '`https://cognitiveservices.azure.com/.default`', '`https://ossrdbms-aad.database.windows.net/.default`'],
    answers: [3],
    explanation: 'Azure Database for PostgreSQL accepts Entra tokens issued for the `https://ossrdbms-aad.database.windows.net` resource. `https://database.windows.net` is the Azure SQL Database audience and is rejected by PostgreSQL.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/connect-python',
  },
  {
    id: 'pg-sdk-create-principal', skill: 'pg-sdk-connect', topic: 'Microsoft Entra authentication',
    q: 'You enabled Microsoft Entra authentication on a flexible server and set yourself as Entra admin. The app\'s user-assigned managed identity gets a valid token, but login fails because the role does not exist. What should you do?',
    options: ['As the Entra admin in the `postgres` database, run `SELECT * FROM pgaadauth_create_principal(\'<identity-name>\', false, false);`', 'As the server admin, run `CREATE ROLE "<identity-name>" LOGIN PASSWORD \'<token>\';` with the identity\'s current token', 'Assign the identity the Contributor role on the server resource so that Azure maps it to a database role', 'Add the identity\'s client ID to the `azure.extensions` server parameter and restart the server'],
    answers: [0],
    explanation: 'Entra principals must be mapped to a PostgreSQL role with `pgaadauth_create_principal`, run by an Entra admin in the `postgres` database. Azure RBAC roles on the resource do not create database logins.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/security/security-connect-with-managed-identity',
  },
  {
    id: 'pg-sdk-token-refresh', skill: 'pg-sdk-connect', topic: 'Microsoft Entra authentication',
    q: 'A long-running Python worker reads one Entra access token at startup and uses it as the password for every new connection. After a day it can no longer open connections. What should you change?',
    options: ['Connect with `sslmode=disable` so that the server stops validating the token\'s expiry time', 'Increase `pgbouncer.server_idle_timeout` so that pooled server connections are never closed and re-opened with an expired token', 'Reuse one credential and call `get_token()` for each new connection, so the cached token is refreshed before it expires', 'Store the first token in Key Vault and read it back from there each time a new connection opens'],
    answers: [2],
    explanation: 'Entra tokens have a limited lifetime, so you must get a valid token whenever a new physical connection is created. Reusing the credential object lets azure-identity cache and refresh tokens; storing an old token anywhere doesn\'t extend its life.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/connect-python',
  },
  {
    id: 'pg-sdk-params', skill: 'pg-sdk-connect', topic: 'Querying with psycopg',
    q: 'A security review flags the following code. What change fixes the problem?',
    code: `def find_chunks(conn, tenant_id: str, source: str):
  with conn.cursor() as cur:
    cur.execute(
      f"SELECT id, content FROM chunks "
      f"WHERE tenant_id = '{tenant_id}' AND source = '{source}'"
    )
    return cur.fetchall()`,
    options: ['Wrap each value in `str()` and `repr()` before formatting it into the SQL string with an f-string', 'Call `conn.commit()` before running the query', 'Use `%s` placeholders and pass `(tenant_id, source)` as the second argument to `execute()`', 'Switch to `cur.executemany()` so each value is escaped'],
    answers: [2],
    explanation: 'Building SQL with f-strings allows SQL injection. Parameterized queries with `%s` placeholders let psycopg send values separately from the SQL text.',
    link: 'https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/6-integrate-sdks-apps',
  },
  {
    id: 'pg-sdk-single-tuple', skill: 'pg-sdk-connect', topic: 'Querying with psycopg',
    q: 'The following psycopg code raises an error before the statement reaches the server. Which value should replace `("orange")`?',
    code: `with psycopg.connect(conn_string) as conn:
  with conn.cursor() as cur:
    cur.execute(
      "DELETE FROM inventory WHERE name = %s",
      ("orange")
    )`,
    options: ['`"DELETE FROM inventory WHERE name = ?"`', '`["orange"][0]`', '`{"name": "orange"}`', '`("orange",)`'],
    answers: [3],
    explanation: '`("orange")` is just a string in parentheses, not a sequence of parameters, so psycopg rejects it. A one-item tuple needs a trailing comma: `("orange",)`.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/connect-python',
  },
  {
    id: 'pg-sdk-commit', skill: 'pg-sdk-connect', topic: 'Querying with psycopg',
    q: 'A script runs the code below without errors, but the new row never appears in the table. What is the most likely cause?',
    code: `conn = psycopg.connect(conn_string)
cur = conn.cursor()
cur.execute(
  "INSERT INTO documents (title, content) VALUES (%s, %s)",
  ("Runbook", "Restart the API pod..."),
)
cur.close()
conn.close()`,
    options: ['The implicit transaction is never committed, so closing the connection rolls back the insert', 'The `%s` placeholders only work with `executemany()`, so the row values are silently ignored', 'Inserts are rejected unless the client connects with `sslmode=verify-full`', 'The cursor is closed before the connection, which discards its pending results'],
    answers: [0],
    explanation: 'psycopg starts a transaction for the first statement and doesn\'t autocommit by default. Call `conn.commit()`, or use `with psycopg.connect(...) as conn:` which commits when the block exits without an error.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/connect-python',
  },
  {
    id: 'pg-sdk-verify-full', skill: 'pg-sdk-connect', topic: 'TLS',
    q: 'Your app must make sure it is talking to the genuine flexible server and not to a spoofed host after a DNS change. Which `sslmode` should the client use?',
    options: ['`prefer`', '`require`', '`verify-full`', '`allow`'],
    answers: [2],
    explanation: '`verify-full` encrypts, validates the server certificate against trusted root CAs and checks that the host name matches. `require` only enforces encryption and doesn\'t verify the server identity.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/security/security-tls-how-to-connect',
  },
  {
    id: 'pg-sdk-url-quote', skill: 'pg-sdk-connect', topic: 'Connection strings',
    q: 'You build a `postgresql://user:password@host/db` URI for psycopg, and the Entra user name is `dev@contoso.com`. Connection attempts fail with a host resolution error. What should you do?',
    options: ['Replace `@` in the user name with `%` and keep the rest of the URI unchanged', 'URL-encode the user name with `urllib.parse.quote()` before building the URI', 'Append `?sslmode=disable` to the URI', 'Use port 6432 instead of 5432'],
    answers: [1],
    explanation: 'An unencoded `@` in the user name makes the URI parser treat the rest as the host. The Learn Python sample URL-encodes the user name with `urllib.parse.quote()`.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/connect-python',
  },
  {
    id: 'pg-sdk-timeouts', skill: 'pg-sdk-connect', topic: 'Connection options',
    q: 'What does the `options` argument in this connection do?',
    code: `conn = psycopg.connect(
  conn_string,
  connect_timeout=10,
  options="-c statement_timeout=30000",
)`,
    options: ['Closes the connection after it has been idle for 30 seconds without any query', 'Cancels any statement on this connection that runs longer than 30 seconds', 'Retries the connection for up to 30 seconds', 'Limits the connection to 30,000 rows per query'],
    answers: [1],
    explanation: '`-c statement_timeout=30000` sets a session parameter in milliseconds, so statements running longer than 30 seconds are cancelled. `connect_timeout` separately limits how long establishing the connection may take.',
    link: 'https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/6-integrate-sdks-apps',
  },
  {
    id: 'pg-sdk-retry', skill: 'pg-sdk-connect', topic: 'Transient errors',
    q: 'Your ingestion service sometimes gets transient connection errors during server maintenance. Writes must not create duplicate rows when retried. Which two actions should you take? (Choose two.)',
    options: ['Retry immediately in a tight loop until the call succeeds', 'Retry with exponential backoff, starting at about 5 seconds, with a maximum wait and a maximum number of attempts', 'Also retry `UniqueViolation` and syntax errors, because they are usually transient', 'Generate a unique ID on the client for each record and enforce it with a unique constraint, so a retried write can be detected'],
    answers: [1, 3],
    explanation: 'Learn recommends exponential backoff with a capped number of retries, and a client-generated unique ID so retried transactions are idempotent. Constraint violations and syntax errors are not transient and need code fixes, not retries.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/troubleshoot/concepts-connectivity',
  },
  {
    id: 'pg-sdk-copy', skill: 'pg-sdk-connect', topic: 'Bulk loading',
    q: 'A Python job must load 2 million document chunks with embeddings into PostgreSQL as fast as possible. Which approach should you use?',
    options: ['One `cur.execute("INSERT ...")` call per row, with a commit after each row to keep transactions small', 'Build one huge `INSERT` statement by string concatenation', '`cur.executemany()` with a new connection for every batch of 10 rows, running batches in parallel threads', '`with cur.copy("COPY chunks (doc_id, content, embedding) FROM STDIN") as copy:` and `copy.write_row(...)` for each row'],
    answers: [3],
    explanation: '`COPY` streams rows into the table and is the fastest bulk load path, much faster than individual inserts. Row-by-row inserts with a commit each add a round trip and a transaction per row.',
    link: 'https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/6-integrate-sdks-apps',
  },
  {
    id: 'pg-sdk-returning', skill: 'pg-sdk-connect', topic: 'Querying with psycopg',
    q: 'After inserting a conversation row, your API needs the generated `id` and `created_at` values without a second query. What should you use?',
    options: ['`SELECT MAX(id) FROM conversations` right after the insert', '`INSERT ... RETURNING id, created_at` and `cur.fetchone()`', '`cur.lastrowid`, which psycopg fills for every table', 'A trigger that writes the new ID to a log table'],
    answers: [1],
    explanation: '`RETURNING` returns values from the inserted row in the same round trip. `MAX(id)` is racy under concurrency and costs an extra query.',
    link: 'https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/5-query-data',
  },
  {
    id: 'pg-sdk-auth-mode', skill: 'pg-sdk-connect', topic: 'Microsoft Entra authentication',
    q: 'You are moving an app from a password login to a managed identity. During the migration both the old and the new versions must be able to sign in. Which authentication setting should the server use?',
    options: ['PostgreSQL authentication only', 'Microsoft Entra authentication only', 'PostgreSQL and Microsoft Entra authentication', 'Certificate authentication with Microsoft Entra fallback'],
    answers: [2],
    explanation: 'Flexible server can allow PostgreSQL authentication, Entra authentication, or both. Allowing both lets password and token logins coexist until the old app version is retired.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/security/security-entra-concepts',
  },

  // ---------------------------------------------------------------------------
  // pg-schema-types
  // ---------------------------------------------------------------------------
  {
    id: 'pg-column-type', skill: 'pg-schema-types', topic: 'Vector data types',
    q: 'Which column definition stores 1,536-dimension embeddings with pgvector?',
    options: ['`embedding float[]`', '`embedding vector(1536)`', '`embedding jsonb`', '`embedding bytea(1536)`'],
    answers: [1],
    explanation: 'The `vector(n)` type stores fixed-dimension vectors and works with pgvector distance operators and indexes. A plain `float[]` has no vector operators or ANN index support.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector',
  },
  {
    id: 'pg-jsonb', skill: 'pg-schema-types', topic: 'Metadata data types',
    q: 'Document chunks have variable metadata (source, page, tags), and queries filter on it with containment such as `metadata @> \'{"source":"wiki"}\'`. Which column type and index fit best?',
    options: ['`text` with a B-tree index', '`vector` with an HNSW index', '`jsonb` with a GIN index', '`bytea` with no index'],
    answers: [2],
    explanation: '`jsonb` stores semi-structured metadata, and a GIN index supports containment (`@>`) and key-existence operators. A B-tree on `text` can\'t answer containment queries on JSON keys.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/4-optimize-data-layout',
  },
  {
    id: 'pg-schema-dims-required', skill: 'pg-schema-types', topic: 'Vector data types',
    q: 'You run the following script. The `CREATE INDEX` statement fails with `column does not have dimensions`. What should you do?',
    code: `CREATE TABLE kb_chunks (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content text NOT NULL,
  embedding vector
);

CREATE INDEX ON kb_chunks
  USING hnsw (embedding vector_cosine_ops);`,
    options: ['Use `vector_l2_ops` instead of `vector_cosine_ops`', 'Create the index with IVFFlat instead of HNSW', 'Raise `maintenance_work_mem` so that the HNSW index build has enough memory for the graph', 'Define the column with a fixed dimension, such as `embedding vector(1536)`'],
    answers: [3],
    explanation: 'Vector indexes need a column with a defined number of dimensions. A bare `vector` column can be stored but not indexed, whichever index type or operator class you choose.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-schema-2000-dims', skill: 'pg-schema-types', topic: 'Vector data types',
    q: 'You store `text-embedding-3-large` output in a `vector(3072)` column. Creating an HNSW index fails with `column cannot have more than 2000 dimensions for hnsw index`. You want to keep using a pgvector ANN index with minimal quality loss. What should you do?',
    options: ['Use the model\'s `dimensions` parameter to get 2,000 or fewer dimensions (such as 1,536) in a `vector(n)` column', 'Switch to an IVFFlat index, because IVFFlat clusters vectors into lists and has no dimension limit', 'Change the column type to `jsonb`', 'Increase `maintenance_work_mem` so that the full 3,072-dimension graph fits in memory during the build'],
    answers: [0],
    explanation: 'pgvector HNSW and IVFFlat indexes support at most 2,000 dimensions, so reduce the dimensionality, for example with the text-embedding-3 `dimensions` option. IVFFlat has the same limit, and memory settings don\'t change it.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-schema-storage-estimate', skill: 'pg-schema-types', topic: 'Capacity planning',
    q: 'You plan to store 10 million chunks with 1,536-dimension embeddings in a `vector(1536)` column. Approximately how much storage do the vectors alone need, before indexes?',
    options: ['About 1.5 GB', 'About 15 GB', 'About 60 GB', 'About 600 GB'],
    answers: [2],
    explanation: 'Each `vector` dimension is a 4-byte float, so a 1,536-dimension vector is about 6 KB and 10 million of them are about 60 GB. HNSW indexes add roughly another 50% or more on top.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/4-optimize-data-layout',
  },
  {
    id: 'pg-schema-halfvec', skill: 'pg-schema-types', topic: 'Vector data types',
    q: 'Your vector table is growing faster than planned. Benchmarks show that lower numeric precision has no measurable effect on search quality for your data. Which pgvector type halves the storage of each embedding?',
    options: ['`sparsevec`', '`halfvec`', '`bit`', '`real[]`'],
    answers: [1],
    explanation: '`halfvec` stores 16-bit floats instead of the 32-bit floats used by `vector`, halving storage. `sparsevec` only helps when most elements are zero, which isn\'t true for dense model embeddings.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/2-store-query-embeddings-pgvector',
  },
  {
    id: 'pg-schema-chunks-fk', skill: 'pg-schema-types', topic: 'RAG schema design',
    q: 'You use this schema for a RAG knowledge base. A source document changes and must be reingested. What is the benefit of the `ON DELETE CASCADE` clause?',
    code: `CREATE TABLE source_documents (
  id serial PRIMARY KEY,
  title text NOT NULL,
  source_url text
);

CREATE TABLE document_chunks (
  id serial PRIMARY KEY,
  document_id integer REFERENCES source_documents(id) ON DELETE CASCADE,
  chunk_index integer NOT NULL,
  content text NOT NULL,
  embedding vector(1536),
  UNIQUE (document_id, chunk_index)
);`,
    options: ['It re-creates the chunk embeddings automatically whenever the parent document row is updated with new content', 'It prevents a document from being deleted while it still has chunks that reference its ID', 'It rebuilds the HNSW index on the chunks table whenever chunk rows are inserted or deleted', 'Deleting the document also deletes its chunks, so you can reinsert it with fresh chunks and no orphans'],
    answers: [3],
    explanation: 'With `ON DELETE CASCADE`, deleting the parent row removes all referencing chunk rows. Preventing the delete is the behaviour of the default `RESTRICT`/`NO ACTION`, not `CASCADE`.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/6-implement-retrieval-patterns-rag-pipelines',
  },
  {
    id: 'pg-schema-jsonb-range', skill: 'pg-schema-types', topic: 'Metadata data types',
    q: 'Product metadata is stored in a `jsonb` column named `attributes`. Filtered vector queries often use `(attributes->>\'price\')::numeric BETWEEN 100 AND 500`, and the plan shows a sequential scan. Which two changes let the price filter use an index? (Choose two.)',
    options: ['Create a GIN index on `attributes`', 'Create an expression index on `((attributes->>\'price\')::numeric)`', 'Create an HNSW index on the embedding column', 'Move price into a dedicated `numeric(10,2)` column with a B-tree index'],
    answers: [1, 3],
    explanation: 'A B-tree on a typed column or on the extracted expression supports range predicates. A GIN index on `jsonb` only helps containment and key-existence operators, not range comparisons.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/4-optimize-data-layout',
  },
  {
    id: 'pg-schema-multi-vector', skill: 'pg-schema-types', topic: 'Vector data types',
    q: 'A table stores a 384-dimension title embedding and a 1,536-dimension content embedding in two `vector` columns. You need fast ANN search on both. What should you create?',
    options: ['One multicolumn HNSW index that covers both columns, padding the smaller vectors to the larger dimension', 'A single GIN index on the table', 'One vector index per column, each using the operator class that matches its queries', 'No index; pgvector indexes the columns automatically'],
    answers: [2],
    explanation: 'A vector index covers a single vector column, so each embedding column needs its own index. pgvector never creates indexes automatically.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/4-optimize-data-layout',
  },
  {
    id: 'pg-schema-model-migration', skill: 'pg-schema-types', topic: 'Embedding model changes',
    q: 'You are switching to a new embedding model that produces vectors with a different dimension. Search must keep working during the migration and you must be able to roll back. What should you do?',
    options: ['Run `ALTER TABLE ... ALTER COLUMN embedding TYPE vector(n)` and re-embed rows in place', 'Add a second vector column for the new model, backfill and index it, switch queries over, then drop the old column', 'Write new embeddings into the existing column and serve mixed results from both models until the backfill finishes', 'Drop the vector index and use exact search until the migration is complete'],
    answers: [1],
    explanation: 'A parallel column lets you backfill, index and validate the new embeddings while queries still use the old ones. Mixing vectors from different models in one column returns meaningless distances.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/4-manage-index-lifecycle-embedding-updates',
  },
  {
    id: 'pg-schema-upsert', skill: 'pg-schema-types', topic: 'Upserts',
    q: 'An ingestion job re-runs regularly for the same chunk IDs. In the following statement, what does `EXCLUDED.embedding` refer to?',
    code: `INSERT INTO chunks (id, content, embedding)
VALUES (%s, %s, %s)
ON CONFLICT (id) DO UPDATE
SET content = EXCLUDED.content,
    embedding = EXCLUDED.embedding;`,
    options: ['The embedding currently stored in the conflicting row', 'Rows excluded from the vector index', 'The embedding of the most similar existing row', 'The embedding value that the `INSERT` tried to insert'],
    answers: [3],
    explanation: '`EXCLUDED` is the row proposed for insertion, so the update overwrites the stored values with the new ones. The current row is referenced by the table name, not by `EXCLUDED`.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector',
  },
  {
    id: 'pg-schema-keys-time', skill: 'pg-schema-types', topic: 'Choosing data types',
    q: 'A chat history table will receive billions of messages from users in many time zones. Which column types should you use for the primary key and the message timestamp?',
    options: ['`integer` (`serial`) and `timestamptz`', '`varchar(36)` UUID and `date`', '`bigint` identity and `timestamptz`', '`bigint` identity and `timestamp`'],
    answers: [2],
    explanation: '`serial` is 32-bit and runs out at about 2 billion rows, so use a 64-bit key. `timestamptz` stores UTC and converts to the session time zone, which avoids ambiguity across regions.',
    link: 'https://learn.microsoft.com/en-us/training/modules/build-query-azure-database-postgresql/4-create-manage-schemas',
  },
  {
    id: 'pg-schema-partition', skill: 'pg-schema-types', topic: 'Partitioning',
    q: 'You partition an interaction-embedding table by month as shown, and then run `CREATE INDEX ON user_interactions USING hnsw (embedding vector_cosine_ops);`. What happens?',
    code: `CREATE TABLE user_interactions (
  id bigserial,
  user_id bigint NOT NULL,
  embedding vector(768),
  created_at timestamptz NOT NULL
) PARTITION BY RANGE (created_at);

CREATE TABLE user_interactions_2026_10
  PARTITION OF user_interactions
  FOR VALUES FROM ('2026-10-01') TO ('2026-11-01');`,
    options: ['An HNSW index is created on each partition, and queries filtered by `created_at` can prune partitions', 'The statement fails because vector indexes are not supported on partitioned tables', 'One global HNSW index is built across all partitions, so every query must scan all of them regardless of `created_at`', 'Only the newest partition is indexed'],
    answers: [0],
    explanation: 'Indexes created on a partitioned parent propagate to each partition, and filters on the partition key let the planner skip irrelevant partitions. Each partition\'s index can then be rebuilt independently.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },

  // ---------------------------------------------------------------------------
  // pg-indexing
  // ---------------------------------------------------------------------------
  {
    id: 'pg-ivfflat-after', skill: 'pg-indexing', topic: 'IVFFlat',
    q: 'Which pgvector index should be built after the table already contains representative data, because it clusters existing rows into lists?',
    options: ['HNSW', 'IVFFlat', 'B-tree', 'DiskANN'],
    answers: [1],
    explanation: 'IVFFlat computes list centroids with k-means over existing rows, so building it on an empty table gives poor recall. HNSW has no training step and can be created on an empty table.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-hnsw-tradeoff', skill: 'pg-indexing', topic: 'HNSW vs IVFFlat',
    q: 'Compared with IVFFlat, what is true about an HNSW index in pgvector?',
    options: ['It is faster to build and uses less memory, but has lower recall', 'It only supports L2 distance and cannot be used with cosine distance or inner product queries', 'It has a better speed/recall trade-off, but is slower to build and uses more memory', 'It requires the `lists` parameter to be set'],
    answers: [2],
    explanation: 'HNSW usually gives better query performance at a given recall, at the cost of longer builds and more memory. Faster builds and lower memory describe IVFFlat.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-opclass', skill: 'pg-indexing', topic: 'Operator classes',
    q: 'You created an index with `USING hnsw (embedding vector_l2_ops)`, but queries that order by `embedding <=> $1` still use a sequential scan. Why?',
    options: ['HNSW isn\'t supported on Azure Database for PostgreSQL', 'The operator class must match the query operator; use `vector_cosine_ops` for `<=>`', 'The query must use `LIMIT 1000` or more', 'Cosine distance queries can\'t use an index, so the planner always falls back to a scan'],
    answers: [1],
    explanation: 'A vector index is only used when its operator class matches the distance operator in `ORDER BY`. `vector_l2_ops` serves `<->`, `vector_cosine_ops` serves `<=>`, and `vector_ip_ops` serves `<#>`.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-ef-search', skill: 'pg-indexing', topic: 'HNSW tuning',
    q: 'Vector search results from an HNSW index miss some relevant rows. Which setting increases recall at query time, at some latency cost, without rebuilding the index?',
    options: ['`ivfflat.probes`', '`m`', '`random_page_cost`', '`hnsw.ef_search`'],
    answers: [3],
    explanation: '`hnsw.ef_search` (default 40) sets the size of the candidate list during search; higher values give better recall but slower queries. `m` is a build-time parameter and needs a rebuild, and `ivfflat.probes` only affects IVFFlat indexes.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-ivfflat-lists', skill: 'pg-indexing', topic: 'IVFFlat',
    q: 'You are creating an IVFFlat index on a table with 100,000 embeddings. Following the Learn guidance, what is a good starting value for `lists`?',
    options: ['10', '100', '1,000', '100,000'],
    answers: [1],
    explanation: 'For up to 1 million rows, start with `lists` = rows / 1000, which is 100 here; above 1 million rows use `sqrt(rows)`. One list per row would make the index useless.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-probes-equal', skill: 'pg-indexing', topic: 'IVFFlat',
    q: 'An IVFFlat index was created `WITH (lists = 200)`. A developer runs the following before a similarity query to "get perfect results". What is the effect?',
    code: `BEGIN;
SET LOCAL ivfflat.probes = 200;
SELECT id
FROM products
ORDER BY embedding <=> %s
LIMIT 10;
COMMIT;`,
    options: ['The query uses the index with maximum speed', 'The statement fails because `ivfflat.probes` can\'t be set higher than 100 on Azure Database for PostgreSQL', 'Every list is probed, so the search is exact and the index gives no speed benefit', 'The index is rebuilt with 200 lists'],
    answers: [2],
    explanation: 'When `probes` equals `lists`, every list is searched, which gives an exact search and the index isn\'t used. The default is 1 probe; a good start is `lists / 10` up to 1 million rows.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-diskann-create', skill: 'pg-indexing', topic: 'DiskANN',
    q: 'You want to use DiskANN for a large vector table on Azure Database for PostgreSQL. You have already added `pg_diskann` to `azure.extensions`. What does `CASCADE` do in the first statement?',
    code: `CREATE EXTENSION IF NOT EXISTS pg_diskann CASCADE;

CREATE INDEX docs_embedding_diskann_idx
  ON docs
  USING diskann (embedding vector_cosine_ops);`,
    options: ['It converts every existing HNSW index in the current database into a DiskANN index automatically', 'It drops any older version of the extension', 'It creates the index in every database on the server', 'It also creates the `vector` extension that `pg_diskann` depends on, if it isn\'t installed yet'],
    answers: [3],
    explanation: '`pg_diskann` depends on `vector`, and `CASCADE` installs that dependency automatically. Extensions are created per database, so it doesn\'t affect other databases.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-idx-diskann-recall', skill: 'pg-indexing', topic: 'DiskANN',
    q: 'Queries against a DiskANN index are fast, but evaluation shows recall is too low. Which query-time parameter should you increase first?',
    options: ['`hnsw.ef_search`', '`max_neighbors`', '`diskann.l_value_is`', '`diskann.iterative_search`'],
    answers: [2],
    explanation: '`diskann.l_value_is` sets the search list size at query time; higher values improve recall at the cost of latency. `max_neighbors` is set when the index is built, and the `hnsw` and `ivfflat` settings don\'t affect DiskANN.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-idx-progress', skill: 'pg-indexing', topic: 'Index builds',
    q: 'An HNSW index build on 20 million rows has been running for an hour. How can you see which phase it is in and how many tuples are done?',
    options: ['Query `pg_stat_progress_create_index`', 'Run `EXPLAIN ANALYZE CREATE INDEX ...`', 'Check the `pgbouncer.stats_users` output', 'Query `pg_stat_user_indexes.idx_scan`'],
    answers: [0],
    explanation: '`pg_stat_progress_create_index` reports the build phase (for HNSW: initializing, then loading tuples) and progress counters. `idx_scan` only shows how often an existing index has been used.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-concurrently', skill: 'pg-indexing', topic: 'Index maintenance',
    q: 'After a large data import from a new domain, IVFFlat recall has degraded. The production app can\'t tolerate blocked writes. What should you do?',
    options: ['Run `VACUUM FULL` on the table so the IVFFlat lists are rebalanced in place', 'Run `REINDEX INDEX` on the index so the lists are recomputed from the new data', 'Raise `ivfflat.probes` to match `lists` so every list is searched for each query and recall is restored', 'Build a new index with `CREATE INDEX CONCURRENTLY` (or `REINDEX INDEX CONCURRENTLY`) and swap it in'],
    answers: [3],
    explanation: 'IVFFlat centroids reflect the data at build time, so rebuild after big distribution changes; `CONCURRENTLY` avoids blocking writes. A plain `REINDEX` blocks writes, and probes equal to lists turns the query into a full exact search.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/4-manage-index-lifecycle-embedding-updates',
  },
  {
    id: 'pg-idx-seqscan-causes', skill: 'pg-indexing', topic: 'Troubleshooting index use',
    q: '`EXPLAIN ANALYZE` shows a `Seq Scan` on a 5-million-row table that has an HNSW index on `embedding`. Which two issues could cause this? (Choose two.)',
    options: ['The index uses `vector_cosine_ops` but the query orders by `<->`', '`hnsw.ef_search` is set to 100', 'The index was created with `CREATE INDEX CONCURRENTLY`', 'The query orders by distance but has no `LIMIT` clause'],
    answers: [0, 3],
    explanation: 'ANN indexes are used for `ORDER BY <distance> LIMIT k` queries whose operator matches the index operator class. `ef_search` only changes how the index is searched, and concurrent builds produce normal indexes.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/3-perform-fast-vector-similarity-search',
  },
  {
    id: 'pg-idx-partial', skill: 'pg-indexing', topic: 'Partial indexes',
    q: 'You created the partial index below. Which query can use it?',
    code: `CREATE INDEX products_premium_idx
  ON products
  USING ivfflat (embedding vector_ip_ops)
  WITH (lists = 100)
  WHERE tier = 'premium';`,
    options: ['`SELECT id FROM products WHERE tier LIKE \'premium\' ORDER BY embedding <#> %s LIMIT 5`', '`SELECT id FROM products WHERE tier = \'premium\' ORDER BY embedding <#> %s LIMIT 5`', '`SELECT id FROM products WHERE tier = \'premium\' ORDER BY embedding <=> %s LIMIT 5`', '`SELECT id FROM products ORDER BY embedding <#> %s LIMIT 5`'],
    answers: [1],
    explanation: 'The query must use the matching operator (`<#>` for `vector_ip_ops`) and a `WHERE` clause the planner can prove matches the index predicate. Learn notes that `tier LIKE \'premium\'` doesn\'t use the index even though it is logically equivalent.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-load-first', skill: 'pg-indexing', topic: 'Index builds',
    q: 'You are migrating 8 million existing embeddings into a new flexible server table and will add an ANN index. What order gives the fastest build and the best index layout?',
    options: ['Create the index on the empty table, then insert rows one at a time', 'Create the index, bulk load with `COPY`, then run `REINDEX`', 'Bulk load all rows first, then create the index', 'Insert rows in batches of 1,000 and create a new index after each batch'],
    answers: [2],
    explanation: 'Learn recommends loading data before indexing, which is faster and gives a better index layout. Indexing an empty table and maintaining it on every insert is much slower, and IVFFlat would also train on no data.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-idx-hnsw-build-params', skill: 'pg-indexing', topic: 'HNSW tuning',
    q: 'Which two HNSW settings are fixed when the index is built, so changing them requires rebuilding the index? (Choose two.)',
    options: ['`hnsw.ef_search`', '`m`', '`ef_construction`', '`work_mem`'],
    answers: [1, 2],
    explanation: '`m` (default 16) and `ef_construction` (default 64) are index storage parameters set in `WITH (...)` at build time. `hnsw.ef_search` is a query-time setting you can change per session or transaction.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },

  // ---------------------------------------------------------------------------
  // pg-compute
  // ---------------------------------------------------------------------------
  {
    id: 'pg-maint-mem', skill: 'pg-compute', topic: 'Memory for index builds',
    q: 'Building a vector index on millions of rows is very slow, and the server has spare RAM. Which server parameter helps most?',
    options: ['`max_connections`', '`shared_preload_libraries`', '`maintenance_work_mem`', '`log_min_duration_statement`'],
    answers: [2],
    explanation: 'Index builds are much faster when the index fits in `maintenance_work_mem`. Learn also suggests temporarily scaling up memory for the build and scaling back down afterwards.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-comp-tier', skill: 'pg-compute', topic: 'Compute tiers',
    q: 'A production recommendation API runs HNSW searches over several million embeddings with high concurrency. Monitoring shows high storage IO because the index doesn\'t stay in memory. Which compute tier fits best?',
    options: ['Burstable', 'Memory Optimized', 'General Purpose with fewer vCores', 'Burstable with storage autogrow enabled'],
    answers: [1],
    explanation: 'Memory Optimized has the highest memory per vCore, which keeps more of the vector index cached. Burstable is meant for development and low-traffic workloads, and storage autogrow adds capacity, not memory.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-compute',
  },
  {
    id: 'pg-comp-burstable-downgrade', skill: 'pg-compute', topic: 'Compute tiers',
    q: 'To save cost, you plan to scale a production General Purpose server that uses the built-in PgBouncer down to the Burstable tier. What is an important side effect?',
    options: ['Built-in PgBouncer isn\'t supported on Burstable, so clients on port 6432 lose pooling', 'All vector indexes are dropped and must be rebuilt after the tier change', 'Microsoft Entra authentication is disabled and only password logins are allowed', 'Storage is reduced to 32 GiB'],
    answers: [0],
    explanation: 'Built-in PgBouncer is only available on General Purpose and Memory Optimized; scaling to Burstable makes it unavailable. Storage can\'t be reduced, and Entra authentication works on every tier.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-comp-parallel-build', skill: 'pg-compute', topic: 'Parallel index builds',
    q: 'You want a DiskANN index build on the `docs` table to use more parallel workers. Which two settings should you change? (Choose two.)',
    options: ['`pgbouncer.default_pool_size`', 'The table storage parameter, for example `ALTER TABLE docs SET (parallel_workers = 8);`', '`max_connections`', '`max_parallel_maintenance_workers` (together with `max_parallel_workers` and `max_worker_processes`)'],
    answers: [1, 3],
    explanation: '`CREATE INDEX` uses the table\'s `parallel_workers` storage parameter, limited by `max_parallel_maintenance_workers`, `max_parallel_workers` and `max_worker_processes`. Connection settings don\'t affect index build parallelism.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-comp-scale-restart', skill: 'pg-compute', topic: 'Scaling compute',
    q: 'You scale a General Purpose server from 4 to 16 vCores to handle more vector queries. What should the application expect?',
    options: ['No interruption at all, because compute scaling is always an online operation', 'A short interruption while the server restarts, so clients must retry connections', 'A multi-hour outage while data is copied', 'All connections move to port 6432 automatically'],
    answers: [1],
    explanation: 'Changing vCores or tier restarts the server. Near-zero downtime scaling keeps this short (typically under a minute), but clients still need retry logic.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/scale/concepts-scaling-resources',
  },
  {
    id: 'pg-comp-cli-scale', skill: 'pg-compute', topic: 'Scaling compute',
    q: 'Before a large embedding import you want to move the server to a Memory Optimized SKU from a script. Which command should you use?',
    options: ['`az postgres flexible-server parameter set --resource-group rg-ai --server-name pg-ai --name sku --value Standard_E8ds_v5`', '`az postgres flexible-server restart --resource-group rg-ai --name pg-ai --sku-name Standard_E8ds_v5`', '`az postgres flexible-server create --tier MemoryOptimized --sku-name Standard_E8ds_v5`', '`az postgres flexible-server update --resource-group rg-ai --name pg-ai --tier MemoryOptimized --sku-name Standard_E8ds_v5`'],
    answers: [3],
    explanation: 'Compute is changed with `az postgres flexible-server update --tier --sku-name`. `create` makes a new server, and the SKU isn\'t a server parameter.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/scale/how-to-scale-compute',
  },
  {
    id: 'pg-comp-ssd-v2', skill: 'pg-compute', topic: 'Storage',
    q: 'An I/O-heavy vector workload needs more than 20,000 IOPS, and you want to tune IOPS and throughput independently of disk size. Which storage option should you choose?',
    options: ['Premium SSD v2', 'Premium SSD with a larger disk', 'Standard HDD', 'Premium SSD with host caching enabled'],
    answers: [0],
    explanation: 'Premium SSD v2 supports up to 80,000 IOPS and 1,200 MB/s, with capacity, IOPS and throughput configured independently. Premium SSD tops out at 20,000 IOPS and ties performance to disk size.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-storage',
  },
  {
    id: 'pg-comp-sku-iops-cap', skill: 'pg-compute', topic: 'Storage',
    q: 'You provisioned storage rated for far more IOPS than you observe. The server runs on a 2-vCore General Purpose SKU, and IOPS plateaus at a few thousand. What is the most likely reason?',
    options: ['Storage autogrow is disabled, so the disk stays in its initial performance tier and IOPS can\'t rise', 'PgBouncer is limiting disk I/O', 'The compute SKU has its own IOPS limit, and the effective limit is the lower of compute and disk', 'Vector columns are always read sequentially'],
    answers: [2],
    explanation: 'Each VM SKU caps IOPS and throughput, and effective performance is the lowest limit in the chain. Scale up compute to use the disk\'s full performance.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-compute',
  },
  {
    id: 'pg-comp-storage-full', skill: 'pg-compute', topic: 'Storage',
    q: 'An embedding backfill fills the disk, and the server switches to read-only. How do you prevent this in future?',
    options: ['Shrink the provisioned storage after each backfill so unused disk space doesn\'t add cost', 'Increase `maintenance_work_mem`', 'Enable PgBouncer in statement mode', 'Enable storage autogrow, or provision enough storage ahead of time'],
    answers: [3],
    explanation: 'The server goes read-only when storage is nearly full, and storage autogrow increases capacity before that happens. Storage can be increased but never shrunk.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-limits',
  },
  {
    id: 'pg-comp-work-mem', skill: 'pg-compute', topic: 'Memory parameters',
    q: 'A few analytical vector queries sort large candidate sets and spill to disk. The server handles hundreds of concurrent connections. How should you give these queries more sort memory?',
    code: `BEGIN;
-- ???
SELECT id, embedding <=> %s AS distance
FROM products
WHERE category_id = %s
ORDER BY distance
LIMIT 500;
COMMIT;`,
    options: ['`SET LOCAL work_mem = \'256MB\';` inside the transaction', '`ALTER SYSTEM SET work_mem = \'256MB\';` for all sessions', '`SET LOCAL maintenance_work_mem = \'256MB\';`', '`SET LOCAL shared_buffers = \'256MB\';`'],
    answers: [0],
    explanation: '`work_mem` applies per operation per connection, so raising it globally can exhaust memory with many connections; set it for the transaction that needs it. `maintenance_work_mem` only affects maintenance such as `CREATE INDEX`, and `shared_buffers` can\'t be set per session.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/2-tune-postgresql-pgvector',
  },
  {
    id: 'pg-comp-max-conn-scale', skill: 'pg-compute', topic: 'Scaling compute',
    q: 'You scaled a server from 2 to 8 vCores, but `SHOW max_connections;` still returns the old value. Why?',
    options: ['Scaling failed and must be retried', '`max_connections` isn\'t recalculated when compute changes, so set it manually if needed', 'The new value only applies to PgBouncer', '`max_connections` is fixed when the server is created and can\'t be changed for its whole lifetime'],
    answers: [1],
    explanation: 'The default `max_connections` depends on the SKU when the server is created, but it isn\'t updated automatically when you scale. Learn still recommends a pooler over large connection counts.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-limits',
  },
  {
    id: 'pg-comp-metrics', skill: 'pg-compute', topic: 'Monitoring',
    q: 'Vector query latency is rising. Which two Azure Monitor metrics best show that the working set no longer fits in memory and that you should scale up memory? (Choose two.)',
    options: ['Memory percent', 'Active connections', 'Storage IO percent', 'Succeeded connections'],
    answers: [0, 2],
    explanation: 'High memory use together with high storage IO means data and indexes are being read from disk instead of cache. Connection metrics show pooling problems, not memory pressure.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/2-tune-postgresql-pgvector',
  },
  {
    id: 'pg-comp-nonprod', skill: 'pg-compute', topic: 'Compute tiers',
    q: 'You need an inexpensive server for developers to experiment with pgvector on small datasets. Performance can vary. Which tier should you choose?',
    options: ['Memory Optimized', 'General Purpose', 'Burstable', 'Memory Optimized with a read replica'],
    answers: [2],
    explanation: 'Burstable uses CPU credits and is intended for development and low-traffic workloads, not production. Note that it doesn\'t support built-in PgBouncer.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/compute-storage/concepts-compute',
  },

  // ---------------------------------------------------------------------------
  // pg-vector-rag
  // ---------------------------------------------------------------------------
  {
    id: 'pg-enable-vector', skill: 'pg-vector-rag', topic: 'Enabling pgvector',
    q: 'On Azure Database for PostgreSQL flexible server, `CREATE EXTENSION vector;` fails because the extension isn\'t allowed. What must you do first?',
    options: ['Restart the server', 'Add `vector` to the `azure.extensions` server parameter', 'Upgrade to the Memory Optimized tier', 'Install pgvector into the server with `pip install pgvector`'],
    answers: [1],
    explanation: 'Extensions must be allowlisted in `azure.extensions` before you can create them; the extension name is `vector`, not pgvector. After that, run `CREATE EXTENSION vector;` in each database that needs it.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector',
  },
  {
    id: 'pg-cosine-op', skill: 'pg-vector-rag', topic: 'Distance operators',
    q: 'Which pgvector operator returns cosine distance?',
    options: ['`<->`', '`<#>`', '`<=>`', '`@@`'],
    answers: [2],
    explanation: '`<=>` is cosine distance, `<->` is Euclidean (L2) distance, and `<#>` is negative inner product. `@@` is the full-text search match operator.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgvector',
  },
  {
    id: 'pg-rag-filter', skill: 'pg-vector-rag', topic: 'Metadata filtering',
    q: 'A multi-tenant RAG app must retrieve only chunks that belong to the signed-in user\'s tenant. Which query pattern should you use?',
    options: ['`SELECT content FROM chunks ORDER BY embedding <=> %s LIMIT 5`, then remove other tenants in Python', '`SELECT content FROM chunks WHERE embedding = %s AND tenant_id = %s`', '`SELECT content FROM chunks ORDER BY tenant_id LIMIT 5`', '`SELECT content FROM chunks WHERE tenant_id = %s ORDER BY embedding <=> %s LIMIT 5`'],
    answers: [3],
    explanation: 'Filter on metadata in SQL, ideally with an index on the filter column, so the top-k results are already scoped to the tenant. Filtering afterwards can return fewer than k rows and sends other tenants\' data to the app tier.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/5-run-vector-similarity-search-semantic-retrieval',
  },
  {
    id: 'pg-rag-create-embeddings', skill: 'pg-vector-rag', topic: 'azure_ai extension',
    q: 'You use the `azure_ai` extension to embed the user\'s question inside SQL. Why is the `::vector` cast needed?',
    code: `SELECT id, title
FROM documents
ORDER BY embedding <=> azure_openai.create_embeddings(
  'text-embedding-3-small',
  'How do I rotate storage keys?'
)::vector
LIMIT 5;`,
    options: ['It normalizes the embedding to unit length so that cosine distance and inner product give the same ranking', 'It makes the call asynchronous', '`create_embeddings` returns `real[]`, which must be converted to the pgvector `vector` type for `<=>`', 'It stores the embedding in the `documents` table'],
    answers: [2],
    explanation: '`azure_openai.create_embeddings` returns `real[]`, and pgvector operators work on `vector`, so the result is cast. The first argument is the deployment name in Azure OpenAI.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/azure-ai/generative-ai-azure-openai',
  },
  {
    id: 'pg-rag-azure-ai-setup', skill: 'pg-vector-rag', topic: 'azure_ai extension',
    q: 'You want to call Azure OpenAI from SQL with the `azure_ai` extension by using key-based authentication. Which two steps are required? (Choose two.)',
    options: ['Add `azure_ai` to `azure.extensions` and run `CREATE EXTENSION azure_ai;` in the database', 'Install the `openai` Python package on the database server', 'Run `azure_ai.set_setting()` for `azure_openai.endpoint` and `azure_openai.subscription_key`', 'Add the Azure OpenAI endpoint to `pgbouncer.stats_users`'],
    answers: [0, 2],
    explanation: 'The extension must be allowlisted and created, then configured with `azure_ai.set_setting` for the endpoint and key (or `azure_openai.auth_type` set to `managed-identity`). You can\'t install Python packages on the managed server.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/azure-ai/generative-ai-azure-openai',
  },
  {
    id: 'pg-rag-embed-batches', skill: 'pg-vector-rag', topic: 'azure_ai extension',
    q: 'A single `UPDATE` that calls `azure_openai.create_embeddings()` for 2 million rows fails part-way with throttling errors from Azure OpenAI. What should you do?',
    options: ['Raise `max_connections` so more requests run in parallel', 'Embed rows in smaller batches (such as a few hundred per statement) and retry throttled batches', 'Wrap the whole update in `SET LOCAL enable_seqscan = off`', 'Create the HNSW index before generating the embeddings so each row update is faster and needs less memory'],
    answers: [1],
    explanation: 'Azure OpenAI enforces rate limits, so the Learn tutorial updates rows in batches and the function has retry settings such as `max_attempts`. More parallel connections would only increase throttling.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/azure-ai/generative-ai-semantic-search',
  },
  {
    id: 'pg-rag-threshold', skill: 'pg-vector-rag', topic: 'Semantic retrieval',
    q: 'Your assistant should answer "I don\'t know" instead of using unrelated context when nothing relevant exists. Which query implements this?',
    code: `SELECT id, content, embedding <=> %(q)s AS distance
FROM chunks
-- ???
ORDER BY embedding <=> %(q)s
LIMIT 5;`,
    options: ['`WHERE distance < 0.4` using the select-list alias', '`HAVING embedding <=> %(q)s < 0.4`', 'Raise `LIMIT` to 50 so more context is available', '`WHERE embedding <=> %(q)s < 0.4`'],
    answers: [3],
    explanation: 'A distance threshold in `WHERE` returns no rows when nothing is similar enough, while `LIMIT` caps the count. A select-list alias can\'t be referenced in `WHERE`, because `WHERE` is evaluated before `SELECT`.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/5-run-vector-similarity-search-semantic-retrieval',
  },
  {
    id: 'pg-rag-inner-product', skill: 'pg-vector-rag', topic: 'Distance operators',
    q: 'Your embeddings come from Azure OpenAI and are normalized to length 1. You want the best query performance while keeping the same ranking as cosine similarity. Which query should you use?',
    options: ['`ORDER BY embedding <#> %s LIMIT 10` with a `vector_ip_ops` index', '`ORDER BY embedding <#> %s DESC LIMIT 10` with a `vector_cosine_ops` index', '`ORDER BY embedding <-> %s DESC LIMIT 10` with a `vector_l2_ops` index', '`ORDER BY inner_product(embedding, %s) LIMIT 10` with no index'],
    answers: [0],
    explanation: 'For normalized vectors, inner product gives the same ranking as cosine and is cheaper to compute. `<#>` returns the negative inner product, so ascending order puts the most similar rows first, and the index needs `vector_ip_ops`.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-optimize-performance-pgvector',
  },
  {
    id: 'pg-rag-hybrid', skill: 'pg-vector-rag', topic: 'Hybrid search',
    q: 'Users of a legal research app search for exact case names such as "Smith v. Jones", and pure vector search sometimes misses them. What should you implement?',
    options: ['Increase `hnsw.ef_search` to 1,000', 'Switch from cosine to L2 distance', 'Hybrid search that combines a full-text `ts_rank` score (GIN index on a `tsvector`) with vector similarity', 'Re-embed the documents with a larger embedding model and store the vectors as `halfvec` to save space'],
    answers: [2],
    explanation: 'Full-text search captures exact terms and vector search captures meaning; hybrid ranking combines both. Index tuning can\'t make vector search match literal names that the embedding doesn\'t represent.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/5-run-vector-similarity-search-semantic-retrieval',
  },
  {
    id: 'pg-rag-rerank-pattern', skill: 'pg-vector-rag', topic: 'Reranking',
    q: 'The DiskANN documentation suggests this query shape. What is its purpose?',
    code: `SELECT id, distance
FROM (
  SELECT id, embedding <=> %s AS distance
  FROM docs
  ORDER BY embedding <=> %s
  LIMIT 50
) AS candidates
ORDER BY distance
LIMIT 10;`,
    options: ['It forces a sequential scan over the whole table so that every row is compared and results are exact', 'It fetches a larger candidate set from the ANN index, then re-sorts by exact distance and keeps the top 10', 'It avoids calling the embedding model twice', 'It splits the query across two PostgreSQL servers'],
    answers: [1],
    explanation: 'The inner query uses the index to get 50 approximate neighbors, and the outer query reorders them by the exact distance before taking 10. This helps when the index returns results approximately or out of order.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-rag-iterative-search', skill: 'pg-vector-rag', topic: 'Filtered vector search',
    q: 'A filtered query (`WHERE category = %s ORDER BY embedding <=> %s LIMIT 20`) on a DiskANN index returns only 6 rows, although many matching rows exist. You find that `diskann.iterative_search` was set to `off`. What should you do?',
    options: ['Set `diskann.iterative_search` back to `relaxed_order` (the default) or `strict_order`', 'Remove the `WHERE` clause from the query and filter the 20 results in the application', 'Lower `diskann.l_value_is` to 10', 'Rebuild the index with `max_neighbors = 8`'],
    answers: [0],
    explanation: 'With iterative search off, DiskANN returns at most `l_value_is` candidates, and the filter can discard most of them. Iterative modes keep searching in batches until the `LIMIT` is satisfied; `strict_order` also keeps results ordered.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/extensions/how-to-use-pgdiskann',
  },
  {
    id: 'pg-rag-context-window', skill: 'pg-vector-rag', topic: 'RAG retrieval',
    q: 'Chunks often refer to "the conditions above", so your RAG retriever also fetches the chunks immediately before and after each match (`chunk_index BETWEEN i - 1 AND i + 1`). Which index best supports this neighbor lookup?',
    options: ['A composite B-tree index on `(document_id, chunk_index)`', 'A GIN index on a `tsvector` column built from `content`', 'A second HNSW index on `embedding`', 'A hash index on `chunk_index`'],
    answers: [0],
    explanation: 'Neighbor lookups filter by document and a range of chunk positions, which a composite B-tree on `(document_id, chunk_index)` serves directly. A hash index can\'t serve range predicates.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/6-implement-retrieval-patterns-rag-pipelines',
  },
  {
    id: 'pg-rag-recall', skill: 'pg-vector-rag', topic: 'Retrieval quality',
    q: 'Evaluation shows that your RAG retriever misses relevant chunks (low recall), while latency has headroom. Which two changes increase recall? (Choose two.)',
    options: ['Tighten the distance threshold from 0.5 to 0.3', 'Increase `hnsw.ef_search`', 'Retrieve more chunks (larger k) or loosen the distance threshold', 'Lower `hnsw.ef_search` to 10'],
    answers: [1, 2],
    explanation: 'A wider HNSW search and more or looser candidates bring back more of the true neighbors. A tighter threshold and a smaller `ef_search` improve precision or speed at the cost of recall.',
    link: 'https://learn.microsoft.com/en-us/training/modules/implement-vector-search-azure-database-postgresql/6-implement-retrieval-patterns-rag-pipelines',
  },
  {
    id: 'pg-rag-langchain', skill: 'pg-vector-rag', topic: 'Frameworks',
    q: 'You are building a LangChain RAG app on Azure Database for PostgreSQL and want the vector store to connect with Microsoft Entra ID through `DefaultAzureCredential`. Which package provides `AzurePGConnectionPool` and `AzurePGVectorStore`?',
    options: ['`azure-search-documents`', '`langchain-azure-postgresql`', '`azure-cosmos`', '`langchain-chroma`'],
    answers: [1],
    explanation: 'The `langchain-azure-postgresql` package provides `AzurePGConnectionPool`, which gets Entra tokens through `azure-identity`, and `AzurePGVectorStore`. `azure-search-documents` is the Azure AI Search SDK.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/azure-ai/generative-ai-develop-with-langchain',
  },

  // ---------------------------------------------------------------------------
  // pg-connections
  // ---------------------------------------------------------------------------
  {
    id: 'pg-pgbouncer', skill: 'pg-connections', topic: 'PgBouncer',
    q: 'Many short-lived Azure Functions invocations exhaust connections on a General Purpose flexible server. What is the built-in fix?',
    options: ['Raise `max_connections` to 100,000 and restart the server', 'Scale down to the Burstable tier', 'Enable the built-in PgBouncer and connect on port 6432', 'Add a read replica'],
    answers: [2],
    explanation: 'Flexible server includes PgBouncer, which pools connections on port 6432 on the same host. Raising `max_connections` is discouraged and needs a restart, and Burstable doesn\'t support built-in PgBouncer.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-port', skill: 'pg-connections', topic: 'PgBouncer',
    q: 'You set `pgbouncer.enabled` to `true`. Which change routes the app through the built-in pooler?',
    code: `# before
DATABASE_URL = "postgresql://app@contoso-pg.postgres.database.azure.com:5432/appdb?sslmode=require"`,
    options: ['Change the host to `contoso-pg.pgbouncer.database.azure.com`', 'Change the port to `6432` and keep the same host', 'Add `&pool=true` to the query string', 'Change the database name to `pgbouncer`'],
    answers: [1],
    explanation: 'Built-in PgBouncer runs on the same server and host name on port 6432, while 5432 still goes directly to PostgreSQL. The `pgbouncer` database is only for the admin console.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-burstable', skill: 'pg-connections', topic: 'PgBouncer',
    q: 'You try to enable built-in PgBouncer on a Burstable B2s server, but the option isn\'t available. What should you do?',
    options: ['Restart the server and try again', 'Add `pgbouncer` to the `azure.extensions` server parameter and restart', 'Enable high availability first', 'Scale the server to the General Purpose or Memory Optimized tier'],
    answers: [3],
    explanation: 'Built-in PgBouncer is supported only on General Purpose and Memory Optimized. It is a server feature, not an extension, so the allowlist doesn\'t matter.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-session-state', skill: 'pg-connections', topic: 'Pool modes',
    q: 'After moving an app to built-in PgBouncer with default settings, `LISTEN`/`NOTIFY` stops working and session-level `SET` values seem to disappear between transactions. Why?',
    options: ['Built-in PgBouncer defaults to transaction pooling, so the server connection can change between transactions', 'PgBouncer strips all `SET` commands for security', 'Port 6432 doesn\'t support TLS', 'Built-in PgBouncer uses statement pooling by default, so each statement may run on another server connection'],
    answers: [0],
    explanation: 'Built-in PgBouncer defaults to `transaction` mode, which returns the server connection to the pool after each transaction, so session state isn\'t kept. Open-source PgBouncer defaults to session mode, which is a common source of confusion.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-set-local', skill: 'pg-connections', topic: 'Pool modes',
    q: 'Through PgBouncer in transaction mode, the following code sometimes runs the search with the default `hnsw.ef_search`. How should you fix it?',
    code: `with conn.cursor() as cur:
  cur.execute("SET hnsw.ef_search = 200")
  conn.commit()
  cur.execute(
    "SELECT id FROM docs ORDER BY embedding <=> %s LIMIT 10",
    (query_vec,),
  )
  rows = cur.fetchall()`,
    options: ['Move the `SET` after the `SELECT`', 'Run `SET SESSION hnsw.ef_search = 200` instead of the plain `SET` statement', 'Run `SET LOCAL hnsw.ef_search = 200` in the same transaction as the `SELECT`', 'Increase `pgbouncer.default_pool_size`'],
    answers: [2],
    explanation: 'In transaction mode, the next transaction may run on a different server connection that never saw the `SET`. `SET LOCAL` inside the same transaction applies the setting exactly where it is needed and resets at commit, which is safe for pooled connections.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/6-connection-optimization',
  },
  {
    id: 'pg-conn-prepared', skill: 'pg-connections', topic: 'PgBouncer',
    q: 'Your driver uses protocol-level prepared statements, and you want to keep them while using built-in PgBouncer in transaction mode. What should you configure?',
    options: ['Set `pgbouncer.pool_mode` to `statement`', 'Set `pgbouncer.max_prepared_statements` to a value greater than 0', 'Rewrite the queries to use SQL-level `PREPARE` and `EXECUTE` statements', 'Set `pgbouncer.min_pool_size` to 0'],
    answers: [1],
    explanation: 'Setting `pgbouncer.max_prepared_statements` above 0 (default 0) lets PgBouncer track protocol-level prepared statements in transaction mode. SQL-level `PREPARE` statements aren\'t supported, and statement mode can\'t be used with prepared statements.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-too-many', skill: 'pg-connections', topic: 'Connection limits',
    q: 'During traffic spikes, clients get `FATAL: sorry, too many clients already`. Most connections are idle between short queries. What is the recommended fix?',
    options: ['Double `max_connections` and restart the server', 'Open a new connection for every query and close it immediately', 'Set `require_secure_transport` to `OFF` so new connections skip the TLS handshake and are set up faster', 'Use connection pooling, such as built-in PgBouncer in transaction mode, so clients share fewer connections'],
    answers: [3],
    explanation: 'Each PostgreSQL connection is a separate process, so Learn discourages raising `max_connections` and recommends a pooler instead. Opening a connection per query adds latency and CPU cost and makes the problem worse.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-limits',
  },
  {
    id: 'pg-conn-reserved', skill: 'pg-connections', topic: 'Connection limits',
    q: 'A General Purpose D2s server has the default `max_connections` of 859. Azure reserves 15 connections (`reserved_connections` plus `superuser_reserved_connections`). How many connections can application users open?',
    options: ['859', '874', '844', '829'],
    answers: [2],
    explanation: 'Available user connections are `max_connections` minus the reserved connections: 859 - 15 = 844. Reserved connections are kept for administrative and service access.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/configure-maintain/concepts-limits',
  },
  {
    id: 'pg-conn-psycopg-pool', skill: 'pg-connections', topic: 'Application pooling',
    q: 'What happens to `conn` when the `with` block in this function exits?',
    code: `from psycopg_pool import ConnectionPool

pool = ConnectionPool(conninfo, min_size=5, max_size=20, max_idle=300)

def search(query_vec):
  with pool.connection() as conn:
    return conn.execute(
      "SELECT id FROM docs ORDER BY embedding <=> %s LIMIT 10",
      (query_vec,),
    ).fetchall()`,
    options: ['The connection is returned to the pool for reuse, even if an exception was raised', 'The physical connection to PostgreSQL is closed, and the pool opens a new one on next use', 'The pool is closed and must be re-created', 'The connection stays checked out until the process exits'],
    answers: [0],
    explanation: '`pool.connection()` lends a connection and returns it to the pool when the block exits, so later calls avoid the TCP, TLS and authentication cost. `max_idle` closes connections that have been idle too long.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/6-connection-optimization',
  },
  {
    id: 'pg-conn-pool-sizing', skill: 'pg-connections', topic: 'Application pooling',
    q: 'Ten instances of a containerized API each use `psycopg_pool` against one flexible server. How should you set each instance\'s `max_size`?',
    options: ['Set it to the server\'s `max_connections` value so that no instance ever waits for a free connection', 'Set it to 1 to minimize server load', 'Leave it unbounded so each pool can grow with demand during traffic peaks', 'Divide the connections the server can handle by the number of instances, leaving headroom'],
    answers: [3],
    explanation: 'Every instance\'s pool counts against the same server limit, so the per-instance maximum should be the server capacity divided by the instance count, minus headroom. Using the full limit per instance would oversubscribe the server tenfold.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/6-connection-optimization',
  },
  {
    id: 'pg-conn-metrics', skill: 'pg-connections', topic: 'PgBouncer monitoring',
    q: 'You suspect clients are queuing in the built-in PgBouncer during peaks. How can you confirm it in Azure Monitor?',
    options: ['Check the `Active connections` metric only', 'Enable `log_connections` and search the PostgreSQL logs for waiting clients', 'Set `metrics.pgbouncer_diagnostics` to `on` and watch `client_connections_waiting`', 'Query `pg_stat_activity` on port 5432'],
    answers: [2],
    explanation: 'PgBouncer metrics are emitted only after `metrics.pgbouncer_diagnostics` is enabled; `client_connections_waiting` shows clients waiting for a server connection. `pg_stat_activity` only shows server-side backends, not PgBouncer\'s queue.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-ha-failover', skill: 'pg-connections', topic: 'High availability',
    q: 'A zone-redundant HA server with built-in PgBouncer fails over to the standby. What should the application do?',
    options: ['Retry with the same connection string, because PgBouncer restarts on the new primary', 'Switch to the standby\'s private IP address', 'Change the port from 6432 to 5432 until PgBouncer is re-enabled on the new primary', 'Re-enable `pgbouncer.enabled` on the new primary'],
    answers: [0],
    explanation: 'After failover, PgBouncer restarts on the new primary and the host name and port stay the same. Existing connections drop, so clients just need retry logic.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-pool-modes', skill: 'pg-connections', topic: 'Pool modes',
    q: 'Which two statements about PgBouncer pool modes are true? (Choose two.)',
    options: ['Statement mode doesn\'t allow multi-statement transactions', 'Session mode reduces server connections the most', 'Session mode is the default for the built-in PgBouncer on flexible server', 'Transaction mode returns the server connection to the pool after each transaction'],
    answers: [0, 3],
    explanation: 'Transaction mode (the built-in default) releases the server connection at commit or rollback, and statement mode releases it after each statement, so transactions spanning statements aren\'t allowed. Session mode holds the connection for the whole client session, which reduces connections the least.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-pgbouncer',
  },
  {
    id: 'pg-conn-aks-sidecar', skill: 'pg-connections', topic: 'Pooling architecture',
    q: 'An AKS app scales to thousands of pods, each with its own PgBouncer sidecar. The server still runs out of connections. Why?',
    options: ['Sidecars can\'t use TLS, so the server rejects their connections and the clients keep retrying', 'Each sidecar keeps its own pool of server connections, so the total grows with pod count', 'PgBouncer can\'t run in containers', 'AKS pods must connect on port 5432'],
    answers: [1],
    explanation: 'With the sidecar pattern, every pod has a separate pool, so thousands of pods can still exhaust server connections. A centralized pooler or the built-in PgBouncer shares one pool across all clients.',
    link: 'https://learn.microsoft.com/en-us/azure/postgresql/connectivity/concepts-connection-pooling-best-practices',
  },
  {
    id: 'pg-conn-batch-any', skill: 'pg-connections', topic: 'Round trips',
    q: 'An API looks up embeddings for 50 product IDs by running 50 separate `SELECT ... WHERE id = %s` queries. How can you reduce latency the most?',
    options: ['Run the 50 queries in parallel, each on its own new connection', 'Raise `hnsw.ef_search`', 'Add `LIMIT 1` to each query', 'Use one query with `WHERE id = ANY(%s)` and pass the list of IDs'],
    answers: [3],
    explanation: 'Fetching everything in one query removes 49 network round trips and their parsing overhead. Opening extra connections adds connection setup cost on top.',
    link: 'https://learn.microsoft.com/en-us/training/modules/optimize-vector-search-azure-database-postgresql/6-connection-optimization',
  },
];
