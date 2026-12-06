import type { QuestionDraft } from '../types';

export const COSMOS: QuestionDraft[] = [
  // ---------------------------------------------------------------------------
  // cosmos-sdk-query
  // ---------------------------------------------------------------------------
  {
    id: 'cosmos-pk', skill: 'cosmos-sdk-query', topic: 'Partitioning',
    q: 'You are designing a chat application that stores messages in Azure Cosmos DB for NoSQL. Most queries return the conversation history of a single user, and there are millions of users. Which partition key should you choose?',
    options: ['`/country`', '`/messageType`', '`/userId`', '`/createdDate`'],
    answers: [2],
    explanation: 'A good partition key has high cardinality, spreads requests evenly and appears in most query filters, so `/userId` keeps each user\'s queries in a single logical partition. A date key concentrates all current writes on one hot partition.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/partitioning',
  },
  {
    id: 'cosmos-pointread', skill: 'cosmos-sdk-query', topic: 'Point reads',
    q: 'Your Python application knows both the `id` and the partition key value of a 1 KB item. You need to retrieve the item with the lowest RU charge. What should you do?',
    options: [
      'Run `SELECT * FROM c WHERE c.id = @id` with `enable_cross_partition_query=True`',
      'Run `SELECT * FROM c WHERE c.id = @id` and pass `partition_key=pk`',
      'Read the container change feed starting from the beginning',
      'Call `container.read_item(item=id, partition_key=pk)`',
    ],
    answers: [3],
    explanation: 'A point read of a 1 KB item costs 1 RU and is the most efficient read. A query that filters on the `id` and partition key is still a query, not a point read, and costs more.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/optimize-cost-reads-writes',
  },
  {
    id: 'cosmos-param-query', skill: 'cosmos-sdk-query', topic: 'Parameterized queries',
    q: 'A web API passes a user-supplied category to Azure Cosmos DB for NoSQL. You need to run the query safely with the Python SDK. Which call should you use?',
    options: [
      '`container.query_items(query=f"SELECT * FROM c WHERE c.category = \'{cat}\'", enable_cross_partition_query=True)`',
      '`container.query_items(query="SELECT * FROM c WHERE c.category = @cat", parameters=[{"name": "@cat", "value": cat}])`',
      '`container.query_items(query="SELECT * FROM c WHERE c.category = :cat", parameters={"cat": cat}, partition_key=cat)`',
      '`container.query_items(query="SELECT * FROM c WHERE c.category = ?", parameters=[cat], enable_cross_partition_query=True)`',
    ],
    answers: [1],
    explanation: 'Parameterized queries use `@name` placeholders and a `parameters` list of dictionaries with `name` and `value` keys. Formatting user input into the SQL string exposes the query to injection.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/quickstart-python',
  },
  {
    id: 'cosmos-429', skill: 'cosmos-sdk-query', topic: 'Throttling',
    q: 'During traffic peaks, Azure Monitor shows that some requests to your Azure Cosmos DB container return HTTP status code 429. What does this status code indicate?',
    options: [
      'The operations consumed more request units in a second than the provisioned throughput',
      'The partition key value sent with the request does not match the value stored in the item',
      'The item exceeds the maximum item size, so the write is rejected and retried',
      'The client is connected to a region that is not listed in its preferred locations',
    ],
    answers: [0],
    explanation: '429 means "request rate too large": the RUs consumed in a given second exceeded the provisioned RU/s. The SDKs retry 429s automatically, and a 1–5% rate with acceptable latency is considered healthy.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/troubleshoot-request-rate-too-large',
  },
  {
    id: 'cosmos-sdk-rbac-control-plane', skill: 'cosmos-sdk-query', topic: 'Microsoft Entra authentication',
    q: 'Key-based authentication is disabled on your Azure Cosmos DB account. The app\'s managed identity has the Cosmos DB Built-in Data Contributor role. Reading and writing items succeeds, but the following startup code fails with a 403 Forbidden error. What should you do?',
    code: `from azure.identity import DefaultAzureCredential
from azure.cosmos import CosmosClient, PartitionKey

client = CosmosClient(url=ENDPOINT, credential=DefaultAzureCredential())
database = client.get_database_client("cosmicworks")
container = database.create_container_if_not_exists(
    id="orders",
    partition_key=PartitionKey(path="/customerId"),
)`,
    options: [
      'Switch to `CosmosClient.from_connection_string()` and read the primary key from Azure Key Vault',
      'Assign the Cosmos DB Built-in Data Reader role to the identity in addition to Data Contributor',
      'Pass `consistency_level="Session"` to the `CosmosClient` constructor so metadata reads succeed',
      'Create the container in advance with Bicep, and call `get_container_client()` in the app',
    ],
    answers: [3],
    explanation: 'Creating databases and containers is a control plane operation, and the data plane roles only grant item, query and change feed access. Provision the container with a control plane tool and only get a client to it at runtime; connection strings fail because key-based auth is disabled.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-connect-role-based-access-control',
  },
  {
    id: 'cosmos-sdk-rbac-steps', skill: 'cosmos-sdk-query', topic: 'Microsoft Entra authentication',
    q: 'A Python app hosted in Azure Container Apps must read and write items in Azure Cosmos DB for NoSQL by using its system-assigned managed identity, without any secrets. Which two actions should you perform? (Choose two.)',
    options: [
      'Assign the Azure RBAC Cosmos DB Operator role to the identity on the account',
      'Create a data plane role assignment with `az cosmosdb sql role assignment create` for the Cosmos DB Built-in Data Contributor role',
      'Store the account primary key in an environment variable',
      'Create the client with `CosmosClient(url=ENDPOINT, credential=DefaultAzureCredential())`',
    ],
    answers: [1, 3],
    explanation: 'Data access through Microsoft Entra ID requires a Cosmos DB native data plane role assignment, and the SDK authenticates with a `TokenCredential` such as `DefaultAzureCredential`. Cosmos DB Operator is a control plane role that cannot access data.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-connect-role-based-access-control',
  },
  {
    id: 'cosmos-sdk-singleton', skill: 'cosmos-sdk-query', topic: 'Python SDK best practices',
    q: 'A Python worker creates a new `CosmosClient` inside the function that handles each message. Under load you see high latency and many new connections. What should you do?',
    options: [
      'Switch the client to `connection_mode="Direct"` to bypass the gateway',
      'Increase the provisioned RU/s on the container to absorb the extra load',
      'Create one `CosmosClient` at startup and reuse it for all messages',
      'Call `client.close()` at the end of each handler to release connections',
    ],
    answers: [2],
    explanation: 'Microsoft recommends a single `CosmosClient` per application, reused for its lifetime, so connections and metadata caches are shared. Closing the client after each message still pays the startup cost every time.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/best-practice-python',
  },
  {
    id: 'cosmos-sdk-async', skill: 'cosmos-sdk-query', topic: 'Python SDK best practices',
    q: 'You are building a FastAPI service that queries Azure Cosmos DB for NoSQL. Requests stall because database calls block the event loop. What should you use?',
    options: [
      'The `azure.cosmos.aio.CosmosClient` with `async with`, after installing `aiohttp`',
      'The sync `azure.cosmos.CosmosClient` wrapped in `asyncio.run()` for each call',
      'The sync client with `max_item_count=1` to shorten each request',
      'A new sync `CosmosClient` per request to avoid shared state',
    ],
    answers: [0],
    explanation: 'Async web frameworks should use `azure.cosmos.aio.CosmosClient`, which requires `aiohttp` and should be closed with `async with` or `await client.close()`. The sync client makes blocking I/O calls that degrade the event loop.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/best-practice-python',
  },
  {
    id: 'cosmos-sdk-single-partition', skill: 'cosmos-sdk-query', topic: 'Query scope',
    q: 'The `products` container is partitioned on `/category`. The following query is expensive because it fans out to every physical partition. How should you change the call so that it targets only one logical partition?',
    code: `results = container.query_items(
    query="SELECT * FROM p WHERE p.category = @category AND p.price < @max",
    parameters=[
        {"name": "@category", "value": "gear-surf-surfboards"},
        {"name": "@max", "value": 500},
    ],
    enable_cross_partition_query=True,
)`,
    options: [
      'Add `max_item_count=1` so that each page reads from only one partition',
      'Add `feed_range=container.read_feed_ranges()[0]` to the call',
      'Replace the cross-partition flag with `partition_key="gear-surf-surfboards"`',
      'Add `enable_scan_in_query=True` so the filter runs without the index',
    ],
    answers: [2],
    explanation: 'Passing the partition key value scopes the query to a single logical partition. `max_item_count` only changes the page size, and a feed range maps to a physical partition, which would return only part of the matching items rather than one logical partition.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python',
  },
  {
    id: 'cosmos-sdk-patch', skill: 'cosmos-sdk-query', topic: 'Partial document update',
    q: 'You need to change the `price` of a large product document without sending the full document and without a read-modify-write round trip. Which code completes the operation?',
    code: `operations = [
    {"op": "replace", "path": "/price", "value": 355.45}
]
response = container.________(
    item="e4e4e4e4-ffff-aaaa-bbbb-c5c5c5c5c5c5",
    partition_key="road-bikes",
    patch_operations=operations,
)`,
    options: ['`replace_item`', '`upsert_item`', '`execute_item_batch`', '`patch_item`'],
    answers: [3],
    explanation: '`patch_item` applies partial document update operations such as `add`, `replace`, `remove` and `incr` on the server. `replace_item` and `upsert_item` require the whole document body.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/partial-document-update-getting-started',
  },
  {
    id: 'cosmos-sdk-batch', skill: 'cosmos-sdk-query', topic: 'Transactional batch',
    q: 'An order item and its related payment item share the same partition key value. You need to create both items so that either both writes succeed or neither does. What should you use?',
    options: [
      'Two `create_item` calls inside a Python `try`/`except` block that deletes the first item on failure',
      '`container.execute_item_batch()` with both create operations and the shared partition key',
      '`container.read_items()` to lock both items, followed by two `upsert_item()` calls',
      'Two `create_item` calls with Strong consistency configured on the account',
    ],
    answers: [1],
    explanation: '`execute_item_batch` runs a transactional batch for a single partition key value, so all operations commit or roll back together. Separate `create_item` calls are independent and can leave a partial result.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python',
  },
  {
    id: 'cosmos-sdk-read-many', skill: 'cosmos-sdk-query', topic: 'Point reads',
    q: 'A shopping cart page needs 40 products whose `id` and partition key values are already known. You need to fetch them efficiently in one SDK call. Which method should you use?',
    options: [
      '`container.query_items()` with an `IN` filter across partitions',
      '`container.read_all_items()` and filter the results in Python',
      '`container.read_items(items=[(id, pk), ...])`',
      '`container.query_items_change_feed()`',
    ],
    answers: [2],
    explanation: '`read_items` performs a batched point read from a list of `(id, partition key)` tuples and is more efficient than issuing individual point reads. Reading all items and filtering client-side wastes RUs.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-cosmos/azure.cosmos.containerproxy?view=azure-python',
  },
  {
    id: 'cosmos-sdk-etag', skill: 'cosmos-sdk-query', topic: 'Optimistic concurrency',
    q: 'Two workers can update the same inventory item at the same time. The following code must fail instead of overwriting a newer version. What happens when another worker updated the item after it was read?',
    code: `from azure.core import MatchConditions

item = container.read_item(item=item_id, partition_key=pk)
item["quantity"] -= 1
container.replace_item(
    item=item["id"],
    body=item,
    etag=item["_etag"],
    match_condition=MatchConditions.IfNotModified,
)`,
    options: [
      'The replace succeeds and the newer version is overwritten',
      'The SDK merges both changes automatically',
      'The replace waits until the other worker\'s session ends',
      'The service rejects the replace with HTTP 412 Precondition Failed',
    ],
    answers: [3],
    explanation: 'The `_etag` is sent as an `if-match` condition; if the item changed since it was read, the server returns 412 and the app can re-read and retry. Without the condition, the last writer silently wins.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/database-transactions-optimistic-concurrency',
  },
  {
    id: 'cosmos-sdk-hpk', skill: 'cosmos-sdk-query', topic: 'Hierarchical partition keys',
    q: 'In a multitenant SaaS app, some large tenants will exceed the 20 GB logical partition limit. Queries usually filter by tenant, and sometimes by tenant and user. Which container definition should you use?',
    code: `container = database.create_container(
    id="sessions",
    partition_key=________,
)`,
    options: [
      '`PartitionKey(path="/tenantId")`',
      '`PartitionKey(path=["/tenantId", "/userId", "/sessionId"], kind="MultiHash")`',
      '`PartitionKey(path="/tenantId/userId/sessionId")`',
      '`PartitionKey(path=["/sessionId", "/userId", "/tenantId"], kind="Hash")`',
    ],
    answers: [1],
    explanation: 'Hierarchical partition keys (`kind="MultiHash"`, up to three levels) let a tenant prefix exceed 20 GB, and queries that filter by the leading key levels are routed only to the relevant partitions. A single `/tenantId` key is still capped at 20 GB per tenant.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/hierarchical-partition-keys',
  },

  // ---------------------------------------------------------------------------
  // cosmos-indexing-consistency
  // ---------------------------------------------------------------------------
  {
    id: 'cosmos-index-exclude', skill: 'cosmos-indexing-consistency', topic: 'Indexing policy',
    q: 'Write RU charges on a container are high. Each item contains a large nested `payload` object that is never used in filters or sorting. The container uses the default indexing policy. What should you do to reduce write cost?',
    options: [
      'Switch the account to Strong consistency to reduce replication work',
      'Add a composite index that contains `/payload` and `/id`',
      'Set `indexingMode` to `lazy` so indexing happens in the background',
      'Add `/payload/*` to `excludedPaths` in the indexing policy',
    ],
    answers: [3],
    explanation: 'The default policy indexes every property, and each indexed path adds to the write RU charge. Excluding paths you never query lowers write cost; lazy indexing is not available for new containers.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy',
  },
  {
    id: 'cosmos-composite', skill: 'cosmos-indexing-consistency', topic: 'Composite indexes',
    q: 'A query sorts with `ORDER BY c.lastName ASC, c.age DESC`. The container uses the default indexing policy, and the query is rejected. What should you add to the indexing policy?',
    options: [
      'A composite index on (`/lastName` ASC, `/age` DESC)',
      'A spatial index on `/lastName`',
      'Separate range indexes on `/lastName/?` and `/age/?`',
      'A unique key on (`/lastName`, `/age`)',
    ],
    answers: [0],
    explanation: 'An `ORDER BY` on two or more properties requires a composite index whose paths and sort orders match the query (or are all reversed). The range indexes in the default policy only serve single-property sorts.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy#composite-indexes',
  },
  {
    id: 'cosmos-composite-order', skill: 'cosmos-indexing-consistency', topic: 'Composite indexes',
    q: 'A container has the following composite index. Which `ORDER BY` clause can this index serve?',
    code: `"compositeIndexes": [
  [
    { "path": "/name", "order": "ascending" },
    { "path": "/age", "order": "ascending" }
  ]
]`,
    options: [
      '`ORDER BY c.name ASC, c.age DESC`',
      '`ORDER BY c.age ASC, c.name ASC`',
      '`ORDER BY c.name DESC, c.age DESC`',
      '`ORDER BY c.name DESC, c.age ASC`',
    ],
    answers: [2],
    explanation: 'A composite index supports an `ORDER BY` whose properties are in the same sequence with either the same sort orders or all orders reversed. Mixing directions or changing the property sequence needs a different composite index.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy#composite-indexes',
  },
  {
    id: 'cosmos-composite-filter', skill: 'cosmos-indexing-consistency', topic: 'Composite indexes',
    q: 'A frequent query is `SELECT * FROM c WHERE c.city = @city AND c.age > @minAge`. You want to lower its RU charge with a composite index. Which composite index should you add?',
    options: [
      '(`/age` ASC, `/city` ASC)',
      '(`/age` DESC, `/city` DESC)',
      'A spatial index on `/city`',
      '(`/city` ASC, `/age` ASC)',
    ],
    answers: [3],
    explanation: 'For filters, put properties with equality filters first and the single range filter last in the composite index. With `/age` first, the range filter would come before the equality filter and the index could not be used efficiently.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy#composite-indexes',
  },
  {
    id: 'cosmos-index-none', skill: 'cosmos-indexing-consistency', topic: 'Indexing policy',
    q: 'A container is used only as a key-value store: the app always reads items by `id` and partition key and never runs queries. You need to minimize write RU cost and storage. Which indexing setting should you use?',
    options: [
      'Set `indexingMode` to `none`',
      'Keep `consistent` mode and add `/*` to `includedPaths`',
      'Add a composite index on (`/id`, `/_ts`)',
      'Set `indexingMode` to `lazy`',
    ],
    answers: [0],
    explanation: 'Indexing mode `none` disables indexing, which suits a pure key-value workload accessed only through point reads. `lazy` mode cannot be selected for new containers.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy',
  },
  {
    id: 'cosmos-index-metrics', skill: 'cosmos-indexing-consistency', topic: 'Index metrics',
    q: 'You are troubleshooting a slow query with the following code. What does setting `populate_index_metrics=True` provide?',
    code: `results = container.query_items(
    query="SELECT TOP 10 c.id FROM c WHERE c.Item = 'value1234' AND c.Price > 2",
    enable_cross_partition_query=True,
    populate_index_metrics=True,
)
items = [item for item in results]
headers = container.client_connection.last_response_headers
print(headers["x-ms-cosmos-index-utilization"])`,
    options: [
      'It rebuilds the indexes that the query uses before it executes the query',
      'It adds the recommended composite indexes to the indexing policy automatically',
      'It reports the indexes the query used and potential indexes that could help it',
      'It forces the query to run with Strong consistency so that metrics are accurate',
    ],
    answers: [2],
    explanation: 'Index metrics show which single and composite indexes the query used and which potential indexes it might use if added. You must add recommended indexes yourself, and Microsoft recommends enabling the metrics only while troubleshooting because of the overhead.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-metrics',
  },
  {
    id: 'cosmos-index-system-function', skill: 'cosmos-indexing-consistency', topic: 'Query tuning',
    q: 'Query metrics for the following query show an index utilization of 0% and tens of thousands of retrieved documents for only 7 results. Which change best reduces the RU charge?',
    code: `SELECT VALUE c.description
FROM c
WHERE UPPER(c.description) = "BABYFOOD, DESSERT, FRUIT DESSERT"`,
    options: [
      'Add a composite index on (`/description` ASC, `/id` ASC) so `UPPER` can use it',
      'Increase `max_item_count` to 1000 so fewer pages are needed for the scan',
      'Switch the client to Eventual consistency to halve the read RU charge',
      'Store `description` in uppercase on write and filter without `UPPER`',
    ],
    answers: [3],
    explanation: 'The `UPPER` function in the filter is not served from the index, so the query scans the container. Storing the normalized value or using a computed property lets the equality filter use the index.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/query-metrics-performance-python',
  },
  {
    id: 'cosmos-index-transform', skill: 'cosmos-indexing-consistency', topic: 'Indexing policy',
    q: 'You update the indexing policy of a large production container to add several new included paths. What happens while the index transformation runs?',
    options: [
      'It runs online and uses spare RUs at a lower priority than CRUD operations',
      'The container goes offline until the new index has been fully built',
      'Writes are rejected with HTTP 409 Conflict until the transformation completes',
      'Queries fail until the transformation ends, but writes continue normally',
    ],
    answers: [0],
    explanation: 'Index transformations run online and use the container\'s spare RUs at lower priority than CRUD operations. Microsoft recommends batching several policy changes into one update to avoid repeated transformations.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/index-policy',
  },
  {
    id: 'cosmos-session', skill: 'cosmos-indexing-consistency', topic: 'Consistency levels',
    q: 'In a social app, users must always see their own posts and edits immediately. Seeing other users\' changes a little later is acceptable, and you want low latency and RU cost. Which consistency level should you use?',
    options: ['Eventual', 'Consistent prefix', 'Session', 'Strong'],
    answers: [2],
    explanation: 'Session consistency guarantees read-your-own-writes within a session at single-replica read cost, and it is the default level for new accounts. Strong would double read RUs without adding value for this requirement.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels',
  },
  {
    id: 'cosmos-strong-ru', skill: 'cosmos-indexing-consistency', topic: 'Consistency levels',
    q: 'You are considering changing an account from Session to Bounded staleness consistency. How does this affect the RU charge of read operations?',
    options: [
      'Read RU charges stay the same',
      'Read RU charges roughly double',
      'Read RU charges roughly halve',
      'Only write RU charges change',
    ],
    answers: [1],
    explanation: 'Strong and Bounded staleness reads use a local minority quorum of two replicas, so reads cost about twice as many RUs. Write RU charges are the same at every consistency level.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels#consistency-levels-and-throughput',
  },
  {
    id: 'cosmos-consistency-override', skill: 'cosmos-indexing-consistency', topic: 'Consistency levels',
    q: 'The account default consistency level is Session. One microservice needs linearizable (Strong) reads, while the other services should keep Session. The account has a single write region. What should you do?',
    code: `client = CosmosClient(
    url=ENDPOINT,
    credential=DefaultAzureCredential(),
    consistency_level="Strong",
)`,
    options: [
      'Deploy the code as shown, because the client overrides the account default to Strong',
      'Pass `consistency_level="Strong"` to each `read_item` call in that microservice instead',
      'Set the account default to Strong, and relax the other clients to `"Session"`',
      'Enable multiple write regions so that each region can use its own consistency level',
    ],
    answers: [2],
    explanation: 'A client or request can only relax consistency below the account default, never strengthen it. Set the account default to the strongest level you need and relax it in the other clients; Strong is not available with multiple write regions.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency',
  },
  {
    id: 'cosmos-strong-facts', skill: 'cosmos-indexing-consistency', topic: 'Consistency levels',
    q: 'You are evaluating Strong consistency for an Azure Cosmos DB for NoSQL account. Which two statements are true? (Choose two.)',
    options: [
      'Strong consistency cannot be used on an account with multiple write regions',
      'Write operations cost twice as many RUs as with Session consistency',
      'Strong consistency is the default level for new accounts',
      'Read operations cost roughly twice as many RUs as with Session consistency',
    ],
    answers: [0, 3],
    explanation: 'Strong consistency is not supported with multiple write regions, and its reads use two replicas, which doubles the read RU charge. Write RU cost is the same at every level, and Session is the default.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/consistency-levels',
  },
  {
    id: 'cosmos-consistency-cli', skill: 'cosmos-indexing-consistency', topic: 'Consistency levels',
    q: 'You must change the default consistency level of the `contoso-nosql` account to Bounded staleness by using the Azure CLI. Which command should you run?',
    options: [
      '`az cosmosdb sql container update --name contoso-nosql --consistency BoundedStaleness`',
      '`az cosmosdb update --name contoso-nosql --resource-group rg-ai --default-consistency-level BoundedStaleness`',
      '`az cosmosdb sql database update --account-name contoso-nosql --consistency-level BoundedStaleness`',
      '`az resource update --name contoso-nosql --set properties.consistency=BoundedStaleness`',
    ],
    answers: [1],
    explanation: 'The default consistency level is an account-level setting changed with `az cosmosdb update --default-consistency-level`. Consistency cannot be set per database or container; after the change, recreate SDK client instances so they pick it up.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-manage-consistency',
  },

  // ---------------------------------------------------------------------------
  // cosmos-vector
  // ---------------------------------------------------------------------------
  {
    id: 'cosmos-vector-policy', skill: 'cosmos-vector', topic: 'Vector policies',
    q: 'You are creating a container in Azure Cosmos DB for NoSQL to store document chunks and their embeddings for a RAG application. Which two configurations should you define on the container to run efficient vector similarity search? (Choose two.)',
    options: [
      'A unique key on the embedding path',
      'A container vector embedding policy with path, data type, dimensions and distance function',
      'Strong consistency on the account',
      'A vector index in the `vectorIndexes` section of the indexing policy',
    ],
    answers: [1, 3],
    explanation: 'The vector embedding policy tells the query engine how to interpret the vectors, and a vector index (`flat`, `quantizedFlat` or `diskANN`) makes similarity searches fast and cheap. Consistency level and unique keys play no role in vector search.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vectordistance', skill: 'cosmos-vector', topic: 'VectorDistance queries',
    q: 'The container stores embeddings in `c.embedding`. You need the five documents that are most similar to the query embedding `@q`. Which query should you use?',
    options: [
      '`SELECT TOP 5 c.title FROM c WHERE c.embedding = @q`',
      '`SELECT TOP 5 c.title FROM c ORDER BY c.embedding DESC`',
      '`SELECT TOP 5 c.title FROM c ORDER BY VectorDistance(c.embedding, @q)`',
      '`SELECT TOP 5 c.title FROM c WHERE ARRAY_CONTAINS(c.embedding, @q)`',
    ],
    answers: [2],
    explanation: '`VectorDistance` computes the similarity score between two vectors, and ordering by it returns the nearest neighbours. Equality or array functions only compare exact values.',
    link: 'https://learn.microsoft.com/en-us/cosmos-db/query/vectordistance',
  },
  {
    id: 'cosmos-flat-dims', skill: 'cosmos-vector', topic: 'Vector index types',
    q: 'Your embedding model produces vectors with 1,536 dimensions. Which vector index type can you NOT use for this path?',
    options: ['`quantizedFlat`', '`diskANN`', '`flat`'],
    answers: [2],
    explanation: 'The `flat` index supports at most 505 dimensions. `quantizedFlat` and `diskANN` support up to 4,096 dimensions.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vector-exclude', skill: 'cosmos-vector', topic: 'Vector policies',
    q: 'You add a vector index on `/contentVector`. What should you do with this path in the regular part of the indexing policy?',
    options: [
      'Add `/contentVector/*` to `excludedPaths`',
      'Add `/contentVector/?` to `includedPaths` with a range index',
      'Add `/contentVector` to a composite index',
      'Use `/contentVector` as the partition key',
    ],
    answers: [0],
    explanation: 'Excluding the vector path from range indexing avoids higher RU charges and latency on inserts. The vector index, not a range index, serves `VectorDistance` queries.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-python-vector-index-query',
  },
  {
    id: 'cosmos-vector-diskann', skill: 'cosmos-vector', topic: 'Vector index types',
    q: 'A product-search container will hold about 20 million 1,536-dimension embeddings. Searches must have low latency and low RU cost, and approximate results are acceptable. Which vector index type should you choose?',
    options: ['`flat`', '`quantizedFlat`', 'No vector index (full scan)', '`diskANN`'],
    answers: [3],
    explanation: '`diskANN` is an approximate nearest-neighbour index designed for large numbers of vectors (more than about 50,000) with low latency and cost. `quantizedFlat` still performs a brute-force search over compressed vectors, which becomes expensive at this scale.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vector-quantizedflat', skill: 'cosmos-vector', topic: 'Vector index types',
    q: 'A multitenant app runs vector searches that are always filtered to a single tenant, so each search considers at most about 20,000 vectors of 3,072 dimensions. Which vector index type is recommended?',
    options: ['`flat`', '`quantizedFlat`', '`diskANN` with `indexingSearchListSize` set to 10', 'A range index on the vector path'],
    answers: [1],
    explanation: '`quantizedFlat` is recommended when the number of vectors in scope (for example, after filters) is about 50,000 or fewer, and it supports up to 4,096 dimensions. `flat` is limited to 505 dimensions.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vector-immutable', skill: 'cosmos-vector', topic: 'Vector policies',
    q: 'You switch your embedding model from 1,536 to 3,072 dimensions. The existing container has a vector embedding policy and a `diskANN` index for `/embedding`. What should you do?',
    options: [
      'Update the `dimensions` value in the existing container vector policy and let the index rebuild',
      'Add a second vector embedding policy entry for `/embedding` with 3,072 dimensions',
      'Create a new container with the new policy and index, then migrate re-embedded data',
      'Change the vector index type to `flat`, which does not depend on the dimension count',
    ],
    answers: [2],
    explanation: 'Vector policies and vector indexes cannot be modified after creation, so you create a new container and load re-embedded data into it. Each path can only have one vector policy, and `flat` is limited to 505 dimensions.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search',
  },
  {
    id: 'cosmos-vector-python-create', skill: 'cosmos-vector', topic: 'Vector policies',
    q: 'The following code creates a container for vector search, but `VectorDistance` queries cannot use the vector index. What is missing?',
    code: `indexing_policy = {
    "includedPaths": [{"path": "/*"}],
    "excludedPaths": [{"path": "/contentVector/*"}],
    "vectorIndexes": [
        {"path": "/contentVector", "type": "quantizedFlat"}
    ],
}

container = db.create_container_if_not_exists(
    id="books",
    partition_key=PartitionKey(path="/id"),
    indexing_policy=indexing_policy,
)`,
    options: [
      'A `vector_embedding_policy` argument that defines `/contentVector`',
      'A composite index on (`/contentVector` ASC, `/id` ASC) in the indexing policy',
      'Setting `indexingMode` to `none` so that only the vector index is maintained',
      'Including `/contentVector/?` in `includedPaths` instead of excluding it',
    ],
    answers: [0],
    explanation: 'A vector index needs a matching container vector embedding policy, passed in Python as `vector_embedding_policy` when the container is created. Because these policies cannot be added later, you must recreate the container.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-python-vector-index-query',
  },
  {
    id: 'cosmos-vector-euclidean', skill: 'cosmos-vector', topic: 'Distance functions',
    q: 'The container vector policy for `/imageVector` uses the following settings. A query returns `SimilarityScore` values for four items. Which score indicates the item that is most similar to the query vector?',
    code: `{
  "path": "/imageVector",
  "dataType": "float32",
  "distanceFunction": "euclidean",
  "dimensions": 512
}`,
    options: ['`12.7`', '`0.08`', '`-0.95`', '`0.92`'],
    answers: [1],
    explanation: 'Euclidean distance is never negative, and 0 means identical vectors, so the smallest value is the most similar. With `cosine`, by contrast, values range from -1 to +1 and higher values are more similar.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vector-brute-force', skill: 'cosmos-vector', topic: 'VectorDistance queries',
    q: 'You want to measure the recall of your `diskANN` index by comparing its results with exact results. What does the third argument in the following query do?',
    code: `SELECT TOP 10 c.id
FROM c
ORDER BY VectorDistance(c.embedding, @q, true)`,
    options: [
      'It returns each score normalized to a value between 0 and 1',
      'It forces an exact brute-force search instead of using the index',
      'It overrides the distance function in the policy with dot product',
      'It includes the stored embedding values in each result item',
    ],
    answers: [1],
    explanation: 'The optional Boolean argument of `VectorDistance` set to `true` forces a brute-force search; the default `false` uses the vector index defined on the path. Exact results are useful as a baseline for measuring recall but cost more RUs.',
    link: 'https://learn.microsoft.com/en-us/cosmos-db/query/vectordistance',
  },
  {
    id: 'cosmos-vector-top', skill: 'cosmos-vector', topic: 'VectorDistance queries',
    q: 'A vector search query consumes a very high number of RUs and returns every item in the container sorted by similarity. Which change follows the recommended practice?',
    code: `SELECT c.title, VectorDistance(c.contentVector, @q) AS score
FROM c
ORDER BY VectorDistance(c.contentVector, @q)`,
    options: [
      'Add `/contentVector/?` to `includedPaths` so the sort uses a range index',
      'Change the distance function in the query to `euclidean` to reduce cost',
      'Send the query vector as `float16` values to halve the comparison cost',
      'Add `TOP N` to the `SELECT` clause to limit the number of results',
    ],
    answers: [3],
    explanation: 'Microsoft recommends always using `TOP N` in vector search queries; without it the engine tries to return all results, which increases RU charges and latency. Range-indexing the vector path would only make writes more expensive.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/vector-search',
  },
  {
    id: 'cosmos-vector-hybrid-query', skill: 'cosmos-vector', topic: 'Hybrid search',
    q: 'You need search results that combine semantic similarity on `c.vector` with BM25 keyword relevance on `c.text`. Which query should you use?',
    options: [
      '`SELECT TOP 10 * FROM c WHERE CONTAINS(c.text, "solar") ORDER BY VectorDistance(c.vector, @q)`',
      '`SELECT TOP 10 * FROM c ORDER BY RANK RRF(VectorDistance(c.vector, @q), FullTextScore(c.text, "solar", "panel"))`',
      '`SELECT TOP 10 * FROM c ORDER BY VectorDistance(c.vector, @q) + FullTextScore(c.text, "solar")`',
      '`SELECT TOP 10 * FROM c ORDER BY RANK FullTextScore(c.text, "solar"), VectorDistance(c.vector, @q)`',
    ],
    answers: [1],
    explanation: 'Hybrid search uses `ORDER BY RANK RRF(...)` to merge the rankings from `VectorDistance` and `FullTextScore` with Reciprocal Rank Fusion. Filtering with `CONTAINS` and sorting by vector distance does not combine the two relevance scores.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search',
  },
  {
    id: 'cosmos-vector-hybrid-setup', skill: 'cosmos-vector', topic: 'Hybrid search',
    q: 'A container already has a vector embedding policy and a `diskANN` vector index. You want to run hybrid search queries that use `FullTextScore` on `/text`. Which two additional configurations do you need? (Choose two.)',
    options: [
      'A full-text policy that defines `/text` and its language',
      'A composite index on (`/text`, `/vector`)',
      'An entry for `/text` in the `fullTextIndexes` section of the indexing policy',
      'Strong consistency on the account',
    ],
    answers: [0, 2],
    explanation: 'Hybrid search needs a vector policy and vector index plus a full-text policy and a full-text index. Composite indexes and consistency levels are not part of the setup.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search',
  },
  {
    id: 'cosmos-vector-hybrid-weights', skill: 'cosmos-vector', topic: 'Hybrid search',
    q: 'In a hybrid search query, you want the vector similarity ranking to count twice as much as the full-text ranking. How should you modify the `RRF` call?',
    options: [
      'Multiply the `VectorDistance` result by 2 inside `RRF`',
      'Repeat the `VectorDistance` expression twice in the `RRF` arguments',
      'Add `ORDER BY RANK` twice',
      'Pass the weights array `[2, 1]` as the last argument of `RRF`',
    ],
    answers: [3],
    explanation: '`RRF` accepts an optional array of weights as its last argument, one per component score, so `[2, 1]` makes the vector ranking twice as important as the BM25 ranking.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/gen-ai/hybrid-search',
  },

  // ---------------------------------------------------------------------------
  // cosmos-change-feed
  // ---------------------------------------------------------------------------
  {
    id: 'cosmos-cf-deletes', skill: 'cosmos-change-feed', topic: 'Change feed modes',
    q: 'A consumer reads the change feed in latest version mode to keep a search index in sync. Deleted items are never removed from the search index. Without changing the change feed mode, what should you do?',
    options: [
      'Switch the account to Strong consistency so that deletes are recorded in the feed',
      'Periodically query the container and compare the results with the index IDs',
      'Increase the poll interval so that delete markers have time to appear',
      'Soft-delete items with an `isDeleted` update and let a TTL remove them later',
    ],
    answers: [3],
    explanation: 'Latest version mode records inserts and updates but not deletes, so a soft-delete flag is an update the consumer can see, followed by TTL expiry. All versions and deletes mode is the alternative that captures deletes directly.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes',
  },
  {
    id: 'cosmos-cfp-lease', skill: 'cosmos-change-feed', topic: 'Change feed processor',
    q: 'Besides the monitored container, what does the change feed processor use to store its state and to distribute work across compute instances?',
    options: ['An Azure Service Bus queue', 'An Azure Storage table', 'A lease container in Azure Cosmos DB', 'An Azure Cache for Redis instance'],
    answers: [2],
    explanation: 'The lease container stores a checkpoint per lease and coordinates which compute instance owns which leases. No external store is used.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor',
  },
  {
    id: 'cosmos-cf-python-options', skill: 'cosmos-change-feed', topic: 'Change feed options',
    q: 'Your team writes all services in Python. You need to react to new and updated items in a container with automatic checkpointing and scaling, without managing lease logic yourself. What should you use?',
    options: [
      'The change feed processor builder in the `azure-cosmos` Python SDK',
      'An Azure Functions app with the Azure Cosmos DB trigger',
      'A timer-triggered function that queries items by `_ts`',
      'Azure Event Grid events for item changes',
    ],
    answers: [1],
    explanation: 'The change feed processor library is only available in the .NET and Java SDKs. Python apps use the Azure Functions Cosmos DB trigger, which uses the change feed processor internally, or the pull model with their own checkpointing.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor',
  },
  {
    id: 'cosmos-cf-func-identity', skill: 'cosmos-change-feed', topic: 'Azure Functions trigger',
    q: 'The following function uses an identity-based connection (`COSMOS_CONNECTION__accountEndpoint`) with a managed identity that has a Cosmos DB data plane role. The function fails to start. What should you do?',
    code: `@app.cosmos_db_trigger(
    arg_name="documents",
    database_name="retail",
    container_name="orders",
    connection="COSMOS_CONNECTION",
    lease_container_name="leases",
    create_lease_container_if_not_exists="true",
)
def orders_changed(documents: func.DocumentList):
    for doc in documents:
        logging.info("Order changed: %s", doc["id"])`,
    options: [
      'Pre-create the `leases` container and remove `create_lease_container_if_not_exists`',
      'Switch the trigger connection to the account primary key connection string',
      'Change `lease_container_name` to `orders` so the trigger reuses the monitored container',
      'Assign the Azure RBAC Reader role to the managed identity on the account',
    ],
    answers: [0],
    explanation: 'Creating a container is a control plane operation, so with Microsoft Entra identities, setting `create_lease_container_if_not_exists` to true prevents the function from starting. Create the lease container ahead of time; the monitored container must not be used as the lease container.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger?pivots=programming-language-python',
  },
  {
    id: 'cosmos-cf-pull-start', skill: 'cosmos-change-feed', topic: 'Change feed pull model',
    q: 'You run the following one-time migration script on a container that already holds 50,000 items, but the loop prints nothing. What should you change?',
    code: `response = container.query_items_change_feed()
for item in response:
    print(item["id"])`,
    options: [
      'Add `mode="AllVersionsAndDeletes"`',
      'Add `max_item_count=1000`',
      'Add `enable_cross_partition_query=True`',
      'Add `start_time="Beginning"`',
    ],
    answers: [3],
    explanation: 'The pull model starts from "Now" by default, so it only returns changes made after the call. Passing `start_time="Beginning"` reads the latest version of every existing item.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model',
  },
  {
    id: 'cosmos-cf-pull-continuation', skill: 'cosmos-change-feed', topic: 'Change feed pull model',
    q: 'A Python job reads the change feed with the pull model and must resume where it left off after a restart. Which line should replace the comment?',
    code: `response = container.query_items_change_feed(start_time="Beginning")
for item in response:
    process(item)

# save the position to resume from
save_checkpoint(________)

# after restart:
response = container.query_items_change_feed(continuation=load_checkpoint())`,
    options: [
      '`container.read_feed_ranges()[0]`',
      '`max(item["_ts"] for item in response)`',
      '`container.client_connection.last_response_headers["etag"]`',
      '`container.client_connection.last_response_headers["x-ms-session-token"]`',
    ],
    answers: [2],
    explanation: 'In the Python pull model, the continuation token is read from the `etag` response header and passed back with `continuation=`. Feed ranges split the work for parallelism but do not record progress.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-pull-model',
  },
  {
    id: 'cosmos-cf-order', skill: 'cosmos-change-feed', topic: 'Change feed concepts',
    q: 'A container is partitioned by `/deviceId`. A change feed consumer processes telemetry updates. Which ordering guarantee does the change feed provide?',
    options: [
      'Changes are ordered within each partition key value, not across values',
      'All changes in the container are delivered in global commit order',
      'Changes are ordered by `id` within each physical partition',
      'No ordering is guaranteed, even within a single partition key value',
    ],
    answers: [0],
    explanation: 'The change feed is sorted by modification order within each logical partition key value. There is no guaranteed order across different partition key values.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed',
  },
  {
    id: 'cosmos-cf-at-least-once', skill: 'cosmos-change-feed', topic: 'Change feed processor',
    q: 'A change feed delegate sends each change to an external API. Sometimes the API call throws an unhandled exception. What happens, and how should you design the delegate?',
    options: [
      'The batch is skipped and the lease advances, so the API itself must retry failed calls',
      'The same batch is redelivered, so make processing idempotent and dead-letter failures',
      'The processor stops permanently and must be restarted manually after the API recovers',
      'The failed changes are copied to the lease container so another instance can retry them',
    ],
    answers: [1],
    explanation: 'The processor checkpoints a lease only after the delegate completes successfully, so an unhandled exception causes the same batch to be retried (at-least-once delivery). Make processing idempotent and catch errors per item, sending persistent failures to a dead-letter store.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor',
  },
  {
    id: 'cosmos-cf-scale', skill: 'cosmos-change-feed', topic: 'Change feed processor',
    q: 'You deploy several instances of a .NET change feed processor to share the work of one monitored container. Which two settings must be configured correctly? (Choose two.)',
    options: [
      'A separate lease container for each instance',
      'The same processor name and lease container on every instance',
      'A unique instance name on each instance',
      'More instances than there are leases to guarantee throughput',
    ],
    answers: [1, 2],
    explanation: 'Instances that share the processor name and lease container split the leases among themselves, and each needs a unique instance name. Instances beyond the number of leases sit idle, and separate lease containers would make each instance process every change.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-processor',
  },
  {
    id: 'cosmos-cf-start-from-beginning', skill: 'cosmos-change-feed', topic: 'Azure Functions trigger',
    q: 'A Cosmos DB-triggered function has been running for a month. You set `StartFromBeginning` to true and redeploy, but old items are not reprocessed. Why?',
    options: [
      '`StartFromBeginning` only works when the trigger uses all versions and deletes mode',
      'The change feed only retains the last 24 hours of changes in latest version mode',
      'Reprocessing also requires Strong consistency on the account during the first run',
      'It only applies when no leases exist; existing leases keep their checkpoints',
    ],
    answers: [3],
    explanation: 'The start position is only used the first time the processor initializes; once leases exist, it resumes from their checkpoints. To reprocess, use a new lease container or a new lease prefix.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger?pivots=programming-language-python',
  },
  {
    id: 'cosmos-cf-lease-prefix', skill: 'cosmos-change-feed', topic: 'Azure Functions trigger',
    q: 'Two different Azure Functions must each receive every change from the same `orders` container. You want them to share a single lease container. What should you configure?',
    options: [
      'A different `LeaseContainerPrefix` value for each function',
      'The same `LeaseContainerPrefix` value for both functions',
      'A `MaxItemsPerInvocation` value of 1 for both functions',
      'Strong consistency on the account',
    ],
    answers: [0],
    explanation: 'A distinct lease prefix gives each function its own set of leases in the shared container, so both receive all changes. With the same prefix, the functions would compete for leases and split the changes between them.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-functions/functions-bindings-cosmosdb-v2-trigger?pivots=programming-language-python',
  },
  {
    id: 'cosmos-cf-all-versions', skill: 'cosmos-change-feed', topic: 'Change feed modes',
    q: 'An audit service must capture every intermediate change and every delete, including items removed by TTL expiration. What do you need?',
    options: [
      'Latest version mode with `start_time="Beginning"` on every read',
      'The analytical store enabled with a TTL of `-1` on the container',
      'All versions and deletes mode, with continuous backup enabled',
      'A dedicated lease container whose default TTL is set to 0',
    ],
    answers: [2],
    explanation: 'All versions and deletes mode records every change, including deletes and TTL expirations, and requires continuous backup; changes are kept only within the backup retention period. Latest version mode returns only the most recent version and no deletes.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes',
  },
  {
    id: 'cosmos-cf-latest-version-facts', skill: 'cosmos-change-feed', topic: 'Change feed modes',
    q: 'Which two statements about the latest version change feed mode are true? (Choose two.)',
    options: [
      'It requires continuous backup to be enabled on the account',
      'It can start reading from the beginning of the container',
      'It records delete operations',
      'If an item is updated several times between reads, only its latest version is returned',
    ],
    answers: [1, 3],
    explanation: 'Latest version mode is the default, can start from the beginning, a point in time or now, and returns only the latest version of each changed item. It does not record deletes, and only all versions and deletes mode needs continuous backup.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/change-feed-modes',
  },
  {
    id: 'cosmos-cf-estimator', skill: 'cosmos-change-feed', topic: 'Change feed processor',
    q: 'Operations wants to know whether a .NET change feed processor deployment is falling behind the rate of changes in the container so they can decide when to scale out. What should you use?',
    options: [
      'The Normalized RU Consumption metric of the monitored container',
      'The change feed estimator with the same processor name and lease container',
      'Index metrics captured with `PopulateIndexMetrics` on the monitored container',
      'A second change feed processor that uses its own new lease container',
    ],
    answers: [1],
    explanation: 'The change feed estimator measures how many changes are pending between the lease checkpoints and the latest change, and it must use the same processor name and lease container as the processor. A new processor with its own leases would just reprocess the feed.',
    link: 'https://learn.microsoft.com/en-us/azure/cosmos-db/how-to-use-change-feed-estimator',
  },
];
