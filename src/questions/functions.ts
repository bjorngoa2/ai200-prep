import type { QuestionDraft } from '../types';

const FN = 'https://learn.microsoft.com/en-us/azure/azure-functions';
const DT = 'https://learn.microsoft.com/en-us/azure/durable-task';

export const FUNCTIONS: QuestionDraft[] = [
  // ---------------------------------------------------------------------------
  // functions-triggers-bindings
  // ---------------------------------------------------------------------------
  {
    id: 'fn-one-trigger', skill: 'functions-triggers-bindings', topic: 'Triggers and bindings',
    q: 'You are designing a function that must run when a queue message arrives, read a blob, and write a Cosmos DB document. How many triggers can this function have?',
    options: ['Up to two', 'Unlimited', 'Exactly one', 'Zero; triggers are optional'],
    answers: [2],
    explanation: 'A function must have exactly one trigger. Bindings are optional, so the blob read and the Cosmos DB write are input and output bindings, not extra triggers.',
    link: `${FN}/functions-triggers-bindings`,
  },
  {
    id: 'fn-python-sb', skill: 'functions-triggers-bindings', topic: 'Service Bus trigger',
    q: 'In the Python v2 programming model, which decorator runs a function for each message on the Service Bus queue `orders`?',
    options: [
      '`@app.queue_trigger(arg_name="msg", queue_name="orders", connection="ServiceBusConnection")`',
      '`@app.service_bus_queue_trigger(arg_name="msg", queue_name="orders", connection="ServiceBusConnection")`',
      '`@app.route(route="orders", methods=["POST"])`',
      '`@app.event_grid_trigger(arg_name="orders")`',
    ],
    answers: [1],
    explanation: '`@app.service_bus_queue_trigger` is the Service Bus queue trigger, and `connection` names the app setting (or setting prefix) that holds the connection details. `@app.queue_trigger` is for Azure Storage queues, not Service Bus.',
    link: `${FN}/functions-bindings-service-bus-trigger?pivots=programming-language-python`,
  },
  {
    id: 'fn-flex-blob', skill: 'functions-triggers-bindings', topic: 'Blob trigger',
    q: 'You are moving a function app that processes uploaded images to the Flex Consumption plan. How must its Blob Storage trigger be configured?',
    options: [
      'As a polling blob trigger, which is the default',
      'As a timer trigger that lists new blobs every minute',
      'As a queue trigger on the storage account\'s internal log queue',
      'As an event-based blob trigger with `source="EventGrid"`',
    ],
    answers: [3],
    explanation: 'Flex Consumption supports only the Event Grid source for the Blob Storage trigger. The event-based trigger relies on an Event Grid subscription instead of container polling.',
    link: `${FN}/functions-event-grid-blob-trigger?pivots=programming-language-python`,
  },
  {
    id: 'fn-http-key', skill: 'functions-triggers-bindings', topic: 'HTTP trigger',
    q: 'An HTTP-triggered function uses `auth_level=func.AuthLevel.FUNCTION`. How does a caller supply the access key?',
    options: [
      'In the `Authorization: Bearer` header as a Microsoft Entra token',
      'In the `x-functions-key` header or the `code` query string parameter',
      'No key is needed; the `FUNCTION` level only checks the caller IP',
      'In a cookie named `fnkey` that the App Service front end issues',
    ],
    answers: [1],
    explanation: 'Function access keys are sent in the `x-functions-key` request header or the `code` query string parameter. Only `ANONYMOUS` requires no key.',
    link: `${FN}/function-keys-how-to`,
  },
  {
    id: 'fn-output-binding', skill: 'functions-triggers-bindings', topic: 'Output bindings',
    q: 'An HTTP-triggered function must add a job message to a Storage queue without writing any Storage SDK code. What should you use?',
    options: ['A queue trigger', 'A timer trigger', 'A queue output binding', 'A Durable Functions entity'],
    answers: [2],
    explanation: 'Output bindings write data to another service declaratively, so you set the bound value and the runtime handles the client and connection. A queue trigger reads messages; it does not send them.',
    link: `${FN}/functions-triggers-bindings`,
  },
  {
    id: 'func-http-route-params', skill: 'functions-triggers-bindings', topic: 'HTTP trigger',
    q: 'You are developing the following HTTP-triggered function. Which line reads the `id` value from the route?',
    code: `@app.route(route="products/{category:alpha}/{id:int?}", methods=["GET"])
def get_product(req: func.HttpRequest) -> func.HttpResponse:
  category = req.route_params.get("category")
  # read the id here`,
    options: [
      '`product_id = req.route_params.get("id")`',
      '`product_id = req.params.get("id")`',
      '`product_id = req.get_json()["id"]`',
      'Add `id: int` as a parameter of `get_product`',
    ],
    answers: [0],
    explanation: 'In Python, route parameters are read from `req.route_params`, and you should not declare them as function arguments. `req.params` contains only query string parameters.',
    link: `${FN}/functions-bindings-http-webhook-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-http-route-prefix', skill: 'functions-triggers-bindings', topic: 'HTTP trigger',
    q: 'Your function app `fa-shop` has the following `host.json`. A function uses `@app.route(route="orders")`. What URL invokes it?',
    code: `{
  "version": "2.0",
  "extensions": {
    "http": {
      "routePrefix": ""
    }
  }
}`,
    options: [
      '`https://fa-shop.azurewebsites.net/api/orders`',
      '`https://fa-shop.azurewebsites.net/orders`',
      '`https://fa-shop.azurewebsites.net/runtime/orders`',
      '`https://fa-shop.azurewebsites.net/api/fa-shop/orders`',
    ],
    answers: [1],
    explanation: 'HTTP routes are prefixed with `api` by default. Setting `extensions.http.routePrefix` to an empty string removes the prefix, so the route is just `/orders`.',
    link: `${FN}/functions-bindings-http-webhook-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-http-admin-level', skill: 'functions-triggers-bindings', topic: 'HTTP trigger',
    q: 'A maintenance function uses `auth_level=func.AuthLevel.ADMIN`. A script calls it with a valid host key in the `x-functions-key` header and receives 401 Unauthorized. What should you do?',
    options: [
      'Pass the host key in the `code` query parameter instead of the header',
      'Create a function-specific key with the same name as the host key',
      'Change the level to `ANONYMOUS` and validate the host key in code',
      'Call the function with the master key (`_master`)',
    ],
    answers: [3],
    explanation: 'The admin authorization level requires the master key. Host and function keys are valid only for the function level, no matter whether you send them in the header or the query string.',
    link: `${FN}/function-keys-how-to`,
  },
  {
    id: 'func-timer-ncrontab', skill: 'functions-triggers-bindings', topic: 'Timer trigger',
    q: 'You deploy the following function to a Linux app on the Flex Consumption plan. No time zone setting is configured. When does the function run?',
    code: `@app.timer_trigger(schedule="0 30 9 * * 1-5", arg_name="timer",
                   run_on_startup=False)
def weekday_report(timer: func.TimerRequest) -> None:
  if timer.past_due:
    logging.warning("Timer is running late")
  build_report()`,
    options: [
      'At 09:30 UTC, Monday through Friday',
      'At 09:30 in the region\'s local time, Monday through Friday',
      'Every 30 minutes between 09:00 and 17:00 UTC',
      'At 00:30:09 UTC on the first five days of each month',
    ],
    answers: [0],
    explanation: 'The six NCRONTAB fields are `{second} {minute} {hour} {day} {month} {day-of-week}`, so this is second 0, minute 30, hour 9, Monday to Friday. Schedules use UTC unless a time zone setting is applied, and Linux Flex Consumption does not support one.',
    link: `${FN}/functions-bindings-timer?pivots=programming-language-python`,
  },
  {
    id: 'func-timer-timezone', skill: 'functions-triggers-bindings', topic: 'Timer trigger',
    q: 'A timer-triggered Python function on the Flex Consumption plan must run at 06:00 Central European Time. You add `WEBSITE_TIME_ZONE`, but the function still runs at the UTC time. What should you do?',
    options: [
      'Replace `WEBSITE_TIME_ZONE` with the `TZ` setting set to `Europe/Berlin`',
      'Set `run_on_startup=True` so that the timer resets to the local time zone',
      'Use a TimeSpan schedule such as `06:00:00` that follows the local clock',
      'Remove the setting and express the schedule in UTC in the NCRONTAB expression',
    ],
    answers: [3],
    explanation: 'Linux apps on Flex Consumption and Consumption do not support `WEBSITE_TIME_ZONE` or `TZ`, so you must write the CRON expression in UTC. TimeSpan schedules work only on an App Service plan.',
    link: `${FN}/functions-bindings-timer?pivots=programming-language-python`,
  },
  {
    id: 'func-timer-behaviour', skill: 'functions-triggers-bindings', topic: 'Timer trigger',
    q: 'You are reviewing a timer-triggered function in an app that scales out to several instances. Which statements are true? (Choose two.)',
    options: [
      'Only one instance runs each scheduled execution, coordinated by a lock in host storage.',
      'Every instance runs the function, so the work is duplicated once per instance.',
      '`run_on_startup=True` is recommended in production so that no runs are missed.',
      'The schedule can be read from an app setting by using an expression such as `%ReportSchedule%`.',
    ],
    answers: [0, 3],
    explanation: 'The timer trigger uses a storage lock so that only one instance runs each execution, and the schedule can come from an app setting wrapped in percent signs. `run_on_startup` is discouraged in production because it causes runs at unpredictable times, such as after scale-out or restarts.',
    link: `${FN}/functions-bindings-timer?pivots=programming-language-python`,
  },
  {
    id: 'func-queue-poison', skill: 'functions-triggers-bindings', topic: 'Queue trigger',
    q: 'A Storage queue-triggered function reads from the queue `orders`, and one message always causes an exception. `host.json` uses the default queue settings. What happens to the message?',
    options: [
      'It is deleted from `orders` after the third failed dequeue attempt',
      'It is moved to the `orders-poison` queue after five attempts',
      'It is retried indefinitely with exponential back-off between attempts',
      'It is moved to the dead-letter subqueue of `orders` after ten attempts',
    ],
    answers: [1],
    explanation: 'With the default `maxDequeueCount` of 5, the runtime tries the message five times in total and then moves it to a queue named `<queue>-poison`. Dead-letter subqueues are a Service Bus concept, not a Storage queue feature.',
    link: `${FN}/functions-bindings-storage-queue-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-queue-hostjson', skill: 'functions-triggers-bindings', topic: 'Queue trigger',
    q: 'A Storage queue-triggered function app uses the following `host.json` and is currently running on four instances. Which statement describes the behaviour?',
    code: `{
  "version": "2.0",
  "extensions": {
    "queues": {
      "batchSize": 1,
      "maxDequeueCount": 3
    }
  }
}`,
    options: [
      'Only one message is processed at a time across the entire app.',
      'Each failing message is retried three times after the first failure, for four attempts in total.',
      'Each instance processes one message at a time, and a message that fails three times goes to the poison queue.',
      'Messages are fetched in batches of 1, but each instance still processes up to 16 in parallel.',
    ],
    answers: [2],
    explanation: '`batchSize` limits concurrency per instance (VM), so four instances can still process four messages at once. `maxDequeueCount` counts the total attempts, including the first, before the message moves to the poison queue.',
    link: `${FN}/functions-bindings-storage-queue`,
  },
  {
    id: 'func-sb-poison', skill: 'functions-triggers-bindings', topic: 'Service Bus trigger',
    q: 'A Service Bus queue-triggered function repeatedly fails on a malformed message. How is the poison message handled?',
    options: [
      'Functions moves it to a `<queue>-poison` Storage queue after five failed attempts',
      'You control retries with `maxDequeueCount` in the `serviceBus` section of `host.json`',
      'Functions deletes it from the queue as soon as the PeekLock timeout expires',
      'Service Bus moves it to the dead-letter queue after the maximum delivery count',
    ],
    answers: [3],
    explanation: 'Poison message handling cannot be configured in Azure Functions for Service Bus, because Service Bus handles poison messages itself. The `-poison` queue and `maxDequeueCount` apply only to Storage queue triggers.',
    link: `${FN}/functions-bindings-service-bus-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-sb-autocomplete', skill: 'functions-triggers-bindings', topic: 'Service Bus trigger',
    q: 'Your Service Bus-triggered function settles each message itself (complete, abandon or dead-letter) depending on business rules. What should you configure so the runtime does not also settle the messages?',
    options: [
      'Set `autoCompleteMessages` to `false` for Service Bus in `host.json`',
      'Set `maxAutoLockRenewalDuration` to `00:00:00` in `host.json`',
      'Switch the trigger to ReceiveAndDelete mode in the decorator',
      'Set `maxDequeueCount` to `1` in the `serviceBus` section of `host.json`',
    ],
    answers: [0],
    explanation: 'The runtime receives messages in PeekLock mode and, by default, completes them on success or abandons them on failure. Disable `autoCompleteMessages` when your code handles settlement itself.',
    link: `${FN}/functions-bindings-service-bus-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-eventgrid-endpoint', skill: 'functions-triggers-bindings', topic: 'Event Grid trigger',
    q: 'You use the Azure CLI to create an Event Grid subscription that must deliver events to the function `OnResourceEvent`, which uses `@app.event_grid_trigger(arg_name="event")`. Which endpoint URL should you use?',
    options: [
      '`https://fa-ops.azurewebsites.net/api/OnResourceEvent?code=<function key>`',
      '`https://fa-ops.azurewebsites.net/runtime/webhooks/blobs?functionName=Host.Functions.OnResourceEvent&code=<system key>`',
      '`https://fa-ops.azurewebsites.net/runtime/webhooks/eventgrid?functionName=OnResourceEvent&code=<system key>`',
      '`https://fa-ops.azurewebsites.net/admin/functions/OnResourceEvent?code=<master key>`',
    ],
    answers: [2],
    explanation: 'Event Grid triggers are called through `/runtime/webhooks/eventgrid` with the Event Grid extension system key. The `/runtime/webhooks/blobs` path belongs to the event-based Blob Storage trigger.',
    link: `${FN}/event-grid-how-tos`,
  },
  {
    id: 'func-cosmos-lease', skill: 'functions-triggers-bindings', topic: 'Cosmos DB trigger',
    q: 'You deploy the following Azure Cosmos DB-triggered function. The host log reports that the trigger cannot start because the `leases` container does not exist. What should you do?',
    code: `@app.cosmos_db_trigger(
  arg_name="documents",
  database_name="retail",
  container_name="orders",
  connection="COSMOS_CONNECTION",
  lease_container_name="leases")
def on_order_change(documents: func.DocumentList) -> None:
  for doc in documents:
    logging.info("Changed order %s", doc["id"])`,
    options: [
      'Set `lease_container_name="orders"` so the monitored container stores its own leases',
      'Add `create_lease_container_if_not_exists=True` to the decorator, or create the container',
      'Remove `lease_container_name`; leases are kept in `AzureWebJobsStorage`',
      'Replace the trigger with a timer that queries the change feed',
    ],
    answers: [1],
    explanation: 'The Cosmos DB trigger tracks its change feed position in a separate lease container, which must exist or be created automatically with `create_lease_container_if_not_exists`. Leases are stored in Cosmos DB, not in host storage.',
    link: `${FN}/functions-bindings-cosmosdb-v2-trigger?pivots=programming-language-python`,
  },
  {
    id: 'func-binding-expressions', skill: 'functions-triggers-bindings', topic: 'Binding expressions',
    q: 'You are configuring binding paths for a Storage queue-triggered function. Which statements about binding expressions are true? (Choose two.)',
    options: [
      'The `connection` property must be wrapped in percent signs, such as `%StorageConn%`.',
      'A `queue_name` of `%input_queue%` resolves to the value of the `input_queue` app setting.',
      'A blob path of `out/{rand-guid}.json` creates a blob with a new GUID as its name.',
      'The `{DateTime}` expression resolves to the local time of the function app\'s region.',
    ],
    answers: [1, 2],
    explanation: 'App setting expressions use percent signs, and `{rand-guid}` generates a new GUID. The `connection` property resolves app settings automatically without percent signs, and `{DateTime}` resolves to UTC.',
    link: `${FN}/functions-bindings-expressions-patterns`,
  },
  {
    id: 'func-queue-blob-expression', skill: 'functions-triggers-bindings', topic: 'Binding expressions',
    q: 'The following function receives a queue message whose body is `2026/inv-1042.pdf`. Which blob is bound to `invoice`?',
    code: `@app.queue_trigger(arg_name="msg", queue_name="invoice-requests",
                   connection="StorageConn")
@app.blob_input(arg_name="invoice", path="invoices/{queueTrigger}",
                connection="StorageConn")
def render(msg: func.QueueMessage, invoice: bytes) -> None:
  send_to_printer(invoice)`,
    options: [
      'The blob named `queueTrigger` in the `invoices` container',
      'The newest blob in the `invoices` container',
      'A blob whose name is the message ID in the `invoices` container',
      'The blob `2026/inv-1042.pdf` in the `invoices` container',
    ],
    answers: [3],
    explanation: '`{queueTrigger}` is trigger metadata that resolves to the queue message text, so the blob path becomes `invoices/2026/inv-1042.pdf`. The message ID is a separate metadata value called `Id`.',
    link: `${FN}/functions-bindings-expressions-patterns`,
  },
  {
    id: 'func-durable-fan-in', skill: 'functions-triggers-bindings', topic: 'Durable Functions',
    q: 'You are writing a Durable Functions orchestrator that resizes all images in parallel and returns the results when every resize is done. Which line completes the code?',
    code: `@app.orchestration_trigger(context_name="context")
def resize_all(context: df.DurableOrchestrationContext):
  images = yield context.call_activity("list_images", None)
  tasks = [context.call_activity("resize", img) for img in images]
  # complete this line
  return results`,
    options: [
      '`results = yield context.task_all(tasks)`',
      '`results = yield context.task_any(tasks)`',
      '`results = await asyncio.gather(*tasks)`',
      '`results = [t.result for t in tasks]`',
    ],
    answers: [0],
    explanation: 'This is the fan-out/fan-in pattern: schedule the activities, then `yield context.task_all(...)` to wait for all of them. `task_any` resumes as soon as the first task completes.',
    link: `${DT}/durable-functions/quickstart-python-vscode`,
  },
  {
    id: 'func-durable-constraints', skill: 'functions-triggers-bindings', topic: 'Durable Functions',
    q: 'A Durable Functions orchestrator produces inconsistent results when it is replayed. What should you change in the orchestrator? (Choose two.)',
    options: [
      'Call the external pricing REST API directly from the orchestrator with `requests.get()`',
      'Use `context.current_utc_datetime` instead of `datetime.utcnow()`',
      'Move calls to external systems into activity functions',
      'Generate order IDs with `random.random()` inside the orchestrator',
    ],
    answers: [1, 2],
    explanation: 'Orchestrators replay and must be deterministic, so use the context\'s replay-safe current time and move I/O into activities. Direct I/O and random values in an orchestrator produce different results on every replay.',
    link: `${DT}/common/durable-task-code-constraints?tabs=python`,
  },
  {
    id: 'func-durable-client', skill: 'functions-triggers-bindings', topic: 'Durable Functions',
    q: 'You are writing an HTTP function that starts an orchestration and returns status URLs to the caller. Which decorator is missing?',
    code: `app = df.DFApp(http_auth_level=func.AuthLevel.FUNCTION)

@app.route(route="orchestrators/resize", methods=["POST"])
# missing decorator
async def start(req: func.HttpRequest, client) -> func.HttpResponse:
  instance_id = await client.start_new("resize_all")
  return client.create_check_status_response(req, instance_id)`,
    options: [
      '`@app.orchestration_trigger(context_name="client")`',
      '`@app.activity_trigger(input_name="client")`',
      '`@app.durable_client_input(client_name="client")`',
      '`@app.function_name(name="client")`',
    ],
    answers: [2],
    explanation: 'A client function gets a durable orchestration client through the `durable_client_input` binding, and uses it to call `start_new` and `create_check_status_response`. The orchestration trigger is for the orchestrator function itself.',
    link: `${DT}/durable-functions/durable-functions-bindings?tabs=python`,
  },
  {
    id: 'func-blueprint-register', skill: 'functions-triggers-bindings', topic: 'Python v2 model',
    q: 'You move some HTTP functions into a blueprint module. After you deploy, the `health` function is missing from the function app. What is missing in `function_app.py`?',
    code: `# http_blueprint.py
import azure.functions as func

bp = func.Blueprint()

@bp.route(route="health")
def health(req: func.HttpRequest) -> func.HttpResponse:
  return func.HttpResponse("OK")

# function_app.py
import azure.functions as func
from http_blueprint import bp

app = func.FunctionApp()`,
    options: [
      '`app.register_blueprint(bp)`',
      '`app.register_functions(bp)`',
      '`bp.register(app)`',
      'A `@app.function_name(name="health")` decorator in the blueprint',
    ],
    answers: [1],
    explanation: 'Blueprints are registered in `function_app.py` with `app.register_functions(bp)`; without that call, the indexer never finds the blueprint\'s functions. `register_blueprint` is the Flask API, not the Functions API.',
    link: `${FN}/functions-reference-python`,
  },
  {
    id: 'func-out-binding-set', skill: 'functions-triggers-bindings', topic: 'Output bindings',
    q: 'The following HTTP function must also write the order to a Storage queue. Which line completes it?',
    code: `@app.route(route="orders", methods=["POST"])
@app.queue_output(arg_name="msg", queue_name="orders",
                  connection="StorageConn")
def submit(req: func.HttpRequest, msg: func.Out[str]) -> func.HttpResponse:
  order = req.get_body().decode()
  # complete this line
  return func.HttpResponse("Accepted", status_code=202)`,
    options: ['`msg.set(order)`', '`msg = order`', '`return order`', '`msg.append(order)`'],
    answers: [0],
    explanation: 'When the return value is already used for the HTTP response, extra outputs are declared as `func.Out[T]` and written with `.set()`. Reassigning the local variable `msg` does not send anything.',
    link: `${FN}/functions-bindings-storage-queue-output?pivots=programming-language-python`,
  },

  // ---------------------------------------------------------------------------
  // functions-deploy-config
  // ---------------------------------------------------------------------------
  {
    id: 'fn-identity-conn', skill: 'functions-deploy-config', topic: 'Identity-based connections',
    q: 'Your Service Bus trigger uses `connection="ServiceBusConnection"`. You need to use the function app\'s system-assigned managed identity instead of a connection string. Which app setting should you add?',
    options: [
      '`ServiceBusConnection=Endpoint=sb://myns.servicebus.windows.net/;SharedAccessKey=...`',
      '`ServiceBusConnection__clientSecret=<secret>`',
      '`ServiceBusConnection__fullyQualifiedNamespace=myns.servicebus.windows.net`',
      '`ServiceBusConnection__serviceUri=https://myns.servicebus.windows.net`',
    ],
    answers: [2],
    explanation: 'Identity-based connections for Service Bus and Event Hubs use the `<CONNECTION>__fullyQualifiedNamespace` setting. The identity also needs a role such as Azure Service Bus Data Receiver.',
    link: `${FN}/manage-connections?pivots=functions-auth-identity`,
  },
  {
    id: 'fn-consumption-timeout', skill: 'functions-deploy-config', topic: 'Hosting plans',
    q: 'A queue-triggered function needs up to 30 minutes per execution. Which hosting plan cannot run it?',
    options: ['Flex Consumption plan', 'Premium plan', 'Dedicated (App Service) plan', 'Consumption plan'],
    answers: [3],
    explanation: 'The legacy Consumption plan has a 5-minute default timeout and a 10-minute maximum. Flex Consumption, Premium and Dedicated default to 30 minutes and can be configured for unbounded executions.',
    link: `${FN}/functions-scale#timeout`,
  },
  {
    id: 'fn-publish', skill: 'functions-deploy-config', topic: 'Deployment',
    q: 'After testing locally with Azure Functions Core Tools, which command deploys your project to the existing function app `fa-ai`?',
    options: [
      '`func start --publish fa-ai`',
      '`func azure functionapp publish fa-ai`',
      '`az functionapp create --name fa-ai`',
      '`az acr build --registry fa-ai .`',
    ],
    answers: [1],
    explanation: '`func azure functionapp publish <APP_NAME>` packages and deploys the project to an existing function app. `func start` only runs the project locally, and `az functionapp create` creates the app without deploying code.',
    link: `${FN}/functions-core-tools-reference`,
  },
  {
    id: 'fn-localsettings', skill: 'functions-deploy-config', topic: 'App settings',
    q: 'Your function works locally but fails in Azure because the `PaymentApiUrl` setting is missing. The setting is defined in `local.settings.json`. What is the cause?',
    options: [
      'The file is not published by default; add the value as an app setting in Azure',
      'The file is published, but Azure reads it only when renamed to `appsettings.json`',
      'Values in `local.settings.json` are read in Azure only with an `AzureWebJobs` prefix',
      'Custom values must be moved into a `Values` section in `host.json` to be deployed',
    ],
    answers: [0],
    explanation: 'Settings in `local.settings.json` apply only when running locally and are not published by default. Add required values as app settings in Azure, ideally with Key Vault references for secrets.',
    link: `${FN}/functions-develop-local#local-settings-file`,
  },
  {
    id: 'func-http-230s', skill: 'functions-deploy-config', topic: 'Hosting plans',
    q: 'An HTTP-triggered function on the Premium plan generates reports that take about six minutes. `functionTimeout` is 30 minutes, but callers receive HTTP 502 after about four minutes. What should you do?',
    options: [
      'Raise `functionTimeout` to `-1` in `host.json` so executions are unbounded',
      'Move the app to a Dedicated plan and enable Always On for the site',
      'Increase the always-ready instance count so requests are not queued',
      'Use the Durable Functions async HTTP pattern and return a status URL immediately',
    ],
    answers: [3],
    explanation: 'Regardless of the timeout setting, an HTTP-triggered function has about 230 seconds to respond, because of the Azure Load Balancer idle timeout. For longer work, return immediately and continue asynchronously, for example with the Durable Functions async pattern.',
    link: `${FN}/functions-scale#timeout`,
  },
  {
    id: 'func-flex-choose-plan', skill: 'functions-deploy-config', topic: 'Hosting plans',
    q: 'You are hosting a Python API that must scale to zero when idle, reach a database through a virtual network, and avoid cold starts on its HTTP endpoints. You want serverless, pay-for-what-you-use billing. Which hosting option should you choose?',
    options: [
      'A Premium plan with zero always-ready instances and VNet integration',
      'A Consumption plan with Always On enabled to keep instances warm',
      'A Flex Consumption plan with always-ready instances for the `http` group',
      'A Dedicated plan with autoscale rules and VNet integration enabled',
    ],
    answers: [2],
    explanation: 'Flex Consumption supports VNet integration, can scale to zero on demand, and lets you set always-ready instances per function group, such as `http`. A Premium plan always runs at least one instance, so it never scales to zero.',
    link: `${FN}/flex-consumption-plan`,
  },
  {
    id: 'func-flex-no-slots', skill: 'functions-deploy-config', topic: 'Deployment slots',
    q: 'Your function app runs on the Flex Consumption plan. You need zero-downtime deployments of new code. What should you use?',
    options: [
      'A staging deployment slot that you swap with production',
      'Rolling updates as the site update strategy',
      '`WEBSITE_RUN_FROM_PACKAGE` with a blob URL',
      'A second function app in the same Flex Consumption plan',
    ],
    answers: [1],
    explanation: 'Deployment slots are not supported on Flex Consumption, which instead offers rolling updates as its site update strategy for zero-downtime deployments. A Flex Consumption plan also hosts only one app.',
    link: `${FN}/functions-deployment-slots`,
  },
  {
    id: 'func-flex-settings', skill: 'functions-deploy-config', topic: 'App settings',
    q: 'You are writing a Bicep template for a Python function app on the Flex Consumption plan. Which app settings should you not set, because the plan replaces or does not use them? (Choose two.)',
    options: [
      '`FUNCTIONS_WORKER_RUNTIME`',
      '`APPLICATIONINSIGHTS_CONNECTION_STRING`',
      '`WEBSITE_RUN_FROM_PACKAGE`',
      '`AzureWebJobsStorage__accountName`',
    ],
    answers: [0, 2],
    explanation: 'On Flex Consumption, the language comes from `functionAppConfig.runtime` instead of `FUNCTIONS_WORKER_RUNTIME`, and apps always run from the deployment package without `WEBSITE_RUN_FROM_PACKAGE`. Application Insights and host storage settings are still required.',
    link: `${FN}/functions-app-settings`,
  },
  {
    id: 'func-flex-bicep-scale', skill: 'functions-deploy-config', topic: 'Scaling',
    q: 'The following Bicep configures a Flex Consumption app that has HTTP functions and a Storage queue-triggered function. What does `maximumInstanceCount: 40` limit?',
    code: `resource functionApp 'Microsoft.Web/sites@2024-04-01' = {
  name: appName
  location: location
  kind: 'functionapp,linux'
  properties: {
    serverFarmId: flexPlan.id
    functionAppConfig: {
      deployment: deploymentConfig
      scaleAndConcurrency: {
        maximumInstanceCount: 40
        instanceMemoryMB: 2048
      }
      runtime: {
        name: 'python'
        version: '3.12'
      }
    }
  }
}`,
    options: [
      'The total number of instances across the whole app, including always-ready instances',
      'The on-demand instances in each function group; always-ready instances are not counted',
      'The number of concurrent executions on each instance',
      'Only the instances used by HTTP-triggered functions',
    ],
    answers: [1],
    explanation: 'On Flex Consumption, the maximum instance count applies to on-demand instances in each per-function scale group, such as the `http` group and the queue function\'s own group. Always-ready instances do not count toward it.',
    link: `${FN}/event-driven-scaling`,
  },
  {
    id: 'func-keyvault-reference', skill: 'functions-deploy-config', topic: 'Key Vault references',
    q: 'The app setting `DbPassword` must read its value from the `DbPassword` secret in the key vault `kv-ai` without code changes. The function app\'s managed identity has the Key Vault Secrets User role. Which value should you set?',
    options: [
      '`@Microsoft.KeyVault(VaultName=kv-ai;SecretName=DbPassword)`',
      '`@KeyVault(VaultName=kv-ai;SecretName=DbPassword)`',
      '`%kv-ai.vault.azure.net/secrets/DbPassword%`',
      '`keyvault://kv-ai.vault.azure.net/secrets/DbPassword`',
    ],
    answers: [0],
    explanation: 'Key Vault references use `@Microsoft.KeyVault(SecretUri=...)` or `@Microsoft.KeyVault(VaultName=...;SecretName=...)`, and the platform resolves them with the app\'s identity. Percent-sign syntax is a binding expression for app settings, not a Key Vault reference.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'func-hostjson-timeout', skill: 'functions-deploy-config', topic: 'host.json',
    q: 'A Premium plan app must allow executions of up to 24 hours. A teammate adds the following `host.json`. What value should `functionTimeout` have?',
    code: `{
  "version": "2.0",
  "functionTimeout": "24:00:00"
}`,
    options: ['`"1440"`', '`"-1"`', '`"1.00:00:00"`', '`"24:00:00"`, which is already correct'],
    answers: [2],
    explanation: 'The timespan format is `[d.]hh:mm:ss`, and hours can only be 0–23, so a 24-hour timeout must be written as `1.00:00:00` (or `23:59:59`). `-1` means unbounded, which is allowed but goes beyond the requirement.',
    link: `${FN}/functions-host-json`,
  },
  {
    id: 'func-hostjson-override', skill: 'functions-deploy-config', topic: 'host.json',
    q: 'You need to disable Application Insights sampling in one environment only, without changing the deployed `host.json`. What should you do?',
    options: [
      'Deploy a second file named `host.staging.json` next to `host.json`',
      'Add the app setting `APPLICATIONINSIGHTS_SAMPLING_ENABLED=false`',
      'Add the app setting `AzureWebJobs__logging__applicationInsights__samplingSettings__isEnabled=false`',
      'Add the app setting `AzureFunctionsJobHost__logging__applicationInsights__samplingSettings__isEnabled=false`',
    ],
    answers: [3],
    explanation: 'An app setting named `AzureFunctionsJobHost__path__to__setting` overrides the matching `host.json` value, with `__` replacing the dots in the JSON path. This changes one environment without editing the shared file.',
    link: `${FN}/functions-host-json`,
  },
  {
    id: 'func-extension-bundle', skill: 'functions-deploy-config', topic: 'host.json',
    q: 'A Python function app has the following `host.json`. Which binding extensions does the runtime load?',
    code: `{
  "version": "2.0",
  "extensionBundle": {
    "id": "Microsoft.Azure.Functions.ExtensionBundle",
    "version": "[4.0.0, 5.0.0)"
  }
}`,
    options: [
      'The latest available 4.x bundle, but never 5.0.0 or later',
      'Exactly bundle version 4.0.0 until you change the file',
      'Every bundle version from 4.0.0 through 5.0.0, side by side',
      'The latest bundle, including major versions after 5.0.0',
    ],
    answers: [0],
    explanation: 'The runtime chooses the highest version allowed by the interval, and the `)` excludes 5.0.0, so the app stays on the latest 4.x bundle. Non-.NET apps get their binding extensions from bundles rather than from individual package references.',
    link: `${FN}/functions-host-json`,
  },
  {
    id: 'func-disable-function', skill: 'functions-deploy-config', topic: 'App settings',
    q: 'During an incident, you must stop the `ProcessOrders` function from running without redeploying the app. The other functions must keep running. What should you do?',
    options: [
      'Remove `ProcessOrders` from the `functions` array in `host.json` and restart',
      'Add the app setting `FUNCTIONS_DISABLED` with the value `ProcessOrders`',
      'Add the app setting `AzureWebJobs.ProcessOrders.Disabled` with the value `true`',
      'Revoke the function key for `ProcessOrders` and regenerate the host key',
    ],
    answers: [2],
    explanation: 'Setting `AzureWebJobs.<FUNCTION_NAME>.Disabled` to `true` makes the runtime ignore that function\'s trigger; this is what the portal Disable button does. The `functions` array in `host.json` is intended only for local runs.',
    link: `${FN}/disable-function`,
  },
  {
    id: 'func-slot-sticky', skill: 'functions-deploy-config', topic: 'Deployment slots',
    q: 'Your Premium plan app has a staging slot. Its `OrdersQueue` app setting must stay `orders-staging` in staging and `orders` in production after every swap. What should you do?',
    options: [
      'Put the queue name in `host.json` instead of app settings',
      'Mark `OrdersQueue` as a deployment slot setting in both slots',
      'Swap with preview and edit the value after each swap',
      'Use a separate storage account for the staging slot',
    ],
    answers: [1],
    explanation: 'App settings move with the content during a swap unless they are marked as deployment slot (sticky) settings. Configure event source and binding settings as sticky before you swap so events go to the correct slot.',
    link: `${FN}/functions-deployment-slots`,
  },
  {
    id: 'func-slot-count', skill: 'functions-deploy-config', topic: 'Deployment slots',
    q: 'You need a production slot plus three non-production slots (dev, test and staging) for one function app. Which hosting plan supports this?',
    options: ['Consumption (Y1) plan', 'Elastic Premium (EP) plan', 'Flex Consumption (FC1) plan', 'Dedicated (App Service) plan'],
    answers: [3],
    explanation: 'A Dedicated plan supports 1–20 slots, including production, depending on the tier. Consumption allows 2 slots and Premium allows 3, while Flex Consumption does not support slots.',
    link: `${FN}/functions-deployment-slots`,
  },
  {
    id: 'func-run-from-package', skill: 'functions-deploy-config', topic: 'Deployment',
    q: 'You zip deploy a function app to an Elastic Premium plan on Windows. The app must run directly from the deployed package instead of from extracted files. Which app setting should you configure?',
    options: [
      '`WEBSITE_RUN_FROM_PACKAGE=1`',
      '`SCM_DO_BUILD_DURING_DEPLOYMENT=true`',
      '`WEBSITE_CONTENTSHARE=package`',
      '`FUNCTIONS_EXTENSION_VERSION=package`',
    ],
    answers: [0],
    explanation: 'On Premium, Dedicated and Windows Consumption, setting `WEBSITE_RUN_FROM_PACKAGE` to `1` runs the app from the deployed .zip package. Flex Consumption always runs from its package and must not use this setting.',
    link: `${FN}/deployment-zip-push`,
  },
  {
    id: 'func-remote-build', skill: 'functions-deploy-config', topic: 'Deployment',
    q: 'You develop a Python function app on Windows and deploy it to a Linux Premium plan with the following command. After deployment, imports of packages with native code fail. What should you run instead?',
    code: `pip install -r requirements.txt
func azure functionapp publish fa-ai --build local`,
    options: [
      '`func azure functionapp publish fa-ai --nozip`',
      '`func azure functionapp publish fa-ai --no-build`',
      '`func azure functionapp publish fa-ai --publish-settings-only`',
      '`func azure functionapp publish fa-ai --build remote`',
    ],
    answers: [3],
    explanation: 'A remote build installs the packages from `requirements.txt` on Linux, so native dependencies match the target platform. Building locally on Windows can package the wrong binaries, and `--no-build` skips `pip install` entirely.',
    link: `${FN}/functions-deployment-technologies`,
  },
  {
    id: 'func-appinsights-entra', skill: 'functions-deploy-config', topic: 'Monitoring',
    q: 'Your Application Insights resource accepts only Microsoft Entra-authenticated telemetry. The function app uses a system-assigned managed identity and already has `APPLICATIONINSIGHTS_CONNECTION_STRING`. What else must you do? (Choose two.)',
    options: [
      'Add `APPINSIGHTS_INSTRUMENTATIONKEY` with the same resource\'s key',
      'Set `APPLICATIONINSIGHTS_AUTHENTICATION_STRING` to `Authorization=AAD`',
      'Assign the Monitoring Metrics Publisher role to the app\'s identity',
      'Assign the Monitoring Reader role to the app\'s identity',
    ],
    answers: [1, 2],
    explanation: '`APPLICATIONINSIGHTS_AUTHENTICATION_STRING=Authorization=AAD` makes the host send telemetry with Entra authentication, and the identity needs Monitoring Metrics Publisher to write it. Don\'t set the legacy instrumentation key together with the connection string.',
    link: `${FN}/functions-app-settings`,
  },
  {
    id: 'func-sampling-excluded', skill: 'functions-deploy-config', topic: 'Monitoring',
    q: 'Under peak load, some function executions and exceptions are missing from Application Insights. You must keep every request and exception while still sampling other telemetry. What should you change in this `host.json`?',
    code: `{
  "version": "2.0",
  "logging": {
    "applicationInsights": {
      "samplingSettings": {
        "isEnabled": true,
        "maxTelemetryItemsPerSecond": 20
      }
    }
  }
}`,
    options: [
      'Set `isEnabled` to `false`',
      'Add `"excludedTypes": "Request;Exception"` to `samplingSettings`',
      'Add `"includedTypes": "Request;Exception"` to `samplingSettings`',
      'Set `maxTelemetryItemsPerSecond` to `0`',
    ],
    answers: [1],
    explanation: 'Types listed in `excludedTypes` are never sampled, so all requests (executions) and exceptions are kept while other telemetry is still sampled. Disabling sampling would keep everything, at a much higher cost.',
    link: `${FN}/configure-monitoring#configure-sampling`,
  },
  {
    id: 'func-scale-controller-logs', skill: 'functions-deploy-config', topic: 'Scaling',
    q: 'You need to understand why your function app is not scaling out during queue backlogs. You want detailed scale decisions in Application Insights. Which app setting should you add?',
    options: [
      '`AzureFunctionsJobHost__logging__logLevel__default=Trace`',
      '`WEBSITE_MAX_DYNAMIC_APPLICATION_SCALE_OUT=0`',
      '`SCALE_CONTROLLER_LOGGING_ENABLED=AppInsights:Verbose`',
      '`APPLICATIONINSIGHTS_ENABLE_SCALE_LOGS=true`',
    ],
    answers: [2],
    explanation: 'The scale controller runs outside your app host, and `SCALE_CONTROLLER_LOGGING_ENABLED` in the format `<DESTINATION>:<VERBOSITY>` makes it log the reasons for its decisions. Host log levels do not include scale controller decisions.',
    link: `${FN}/configure-monitoring#configure-scale-controller-logs`,
  },
  {
    id: 'func-flex-max-instances', skill: 'functions-deploy-config', topic: 'Scaling',
    q: 'A Flex Consumption app writes to a database that can handle only a few concurrent connections. You need to cap the app\'s scale-out at 10 instances. What should you run?',
    options: [
      '`az functionapp scale config set -g rg-ai -n fa-ai --maximum-instance-count 10`',
      '`az resource update ... --set properties.functionAppScaleLimit=10`',
      '`az functionapp config appsettings set ... --settings WEBSITE_MAX_DYNAMIC_APPLICATION_SCALE_OUT=10`',
      '`az appservice plan update -g rg-ai -n plan-ai --number-of-workers 10`',
    ],
    answers: [0],
    explanation: 'Flex Consumption sets the limit through its maximum instance count, for example with `az functionapp scale config set --maximum-instance-count`. `functionAppScaleLimit` applies to Consumption and Elastic Premium, and `WEBSITE_MAX_DYNAMIC_APPLICATION_SCALE_OUT` is replaced on Flex.',
    link: `${FN}/event-driven-scaling`,
  },
  {
    id: 'func-host-storage-identity', skill: 'functions-deploy-config', topic: 'Identity-based connections',
    q: 'You are removing all storage account keys from a Flex Consumption function app. The host storage connection must use the app\'s system-assigned managed identity. What should you do? (Choose two.)',
    options: [
      'Set `AzureWebJobsStorage__fullyQualifiedNamespace` to the account\'s blob endpoint',
      'Replace `AzureWebJobsStorage` with `AzureWebJobsStorage__accountName` set to the account name',
      'Assign the Storage Blob Data Owner role on the account to the app\'s identity',
      'Assign the Storage Blob Data Reader role on the account to the app\'s identity',
    ],
    answers: [1, 2],
    explanation: 'Host storage supports an identity-based connection through `AzureWebJobsStorage__accountName`, and the host needs Storage Blob Data Owner for keys, timers and leases. Read-only access is not enough, and `__fullyQualifiedNamespace` is used for Service Bus and Event Hubs.',
    link: `${FN}/manage-connections?pivots=functions-auth-identity`,
  },
  {
    id: 'func-sb-scale-permissions', skill: 'functions-deploy-config', topic: 'Scaling',
    q: 'A Service Bus-triggered function connects with a managed identity that has the Azure Service Bus Data Receiver role. Messages are processed correctly, but scale-out lags behind large backlogs and no errors are logged. What should you do?',
    options: [
      'Grant the identity the Azure Service Bus Data Sender role',
      'Increase `maxConcurrentCalls` in `host.json`',
      'Switch the connection to a SAS policy with only the Listen right',
      'Grant the identity the Azure Service Bus Data Owner role',
    ],
    answers: [3],
    explanation: 'To get accurate message counts for scaling, the extension calls the Service Bus administration API, which needs Data Owner (or the SAS Manage right). Without it, the extension silently falls back to less accurate peek-based estimates.',
    link: `${FN}/functions-bindings-service-bus-trigger?pivots=programming-language-python`,
  },
];
