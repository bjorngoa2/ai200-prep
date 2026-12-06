import type { QuestionDraft } from '../types';

const MEMORY = 'https://learn.microsoft.com/en-us/azure/redis/best-practices-memory-management';
const CACHE_ASIDE = 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside';
const ARCHITECTURE = 'https://learn.microsoft.com/en-us/azure/redis/architecture';
const ENTRA = 'https://learn.microsoft.com/en-us/azure/redis/entra-for-authentication';
const PYTHON = 'https://learn.microsoft.com/en-us/azure/redis/python-get-started';
const WRITE_THROUGH = 'https://learn.microsoft.com/en-us/azure/architecture/databases/architecture/write-through-caching-azure-sql-managed-redis';
const MODULES = 'https://learn.microsoft.com/en-us/azure/redis/redis-modules';
const VECTOR = 'https://learn.microsoft.com/en-us/azure/redis/overview-vector-similarity';
const SEMANTIC_CACHE = 'https://learn.microsoft.com/en-us/azure/redis/tutorial-semantic-cache';
const OVERVIEW = 'https://learn.microsoft.com/en-us/azure/redis/overview';
const CLI = 'https://learn.microsoft.com/en-us/cli/azure/redisenterprise';

export const REDIS: QuestionDraft[] = [
  // ---------------------------------------------------------------- redis-data
  {
    id: 'redis-cache-aside', skill: 'redis-data', topic: 'Cache-aside pattern',
    q: 'You are developing an API that reads product details from Azure SQL Database and uses Azure Managed Redis with the cache-aside pattern. A request for a product results in a cache miss. What should the application do?',
    options: [
      'Return HTTP 404 and let a background job populate the cache',
      'Read the product from the database, write it to the cache with an expiration, and return it',
      'Wait for Azure Managed Redis to load the product from the database automatically',
      'Write the product to the database again so that the cache is refreshed',
    ],
    answers: [1],
    explanation: 'In cache-aside, the application itself loads data on demand: on a miss it reads the data store, adds the item to the cache (typically with a TTL), and returns it. Redis doesn\'t provide read-through loading from your database, so the application must do it.',
    link: CACHE_ASIDE,
  },
  {
    id: 'redis-set-ex', skill: 'redis-data', topic: 'Expiration',
    q: 'You are caching LLM completions in Azure Managed Redis by using redis-py. Each entry must be removed automatically after 10 minutes, and the value and expiration must be set in a single atomic command. Which call should you use?',
    options: [
      '`r.set(key, value); r.persist(key)`',
      '`r.setex(key, 600000, value)`',
      '`r.set(key, value, ex=600)`',
      '`r.set(key, value, keepttl=600)`',
    ],
    answers: [2],
    explanation: '`ex=600` sends `SET key value EX 600`, which writes the value and a 600-second TTL atomically. `setex` takes seconds (so 600000 is almost a week), `persist` removes a TTL, and `keepttl` is a Boolean that preserves an existing TTL.',
    link: MEMORY,
  },
  {
    id: 'redis-invalidate', skill: 'redis-data', topic: 'Cache invalidation',
    q: 'Your application uses cache-aside with Azure Managed Redis. An administrator updates the price of one product in the database through the application. You need subsequent reads to return the new price without affecting other cached products. What should the application do?',
    options: [
      'Run `FLUSHALL` so that every key is reloaded from the database',
      'Remove the TTL from the product key so that it is refreshed on the next read',
      'Restart the Azure Managed Redis instance during a maintenance window',
      'Delete the product\'s cache key after the database update succeeds',
    ],
    answers: [3],
    explanation: 'Cache-aside invalidates the corresponding item after writing to the data store, so the next read repopulates it with fresh data. Flushing the whole cache forces every request back to the database at once and is far more disruptive than invalidating one key.',
    link: CACHE_ASIDE,
  },
  {
    id: 'redis-volatile-lru', skill: 'redis-data', topic: 'Eviction policy',
    q: 'You created an Azure Managed Redis instance with the default settings. Your application stores user sessions without setting an expiration. When the cache reaches its memory limit, writes start failing with out-of-memory errors instead of older keys being evicted. What is the cause?',
    options: [
      'The default `volatile-lru` policy only evicts keys that have a TTL, and none of the keys have one',
      'The default `noeviction` policy rejects all new writes once the memory limit is reached',
      'The default `allkeys-lru` policy can\'t evict keys while they are replicated to replica shards',
      'Eviction is only supported on the Flash Optimized tier, where cold values move to NVMe',
    ],
    answers: [0],
    explanation: 'The default eviction policy for Azure Managed Redis is `volatile-lru`, so only keys with an expiration are eligible; with no TTLs nothing can be evicted. Set TTLs on the keys or choose `allkeys-lru` if any key may be evicted under memory pressure.',
    link: MEMORY,
  },
  {
    id: 'redis-invalidate-order', skill: 'redis-data', topic: 'Cache invalidation',
    q: 'You review the following update method in an application that uses cache-aside with Azure Managed Redis. Under concurrent load, users occasionally see the old product data for the whole TTL after an update. What should you change?',
    code: `def update_product(product):
  key = f'product:{product.id}'
  r.delete(key)
  db.update(product)`,
    options: [
      'Replace `r.delete(key)` with `r.expire(key, 0)` so the deletion is atomic',
      'Update the database first and then delete the cache key',
      'Delete the key both before and after `db.update` without changing anything else',
      'Wrap the two calls in a Redis `MULTI`/`EXEC` transaction',
    ],
    answers: [1],
    explanation: 'If the key is removed first, another request can miss, read the not-yet-updated row, and put the stale value back in the cache. The cache-aside guidance is to update the data store before removing the cached item; a Redis transaction can\'t include the database write.',
    link: CACHE_ASIDE,
  },
  {
    id: 'redis-set-overwrites-ttl', skill: 'redis-data', topic: 'Expiration',
    q: 'You run the following redis-py code against Azure Managed Redis. What does the final line print?',
    code: `r.set('product:42', payload, ex=300)
time.sleep(10)
r.set('product:42', updated_payload)
print(r.ttl('product:42'))`,
    options: [
      '`290`',
      '`300`',
      '`-1`',
      '`-2`',
    ],
    answers: [2],
    explanation: 'A successful `SET` without `EX`/`PX`/`KEEPTTL` discards the previous time to live, so the key no longer expires and `TTL` returns `-1`. `-2` would mean the key doesn\'t exist; pass `ex=` again or `keepttl=True` to keep an expiration.',
    link: MEMORY,
  },
  {
    id: 'redis-entra-ssl', skill: 'redis-data', topic: 'Microsoft Entra authentication',
    q: 'A Python app connects to Azure Managed Redis with Microsoft Entra ID by using the following code. The app\'s managed identity is already added as a Redis user on the cache\'s **Authentication** page, but `ping()` fails. What should you change?',
    code: `credential_provider = create_from_default_azure_credential(
  ('https://redis.azure.com/.default',),
)

r = redis.Redis(
  host=os.environ['REDIS_HOST'],
  port=10000,
  decode_responses=True,
  credential_provider=credential_provider,
)
print(r.ping())`,
    options: [
      'Change the port to `6380`',
      'Change the scope to `https://management.azure.com/.default`',
      'Replace the credential provider with the cache access key',
      'Add `ssl=True` to the `redis.Redis` constructor',
    ],
    answers: [3],
    explanation: 'Microsoft Entra authentication is supported only over TLS connections, so the client must set `ssl=True`. Port `10000` is correct for Azure Managed Redis; `6380` is the TLS port of the older Azure Cache for Redis.',
    link: PYTHON,
  },
  {
    id: 'redis-entra-token-refresh', skill: 'redis-data', topic: 'Microsoft Entra authentication',
    q: 'A long-running worker acquires a Microsoft Entra token once at startup and passes it as the password, with the managed identity\'s object ID as the username, when it connects to Azure Managed Redis. The worker runs fine for about an hour and then starts failing to authenticate. What should you do?',
    options: [
      'Use a credential provider such as `redis-entraid` that refreshes the token and re-sends `AUTH` before the token expires',
      'Add the managed identity to a Microsoft Entra group and grant the group access to the cache',
      'Request the token for the `https://management.azure.com/.default` scope, which issues longer-lived tokens',
      'Increase `socket_timeout` so that the connection isn\'t closed when the token expires',
    ],
    answers: [0],
    explanation: 'Clients must periodically refresh the Entra token and send a new `AUTH` command before expiry (Microsoft recommends at least three minutes early); the `redis-entraid` provider does this automatically. Microsoft Entra groups aren\'t supported for cache access, and the token scope must be `https://redis.azure.com/.default`.',
    link: ENTRA,
  },
  {
    id: 'redis-crossslot-hash-tags', skill: 'redis-data', topic: 'Clustering',
    q: 'Your Azure Managed Redis instance uses the OSS clustering policy. A checkout routine runs a `MULTI`/`EXEC` transaction that updates the keys `cart:1001` and `cart:1001:total`, and it fails with a `CROSSSLOT` error. You need to keep the OSS clustering policy. What should you do?',
    options: [
      'Use a non-cluster-aware client on port `10000` so that the proxy routes both keys',
      'Use `WATCH` on both keys instead of `MULTI` so that each command runs on its own shard',
      'Rename the keys to `{cart:1001}` and `{cart:1001}:total` so that both hash to the same slot',
      'Scale to a larger SKU so that both keys are more likely to land on the same shard',
    ],
    answers: [2],
    explanation: 'With the OSS clustering policy, all keys in a multi-key command or transaction must map to the same hash slot; a hash tag in braces makes Redis hash only the tagged part of the key. Adding shards makes cross-slot failures more likely, not less.',
    link: ARCHITECTURE,
  },
  {
    id: 'redis-enterprise-multikey', skill: 'redis-data', topic: 'Clustering',
    q: 'Your Azure Managed Redis instance uses the Enterprise clustering policy and isn\'t geo-replicated. Which two commands can operate on keys in different hash slots without returning a `CROSSSLOT` error? (Choose two.)',
    options: [
      '`MGET`',
      '`SUNIONSTORE`',
      '`UNLINK`',
      '`RENAME`',
    ],
    answers: [0, 2],
    explanation: 'With the Enterprise clustering policy, only `DEL`, `MSET`, `MGET`, `EXISTS`, `UNLINK`, and `TOUCH` are allowed across slots. Other multi-key commands such as `SUNIONSTORE` and `RENAME` still require their keys to be in the same slot.',
    link: ARCHITECTURE,
  },
  {
    id: 'redis-used-memory-ha', skill: 'redis-data', topic: 'Memory management',
    q: 'You load about 10 GB of cached data into an Azure Managed Redis instance that has high availability enabled. The **Used Memory** metric reports about 20 GB. What explains the difference?',
    options: [
      'Every key has a TTL, and expiration tracking doubles memory usage',
      'The metric includes memory used by both primary and replica shards',
      'The metric includes about 20% of memory reserved for failover buffers',
      'Data persistence is enabled, and the metric counts the on-disk copy',
    ],
    answers: [1],
    explanation: 'With high availability, **Used Memory** includes primary and replica shards, so it can be roughly twice the dataset size. The SKU limit already accounts for replication, so monitor **Used Memory Percentage** instead of choosing a larger SKU.',
    link: MEMORY,
  },
  {
    id: 'redis-memory-alert', skill: 'redis-data', topic: 'Memory management',
    q: 'You need to be alerted before an Azure Managed Redis instance runs out of memory so that you can scale it in time. Microsoft recommends a metric that already accounts for the SKU memory limit and high-availability replication. Which metric should you alert on?',
    options: [
      '**Used Memory**, because it reports the raw bytes consumed across all shards',
      '**Evicted Keys**, because it rises as soon as the cache approaches its limit',
      '**Cache Misses**, because misses increase when memory starts running out',
      '**Used Memory Percentage**, because it accounts for the SKU limit and replicas',
    ],
    answers: [3],
    explanation: '**Used Memory Percentage** shows how close you are to capacity without adjusting for replica memory; if it stays above 75%, consider scaling up. Raw **Used Memory** includes replica shards and is harder to interpret, and evictions only appear after memory pressure already occurs.',
    link: MEMORY,
  },
  {
    id: 'redis-write-through', skill: 'redis-data', topic: 'Caching patterns',
    q: 'A read-heavy inventory service uses Azure SQL Database as the system of record and Azure Managed Redis as a cache. After an application-controlled write, the very next read must return the new value from the cache, without a cache miss or stale window. Which caching approach should you implement?',
    options: [
      'Write-through: commit to the database, then update the cache key before acknowledging the write',
      'Cache-aside: write the change to the database, then delete the corresponding cache key',
      'Cache-aside with a much shorter TTL on every key so that stale values expire within seconds',
      'The `allkeys-lru` eviction policy so that stale keys are evicted before fresh ones are read',
    ],
    answers: [0],
    explanation: 'Write-through updates the data store and the cache as part of the same write, so readers see the new value immediately. Cache-aside invalidates on write, so a reader can briefly miss or see stale data before the next load.',
    link: WRITE_THROUGH,
  },
  {
    id: 'redis-cache-aside-unsuitable', skill: 'redis-data', topic: 'Cache-aside pattern',
    q: 'You are evaluating whether to add cache-aside caching with Azure Managed Redis to several workloads. In which two situations is the cache-aside pattern likely to be unsuitable? (Choose two.)',
    options: [
      'Resource demand is unpredictable and the app can\'t know in advance which data it needs',
      'The data is sensitive or security related and the cache is shared by multiple applications',
      'The cache doesn\'t provide native read-through and write-through operations',
      'Most requests would result in a cache miss',
    ],
    answers: [1, 3],
    explanation: 'Cache-aside is a poor fit for sensitive data in a shared cache and when most requests miss, because checking and loading the cache then adds overhead without benefit. Unpredictable demand and a lack of native read-through support are reasons to use cache-aside.',
    link: CACHE_ASIDE,
  },

  // -------------------------------------------------------------- redis-vector
  {
    id: 'redis-search-module', skill: 'redis-vector', topic: 'RediSearch module',
    q: 'You plan to use a new Azure Managed Redis instance running Redis 7.4 as a vector store for a RAG application. What must you do when you create the instance?',
    options: [
      'Enable active geo-replication, which installs the search engine on every node',
      'Select the RedisJSON module only, because vectors must be stored as JSON',
      'Enable the RediSearch module, because modules can\'t be added after creation',
      'Nothing; vector search is enabled by default on every tier',
    ],
    answers: [2],
    explanation: 'Vector indexing and the `FT.*` commands come from the RediSearch module, which must be selected at creation time for Redis 7.4 and can\'t be added later. Vectors can be stored in hashes or JSON, so RedisJSON alone doesn\'t provide search.',
    link: MODULES,
  },
  {
    id: 'redis-knn', skill: 'redis-vector', topic: 'KNN query',
    q: 'An index `idx` has a vector field named `embedding`. You need the 5 documents closest to a query embedding, ordered by distance. Which command should you run?',
    options: [
      '`FT.SEARCH idx "@embedding:[KNN 5 $vec AS score]" PARAMS 2 vec <blob> SORTBY score DIALECT 2`',
      '`FT.SEARCH idx "*=>[KNN 5 @embedding $vec AS score]" PARAMS 2 vec <blob> SORTBY score DIALECT 1`',
      '`FT.SEARCH idx "*=>[KNN 5 @embedding $vec AS score]" SORTBY score DIALECT 2`',
      '`FT.SEARCH idx "*=>[KNN 5 @embedding $vec AS score]" PARAMS 2 vec <blob> SORTBY score DIALECT 2`',
    ],
    answers: [3],
    explanation: 'A KNN query uses `<filter>=>[KNN k @field $param AS alias]`, passes the query vector bytes in `PARAMS`, and requires `DIALECT 2` or later. The option with `DIALECT 1` can\'t parse vector queries, and the option without `PARAMS` never supplies `$vec`.',
    link: VECTOR,
  },
  {
    id: 'redis-semantic-cache', skill: 'redis-vector', topic: 'Semantic caching',
    q: 'Users of your support chatbot often ask the same question in different words, and each request calls an Azure OpenAI chat model. You want to cut token cost and latency by reusing earlier answers. Which approach should you implement with Azure Managed Redis?',
    options: [
      'Cache responses keyed by a SHA-256 hash of the exact prompt text, with a one-hour TTL per entry',
      'Store prompt embeddings with responses, and reuse a response when a new prompt\'s embedding is close enough',
      'Cache the embedding model\'s weights in Redis so that prompts are embedded and answered faster',
      'Store each conversation in a Redis stream and replay the closest earlier answer to new users',
    ],
    answers: [1],
    explanation: 'Semantic caching embeds the prompt, runs a vector similarity search over cached prompts, and reuses the response when the match is close enough. Exact-text keys only hit for identical wording, so paraphrased questions would still call the model.',
    link: SEMANTIC_CACHE,
  },
  {
    id: 'redis-cli-clustering-policy', skill: 'redis-vector', topic: 'Clustering policy',
    q: 'You are scripting the creation of an Azure Managed Redis instance that will host a vector index. The `az redisenterprise create` command uses the OSS clustering policy unless you specify otherwise. What should you add to the command?',
    code: `az redisenterprise create \\
  --cluster-name amr-rag \\
  --resource-group rg-ai \\
  --location westeurope \\
  --sku Balanced_B10 \\
  --modules name="RediSearch"`,
    options: [
      '`--clustering-policy EnterpriseCluster`',
      '`--clustering-policy OSSCluster`',
      '`--eviction-policy NoEviction`',
      '`--access-keys-authentication Enabled`',
    ],
    answers: [0],
    explanation: 'RediSearch supports the Enterprise (`EnterpriseCluster`) and Non-clustered (`NoCluster`) clustering policies but not `OSSCluster`, which is the CLI default. Eviction and access-key settings don\'t affect whether RediSearch can be used.',
    link: CLI,
  },
  {
    id: 'redis-vector-tier', skill: 'redis-vector', topic: 'Tiers',
    q: 'You need an Azure Managed Redis instance for a large vector index. The workload needs a high memory-to-vCPU ratio, doesn\'t need maximum throughput, and should be as cost-effective as possible while still supporting vector search. Which tier should you choose?',
    options: [
      'Flash Optimized',
      'Compute Optimized',
      'Balanced',
      'Memory Optimized',
    ],
    answers: [3],
    explanation: 'Memory Optimized has an 8:1 memory-to-vCPU ratio at a lower price point and supports RediSearch. Flash Optimized is tempting for large datasets, but it doesn\'t support the RediSearch module and so can\'t run vector search.',
    link: OVERVIEW,
  },
  {
    id: 'redis-hnsw-vs-flat', skill: 'redis-vector', topic: 'Vector index algorithms',
    q: 'You are indexing 20 million product embeddings in Azure Managed Redis. Queries must return results with low latency, and slightly approximate results are acceptable. Which vector index algorithm should you specify in `FT.CREATE`?',
    options: [
      '`FLAT`',
      '`HNSW`',
      '`TEXT`',
      '`GEO`',
    ],
    answers: [1],
    explanation: '`HNSW` is an approximate nearest-neighbor graph index suited to large datasets where latency matters more than exhaustive precision. `FLAT` is an exact brute-force index better suited to smaller datasets; `TEXT` and `GEO` aren\'t vector algorithms.',
    link: VECTOR,
  },
  {
    id: 'redis-vector-dim-mismatch', skill: 'redis-vector', topic: 'Index schema',
    q: 'You created the following index while using an embedding model that returns 1,536-dimensional vectors. You then switch the app to a model that returns 3,072-dimensional vectors, and vector queries start failing. What should you do?',
    code: `FT.CREATE idx:docs ON HASH PREFIX 1 doc:
  SCHEMA
    content TEXT
    embedding VECTOR HNSW 6
      TYPE FLOAT32
      DIM 1536
      DISTANCE_METRIC COSINE`,
    options: [
      'Change `DISTANCE_METRIC` to `L2` so that vectors of different lengths can be compared',
      'Change the algorithm to `FLAT`, which accepts vectors of any dimension',
      'Re-create the index with `DIM 3072` and re-embed all documents with the new model',
      'Add `DIALECT 3` to the queries so that the index pads the shorter vectors',
    ],
    answers: [2],
    explanation: 'The query vector must have exactly the dimensions defined in the index, and one embedding model should be used consistently for a given index. Changing the metric or algorithm doesn\'t change the dimension requirement, and old 1,536-dimension vectors aren\'t comparable with the new model\'s vectors anyway.',
    link: VECTOR,
  },
  {
    id: 'redis-vector-filter', skill: 'redis-vector', topic: 'Hybrid search',
    q: 'A multitenant RAG application stores document chunks in Azure Managed Redis with a `TAG` field named `tenant`. A user from tenant `contoso` must only retrieve the 5 most similar chunks that belong to `contoso`. Which query should you use?',
    options: [
      '`FT.SEARCH idx "(@tenant:{contoso})=>[KNN 5 @embedding $vec AS score]" PARAMS 2 vec <blob> SORTBY score DIALECT 2`',
      '`FT.SEARCH idx "*=>[KNN 5 @embedding $vec AS score]" PARAMS 2 vec <blob> SORTBY score DIALECT 2`, then remove other tenants in code',
      '`FT.SEARCH idx "@tenant:{contoso}" LIMIT 0 5 DIALECT 2`',
      '`FT.SEARCH idx "*=>[KNN 5 @embedding $vec AS score]" PARAMS 2 vec <blob> SORTBY tenant DIALECT 2`',
    ],
    answers: [0],
    explanation: 'Putting the metadata filter before `=>[KNN ...]` restricts the candidate set to the tenant, so the top 5 results all belong to `contoso`. Filtering after an unfiltered KNN can return fewer than 5 results and still processes other tenants\' data.',
    link: VECTOR,
  },
  {
    id: 'redis-vector-score', skill: 'redis-vector', topic: 'Distance metrics',
    q: 'The index uses `DISTANCE_METRIC COSINE`. The following query returns three documents with `dist` values `0.08`, `0.21`, and `0.35`. Which statement is correct?',
    code: `FT.SEARCH idx:docs "*=>[KNN 3 @embedding $vec AS dist]"
  PARAMS 2 vec <query-bytes>
  SORTBY dist
  RETURN 2 title dist
  DIALECT 2`,
    options: [
      'The document with `0.35` is the most similar because a higher score means a closer match',
      'The document with `0.08` is the most similar because a lower cosine distance means a closer match',
      'The values are similarity percentages, so none of the documents is a good match',
      'The values are meaningless unless the index uses the `IP` metric',
    ],
    answers: [1],
    explanation: 'Redis returns a distance for `L2`, `IP`, and `COSINE`, where a smaller value means the vectors are closer; cosine distance is 1 minus cosine similarity. Treating the value as a similarity score reverses the ranking.',
    link: VECTOR,
  },
  {
    id: 'redis-vector-bytes', skill: 'redis-vector', topic: 'Storing vectors',
    q: 'Your index is defined `ON HASH` with a vector field `embedding` of `TYPE FLOAT32` and `DIM 1536`. The following code fails to store documents in a way the index can use. What should you change?',
    code: `emb = client.embeddings.create(
  model=deployment, input=text,
).data[0].embedding

r.hset(f'doc:{doc_id}', mapping={
  'content': text,
  'embedding': emb,
})`,
    options: [
      'Store `json.dumps(emb)` so that the vector is saved as a JSON string',
      'Store `np.array(emb, dtype=np.float64).tobytes()` for higher precision',
      'Change the key prefix to `idx:docs` so that the index picks up the document',
      'Store `np.array(emb, dtype=np.float32).tobytes()` as the `embedding` value',
    ],
    answers: [3],
    explanation: 'In a hash, a vector is stored as raw bytes whose size must match the field\'s `TYPE` and `DIM`, so a float32 buffer is required. A float64 buffer is twice the expected size, and JSON arrays are only used when the index is defined `ON JSON`.',
    link: VECTOR,
  },
  {
    id: 'redis-semantic-threshold', skill: 'redis-vector', topic: 'Semantic caching',
    q: 'You implemented a semantic cache with RedisVL on Azure Managed Redis. Users report that they sometimes receive cached answers to questions that are related to, but different from, the one they asked. What should you change?',
    code: `cache = SemanticCache(
  name='semcache_support_v1',
  redis_client=redis_client,
  vectorizer=vectorizer,
  distance_threshold=0.4,
  ttl=3600,
)
hits = cache.check(prompt=prompt, num_results=1)`,
    options: [
      'Lower `distance_threshold`, for example to `0.1`',
      'Raise `distance_threshold`, for example to `0.8`',
      'Increase `ttl` so that more answers stay in the cache',
      'Increase `num_results` so that more cached answers are compared',
    ],
    answers: [0],
    explanation: 'RedisVL `distance_threshold` uses cosine distance from 0 to 2, and lower values require closer matches. Raising it would make the cache match even looser prompts, increasing incorrect hits.',
    link: SEMANTIC_CACHE,
  },
  {
    id: 'redis-semantic-partition', skill: 'redis-vector', topic: 'Semantic caching',
    q: 'A semantic cache backed by Azure Managed Redis is shared by several tenants. You discover that a response generated for one tenant was returned to a user from another tenant. Which two actions prevent cross-tenant reuse of cached responses? (Choose two.)',
    options: [
      'Increase the similarity threshold so that only near-identical prompts match',
      'Use separate cache indexes, or filterable metadata fields, per tenant',
      'In Azure API Management, use `<vary-by>` in `llm-semantic-cache-lookup` with a tenant or subscription value',
      'Shorten the TTL of all cache entries to a few seconds',
    ],
    answers: [1, 2],
    explanation: 'Partitioning the cache by tenant, either with separate indexes or metadata filters in the app or with `vary-by` at the API Management gateway, prevents responses from crossing boundaries. A stricter threshold or shorter TTL only reduces how often the leak happens.',
    link: SEMANTIC_CACHE,
  },
  {
    id: 'redis-apim-semantic-cache', skill: 'redis-vector', topic: 'Semantic caching',
    q: 'Five internal apps call Azure OpenAI through Azure API Management. You need to add semantic caching for all of them centrally, without changing application code, and use Azure Managed Redis as the cache store. What should you configure?',
    options: [
      'The `cache-lookup` and `cache-store` policies, with Azure Managed Redis configured as the external cache',
      'The built-in semantic caching setting on the Azure Managed Redis instance, linked to an embeddings deployment',
      'The `llm-semantic-cache-lookup` and `llm-semantic-cache-store` policies with Azure Managed Redis as the external cache',
      'A RedisVL `SemanticCache` in each of the five applications, all sharing one Azure Managed Redis index',
    ],
    answers: [2],
    explanation: 'The `llm-semantic-cache-lookup` (inbound) and `llm-semantic-cache-store` (outbound) policies use an embeddings backend and an external Redis cache to reuse similar responses at the gateway. Semantic caching isn\'t a managed feature of Azure Managed Redis itself, and `cache-lookup` only matches exact requests.',
    link: SEMANTIC_CACHE,
  },
  {
    id: 'redis-vector-range', skill: 'redis-vector', topic: 'Vector range queries',
    q: 'A fraud-detection service stores transaction embeddings in Azure Managed Redis. For each new transaction, it must find every stored transaction within a given distance, and the number of matches can be anything from zero to thousands. Which query type should you use?',
    options: [
      'A KNN query with a large `K` value',
      'A vector range query that uses `VECTOR_RANGE` with a radius',
      'A full-text query on the transaction description',
      'An `FT.AGGREGATE` query grouped by transaction amount',
    ],
    answers: [1],
    explanation: 'Vector range queries return all vectors within a specified radius, which suits cases where you know how similar results must be but not how many there are. KNN always returns the top `K` results, even if they aren\'t close.',
    link: VECTOR,
  },
];
