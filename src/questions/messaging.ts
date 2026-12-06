import type { QuestionDraft } from '../types';

export const MESSAGING: QuestionDraft[] = [
  // ---------------------------------------------------------------- Service Bus
  {
    id: 'sb-topic', skill: 'servicebus', topic: 'Queues vs topics',
    q: 'You are developing an order system. Each order-placed message must be processed independently by a billing service, a shipping service and an analytics service. Each service must receive every message. What should you use?',
    options: ['One Service Bus queue read by three competing consumers', 'Three Azure Storage queues written to by the client', 'A Service Bus topic with one subscription per service', 'One Service Bus queue with sessions enabled'],
    answers: [2],
    explanation: 'Each topic subscription receives its own copy of every message (publish/subscribe). Competing consumers on one queue split the messages between them, so each service would see only some orders.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-queues-topics-subscriptions',
  },
  {
    id: 'sb-basic-topics', skill: 'servicebus', topic: 'Tiers',
    q: 'You are designing a Service Bus solution that needs topics with subscriptions and message sessions. You must minimize cost. Which tier should you choose?',
    options: ['Basic', 'Standard', 'Premium with one messaging unit', 'Premium with two messaging units'],
    answers: [1],
    explanation: 'The Basic tier supports only queues. Standard adds topics and subscriptions, sessions, transactions and duplicate detection, so it is the cheapest tier that fits. Premium also works but costs more.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-premium-messaging',
  },
  {
    id: 'sb-tier-features', skill: 'servicebus', topic: 'Tiers',
    q: 'A team runs on a Basic-tier Service Bus namespace. Which two features require them to upgrade to at least the Standard tier? (Choose two.)',
    options: ['Queues with PeekLock receive mode', 'Duplicate detection', 'A dead-letter queue for each queue', 'Transactions'],
    answers: [1, 3],
    explanation: 'Basic supports only queues, and each queue has its own dead-letter sub-queue and supports PeekLock. Duplicate detection, transactions, sessions and topics need Standard or Premium.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-premium-messaging',
  },
  {
    id: 'sb-msg-size', skill: 'servicebus', topic: 'Tiers',
    q: 'You must send 5 MB JSON documents through Service Bus as single messages, without storing them elsewhere. What should you use?',
    options: ['A Standard-tier namespace with message batching enabled', 'A Basic-tier namespace with partitioning enabled', 'A Premium-tier namespace (messages up to 100 MB)', 'A Standard-tier namespace with sessions enabled'],
    answers: [2],
    explanation: 'Standard limits messages to 256 KB, and batching or sessions don\'t raise that limit. Premium supports large messages up to 100 MB. The alternative is the claim-check pattern with Blob Storage.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-premium-messaging',
  },
  {
    id: 'sb-peeklock', skill: 'servicebus', topic: 'Receive modes',
    q: 'A consumer can crash while it processes a message. Messages must not be lost. Which receive mode and settlement approach should you use?',
    options: ['ReceiveAndDelete, then process the message', 'ReceiveAndDelete with a prefetch count of 1', 'PeekLock, then call `dead_letter_message()` before processing', 'PeekLock, process the message, then call `complete_message()`'],
    answers: [3],
    explanation: 'PeekLock locks the message instead of removing it. If the consumer crashes, the lock expires and the message is redelivered. With ReceiveAndDelete, the message is removed as soon as it is received, so a crash loses it.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement',
  },
  {
    id: 'sb-lock-renew', skill: 'servicebus', topic: 'Message locks',
    q: 'A consumer uses PeekLock. Processing a message can take 10 minutes, but the queue lock duration is 1 minute. Other consumers sometimes receive the message while it is still being processed. What should you do?',
    options: ['Switch the receiver to ReceiveAndDelete receive mode', 'Set `MaxDeliveryCount` to 1 to stop redelivery', 'Enable duplicate detection with a 15-minute window', 'Renew the lock periodically with `AutoLockRenewer`'],
    answers: [3],
    explanation: 'The lock duration can be at most 5 minutes, so long-running work must renew the lock. The Python SDK provides `AutoLockRenewer`. ReceiveAndDelete would stop the redelivery, but a crash would then lose the message.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-transfers-locks-settlement',
  },
  {
    id: 'sb-autolock-duration', skill: 'servicebus', topic: 'Message locks',
    q: 'Processing takes up to 12 minutes. The following code still causes messages to be redelivered to other consumers after about 5 minutes. What should you change?',
    code: `renewer = AutoLockRenewer()
with client.get_queue_receiver(
    queue_name="render-jobs",
    auto_lock_renewer=renewer,
) as receiver:
  for msg in receiver:
    render(msg)          # can take up to 12 minutes
    receiver.complete_message(msg)`,
    options: ['Use `AutoLockRenewer(max_lock_renewal_duration=900)`', 'Set the queue\'s lock duration to `PT15M` (15 minutes)', 'Pass `prefetch_count=1` and `max_wait_time=900` to the receiver', 'Call `receiver.renew_message_lock(msg)` once before `render(msg)`'],
    answers: [0],
    explanation: '`AutoLockRenewer` renews locks for 300 seconds by default, so a longer `max_lock_renewal_duration` is needed. The queue lock duration can\'t exceed 5 minutes, so it can\'t be set to 15.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-servicebus/azure.servicebus.autolockrenewer?view=azure-python',
  },
  {
    id: 'sb-maxdelivery', skill: 'servicebus', topic: 'Dead-letter queue',
    q: 'A poison message fails every time it is processed. The consumer abandons it after each failure. The queue uses default settings. What happens to the message?',
    options: ['It is dead-lettered after the first failed delivery attempt', 'It is redelivered indefinitely until its TTL expires', 'It is dead-lettered once its delivery count exceeds 10', 'It is deleted after 24 hours of failed delivery attempts'],
    answers: [2],
    explanation: 'Each abandon or lock expiry increments the delivery count. When the count exceeds `MaxDeliveryCount` (10 by default), Service Bus dead-letters the message with reason `MaxDeliveryCountExceeded`. This behavior can\'t be turned off.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues',
  },
  {
    id: 'sb-cli-maxdelivery', skill: 'servicebus', topic: 'Dead-letter queue',
    q: 'You create a queue with the following command. A consumer abandons the same message every time it receives it. What happens?',
    code: `az servicebus queue create \\
  --resource-group rg-orders \\
  --namespace-name sb-orders \\
  --name payments \\
  --max-delivery-count 5 \\
  --lock-duration PT2M \\
  --enable-dead-lettering-on-message-expiration true`,
    options: ['It is redelivered indefinitely, once every 2 minutes', 'It is moved to the dead-letter queue after 5 deliveries', 'It is discarded permanently after 5 delivery attempts', 'It is dead-lettered only when its time to live expires'],
    answers: [1],
    explanation: 'With `--max-delivery-count 5`, the message is dead-lettered (reason `MaxDeliveryCountExceeded`) once its delivery count exceeds 5. Dead-lettering on expiration is a separate setting that only applies when the TTL runs out.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues',
  },
  {
    id: 'sb-dlq-read', skill: 'servicebus', topic: 'Dead-letter queue',
    q: 'You are writing a Python tool that processes messages in the dead-letter queue of the `orders` queue. How should you create the receiver?',
    options: ['`client.get_queue_receiver("orders-dlq")`', '`client.get_queue_receiver("orders", sub_queue=ServiceBusSubQueue.DEAD_LETTER)`', '`client.get_queue_sender("orders", dead_letter=True)`', '`client.get_queue_receiver("orders", receive_mode=ServiceBusReceiveMode.DEAD_LETTER)`'],
    answers: [1],
    explanation: 'The DLQ is a sub-queue at the path `orders/$deadletterqueue`, not a separate queue. In Python, you open it by passing `sub_queue=ServiceBusSubQueue.DEAD_LETTER` to the receiver.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues',
  },
  {
    id: 'sb-dlq-reason', skill: 'servicebus', topic: 'Dead-letter queue',
    q: 'A consumer dead-letters invalid messages with the following code. A separate tool reads the dead-letter queue. Which property of the received message gives the tool the value `InvalidSchema`?',
    code: `for msg in receiver.receive_messages(max_message_count=10):
  if not is_valid(msg):
    receiver.dead_letter_message(
        msg,
        reason="InvalidSchema",
        error_description="Missing customerId",
    )
  else:
    process(msg)
    receiver.complete_message(msg)`,
    options: ['`msg.subject`', '`msg.application_properties["reason"]`', '`msg.dead_letter_reason`', '`msg.dead_letter_source`'],
    answers: [2],
    explanation: 'Messages received from a dead-letter sub-queue expose `dead_letter_reason` and `dead_letter_error_description`. `dead_letter_source` holds the name of the entity the message was dead-lettered from, not the reason.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-servicebus/azure.servicebus.servicebusreceivedmessage?view=azure-python',
  },
  {
    id: 'sb-auto-dlq', skill: 'servicebus', topic: 'Dead-letter queue',
    q: 'Which two situations cause Service Bus itself to move a message to the dead-letter queue? (Choose two.)',
    options: ['The message\'s TTL expires and the queue has dead-lettering on message expiration enabled', 'The receiver calls `defer_message()` on the message', 'The message\'s delivery count exceeds the queue\'s `MaxDeliveryCount`', 'The message is peeked more than 10 times with `peek_messages()`'],
    answers: [0, 2],
    explanation: 'Service Bus dead-letters messages for reasons such as `TTLExpiredException` (only when dead-lettering on expiration is enabled) and `MaxDeliveryCountExceeded`. A deferred message stays in the main queue, and peeking doesn\'t lock the message or change its delivery count.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-dead-letter-queues',
  },
  {
    id: 'sb-ttl-ceiling', skill: 'servicebus', topic: 'Time to live',
    q: 'A queue has a default message time to live of 1 day. A sender sets `time_to_live=timedelta(days=2)` on a message. Nobody receives the message. When does it expire?',
    options: ['After 2 days, because the message TTL overrides the queue default', 'Never, because a message-level TTL disables expiration', 'After 1 day, because the queue default TTL acts as a ceiling', 'After 14 days, the maximum TTL for Standard queues'],
    answers: [2],
    explanation: 'A message can set a shorter TTL than the entity\'s default but not a longer one. The entity\'s default TTL caps any longer message TTL. Expired messages are dropped unless dead-lettering on expiration is enabled.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-expiration',
  },
  {
    id: 'sb-sessions', skill: 'servicebus', topic: 'Sessions',
    q: 'Messages for the same order must be processed in FIFO order. Messages for different orders should be processed in parallel by several consumers. What should you use?',
    options: ['Duplicate detection with `message_id` set to the order ID', 'Scheduled messages with increasing enqueue times', 'A partitioned queue with `partition_key` set to the order ID', 'Message sessions with `session_id` set to the order ID'],
    answers: [3],
    explanation: 'Sessions group related messages, and only one receiver locks a session at a time, so each order is processed in order. Different sessions can be processed concurrently. A partition key doesn\'t give you exclusive, ordered processing.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions',
  },
  {
    id: 'sb-session-receiver', skill: 'servicebus', topic: 'Sessions',
    q: 'The `orders` queue has sessions enabled. What does the following receiver do?',
    code: `from azure.servicebus import ServiceBusClient, NEXT_AVAILABLE_SESSION

with client.get_queue_receiver(
    queue_name="orders",
    session_id=NEXT_AVAILABLE_SESSION,
    max_wait_time=30,
) as receiver:
  state = receiver.session.get_state()
  for msg in receiver:
    handle(msg, state)
    receiver.complete_message(msg)`,
    options: ['It receives messages from all sessions in round-robin order', 'It locks the next available session and reads only its messages', 'It receives only messages that have no session ID set', 'It creates a new session and assigns incoming messages to it'],
    answers: [1],
    explanation: '`NEXT_AVAILABLE_SESSION` makes the receiver accept whichever session is available and lock it exclusively. Session state is read with `get_state()`. Messages without a session ID can\'t be stored in a session-enabled queue and are dead-lettered.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sessions',
  },
  {
    id: 'sb-duplicate', skill: 'servicebus', topic: 'Duplicate detection',
    q: 'A sender may retry after a timeout and send the same message twice. Which Service Bus feature discards the second copy, and what does it compare?',
    options: ['Sessions; it compares the session ID within the session lock', 'Duplicate detection; it compares `MessageId` in a time window', 'Dead-lettering; it compares a hash of the message body', 'Auto-forwarding; it compares the subject and correlation ID'],
    answers: [1],
    explanation: 'Duplicate detection remembers `MessageId` values for a configurable window (10 minutes by default). It must be enabled when the queue or topic is created and isn\'t available in the Basic tier.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/duplicate-detection',
  },
  {
    id: 'sb-filter', skill: 'servicebus', topic: 'Topic filters',
    q: 'A subscription should only receive messages whose `priority` application property equals `high`. Which filter type is the most efficient choice?',
    options: ['A SQL filter with the expression `priority = \'high\'`', 'A Boolean `TrueFilter` with a SQL action that sets `priority`', 'No filter; the consumer discards other messages', 'A correlation filter matching `priority` = `high`'],
    answers: [3],
    explanation: 'Correlation filters do equality matching and are evaluated more efficiently than SQL filters. Use a SQL filter when you need expressions such as ranges, `LIKE` or `OR`.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters',
  },
  {
    id: 'sb-sql-filter', skill: 'servicebus', topic: 'Topic filters',
    q: 'Messages carry the application properties `region` and `amount`. A subscription must receive only messages where `region` is `EU` or `NO` and `amount` is greater than 1000. Which value completes the command?',
    code: `az servicebus topic subscription rule create \\
  --resource-group rg-sales \\
  --namespace-name sb-sales \\
  --topic-name payments \\
  --subscription-name large-nordic \\
  --name LargeNordic \\
  --filter-sql-expression "<value>"`,
    options: ['`sys.region IN (\'EU\', \'NO\') AND sys.amount > 1000`', '`region = \'EU\' OR region = \'NO\' AND amount > 1000`', '`region IN (\'EU\', \'NO\') AND amount > 1000`', '`body.region IN (\'EU\', \'NO\') AND body.amount > 1000`'],
    answers: [2],
    explanation: 'Unqualified names refer to user (application) properties, and `IN` with `AND` expresses the condition. The `sys.` prefix is only for system properties such as `sys.MessageId`, and filters can\'t read the message body. Because `AND` binds tighter than `OR`, the `OR` version would let through every `EU` message.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-messaging-sql-filter',
  },
  {
    id: 'sb-default-rule', skill: 'servicebus', topic: 'Topic filters',
    q: 'You create a subscription and then add a correlation filter rule named `HighPriority`. The subscription still receives every message sent to the topic. What should you do?',
    options: ['Delete the subscription\'s `$Default` rule', 'Add a SQL action to the `HighPriority` rule', 'Enable sessions on the subscription', 'Change the rule to a `FalseFilter`'],
    answers: [0],
    explanation: 'A new subscription gets a `$Default` rule with a true filter. Rules are ORed, so the default rule still matches every message until you remove it. A `FalseFilter` would block all messages.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters',
  },
  {
    id: 'sb-rule-copies', skill: 'servicebus', topic: 'Topic filters',
    q: 'A subscription has five rules. Three rules have only a filter. Two rules have a filter and a SQL action. A message matches all five filters. How many copies of the message does the subscription receive?',
    options: ['1', '2', '3', '5'],
    answers: [2],
    explanation: 'All matching rules without actions together produce one copy. Each matching rule with an action produces its own copy, tagged with a `RuleName` property. That gives 1 + 2 = 3 copies.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/topic-filters',
  },
  {
    id: 'sb-schedule-cancel', skill: 'servicebus', topic: 'Scheduled messages',
    q: 'You schedule a reminder message with the following code. The customer later cancels the appointment, and you must stop the reminder from being delivered. Which call should you make?',
    code: `with client.get_queue_sender("reminders") as sender:
  msg = ServiceBusMessage(json.dumps(reminder))
  seq_numbers = sender.schedule_messages(
      msg, appointment_time - timedelta(hours=24)
  )
  save_reminder(appointment_id, seq_numbers)`,
    options: ['`receiver.receive_deferred_messages(seq_numbers)`', '`sender.cancel_scheduled_messages(seq_numbers)`', '`receiver.dead_letter_message(msg)`', '`sender.send_messages(msg, time_to_live=0)`'],
    answers: [1],
    explanation: '`schedule_messages` returns the sequence numbers of the scheduled messages. Pass them to `cancel_scheduled_messages` to cancel the delivery. Deferred-message APIs only work on messages a receiver has already deferred.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-sequencing',
  },
  {
    id: 'sb-defer', skill: 'servicebus', topic: 'Message deferral',
    q: 'A workflow step receives a "payment captured" message before the matching "order created" message. The consumer must keep the message in the queue and process it later, once the order exists. Which approach should you use?',
    options: ['Call `abandon_message()` so that it is redelivered later', 'Call `defer_message()` and later fetch it by sequence number', 'Call `dead_letter_message()` and later resubmit it from the DLQ', 'Call `peek_messages()` and leave the message unsettled'],
    answers: [1],
    explanation: 'A deferred message stays in the queue but can only be retrieved by its sequence number. That gives the consumer control over when it is processed. Abandoning causes immediate redelivery and raises the delivery count toward dead-lettering.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/message-deferral',
  },
  {
    id: 'sb-prefetch', skill: 'servicebus', topic: 'Prefetch',
    q: 'You set `prefetch_count=500` on a Python Service Bus receiver to improve throughput. Which two statements are true? (Choose two.)',
    options: ['In ReceiveAndDelete mode, prefetched messages still in the buffer are lost if the application crashes', 'Prefetch extends each message\'s lock duration to cover the time it spends in the buffer', 'Prefetch is only available in the Premium tier', 'In PeekLock mode, locks can expire while messages wait in the buffer, which can cause redelivery'],
    answers: [0, 3],
    explanation: 'Prefetched messages are already removed (ReceiveAndDelete) or locked (PeekLock) when they arrive in the buffer. A crash loses buffered ReceiveAndDelete messages, and buffered PeekLock messages can lose their locks and be redelivered. Prefetch doesn\'t extend locks and works in all tiers.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/service-bus-prefetch',
  },
  {
    id: 'sb-rbac-sender', skill: 'servicebus', topic: 'Security',
    q: 'An App Service app runs the following code with its system-assigned managed identity. The identity has the Reader role on the namespace. `send_messages` fails with an authorization error. You must follow the principle of least privilege. What should you do?',
    code: `from azure.identity import DefaultAzureCredential
from azure.servicebus import ServiceBusClient, ServiceBusMessage

client = ServiceBusClient(
    fully_qualified_namespace="contoso.servicebus.windows.net",
    credential=DefaultAzureCredential(),
)
with client.get_queue_sender(queue_name="orders") as sender:
  sender.send_messages(ServiceBusMessage("new order"))`,
    options: ['Assign the Azure Service Bus Data Owner role on the namespace', 'Assign the Contributor role on the namespace', 'Assign the Azure Service Bus Data Sender role on the `orders` queue', 'Use a connection string with the `RootManageSharedAccessKey` policy'],
    answers: [2],
    explanation: 'Data-plane access needs a Service Bus data role. Contributor and Reader are management-plane roles. Data Sender scoped to the queue grants only what the app needs, while Data Owner and the root SAS key grant far more.',
    link: 'https://learn.microsoft.com/en-us/azure/service-bus-messaging/authenticate-application',
  },

  // ---------------------------------------------------------------- Event Grid
  {
    id: 'eg-when', skill: 'eventgrid', topic: 'Choosing a service',
    q: 'When a blob is uploaded to a storage account, an embedding pipeline must start immediately. You want push delivery with no polling. Which service should route the notification?',
    options: ['Azure Event Hubs', 'Azure Event Grid', 'A Service Bus queue polled by a timer function', 'Azure Monitor alerts'],
    answers: [1],
    explanation: 'Event Grid pushes discrete, reactive events such as `BlobCreated` to handlers. Event Hubs is meant for high-volume telemetry streams that consumers read at their own pace.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/compare-messaging-services',
  },
  {
    id: 'eg-compare', skill: 'eventgrid', topic: 'Choosing a service',
    q: 'You are choosing between Azure Event Grid and Azure Service Bus for a new integration. Which two statements about Event Grid are correct? (Choose two.)',
    options: ['Event Grid supports transactions across several events', 'Event Grid doesn\'t guarantee the order of event delivery', 'Event Grid supports dead-lettering of undeliverable events', 'Event Grid discards duplicate events based on their `id`'],
    answers: [1, 2],
    explanation: 'Event Grid delivers at least once, without ordering guarantees, and can dead-letter events to Blob Storage. Transactions and duplicate detection are Service Bus features, so Event Grid handlers must be idempotent.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/compare-messaging-services',
  },
  {
    id: 'eg-custom-topic', skill: 'eventgrid', topic: 'Topics',
    q: 'Your app must publish its own `DocumentIndexed` events. Other teams will subscribe to them with their own filters and handlers. What should you create?',
    options: ['A system topic on the app\'s storage account', 'An Event Grid custom topic', 'An Event Hubs namespace with one consumer group per team', 'An Application Insights custom event'],
    answers: [1],
    explanation: 'A custom topic gives your app an endpoint to publish to, using the Event Grid or CloudEvents 1.0 schema. Subscribers create event subscriptions on it. System topics only accept events from Azure services.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/custom-topics',
  },
  {
    id: 'eg-system-topic', skill: 'eventgrid', topic: 'Topics',
    q: 'A developer creates an Event Grid system topic for a storage account and wants to publish custom `ReportReady` events to it from an app. They can\'t find an endpoint or access key for the topic. What is the reason?',
    options: ['Only Azure services can publish to system topics; use a custom topic', 'The keys are generated only after the first event subscription is created', 'The developer needs the EventGrid Data Sender role to see the endpoint', 'System topics accept events only from MQTT clients, not over HTTPS'],
    answers: [0],
    explanation: 'System topics represent events published by Azure services such as Blob Storage. They don\'t provide a publishing endpoint or keys. Custom application events go to a custom topic, a domain or a namespace topic.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/system-topics',
  },
  {
    id: 'eg-domain', skill: 'eventgrid', topic: 'Domains',
    q: 'You build a SaaS platform with 3,000 customers. You want a single publishing endpoint for all customer events, and each customer must be able to subscribe only to its own events. What should you use?',
    options: ['One custom topic with an advanced filter for each customer\'s subscription', 'A system topic on each customer\'s storage account, scoped by RBAC', 'An event domain with one domain topic per customer, scoped by RBAC', 'A Service Bus topic with one SQL-filtered subscription per customer'],
    answers: [2],
    explanation: 'An event domain is a single publishing endpoint for thousands of topics. You scope RBAC roles such as EventGrid EventSubscription Contributor to each domain topic. With one shared custom topic, any subscriber could see every customer\'s events.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-domains',
  },
  {
    id: 'eg-namespace-pull', skill: 'eventgrid', topic: 'Namespaces',
    q: 'An on-premises consumer has no public HTTPS endpoint. It must read application events at its own pace, for example in a nightly batch. Which Event Grid option should you use?',
    options: ['A custom topic with a webhook subscription and batching enabled', 'A system topic with an Azure Storage queue event handler', 'A domain topic with a push subscription and a long retry policy', 'A namespace topic with a queue event subscription (pull delivery)'],
    answers: [3],
    explanation: 'Namespace topics support pull delivery. The consumer connects to Event Grid and receives events using queue-like semantics, at a time it chooses. Webhook delivery requires a reachable HTTPS endpoint.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/pull-delivery-overview',
  },
  {
    id: 'eg-pull-ack', skill: 'eventgrid', topic: 'Namespaces',
    q: 'The following code consumes events from an Event Grid namespace topic. After `process` succeeds, the event must be deleted so it isn\'t redelivered. Which line should replace the comment?',
    code: `consumer = EventGridConsumerClient(
    endpoint, DefaultAzureCredential(),
    namespace_topic="orders", subscription="fulfilment",
)
details = consumer.receive(max_events=10, max_wait_time=30)
for d in details:
  process(d.event)
  # settle the event here`,
    options: ['`consumer.release(lock_tokens=[d.broker_properties.lock_token])`', '`consumer.reject(lock_tokens=[d.broker_properties.lock_token])`', '`consumer.acknowledge(lock_tokens=[d.broker_properties.lock_token])`', '`consumer.renew_locks(lock_tokens=[d.broker_properties.lock_token])`'],
    answers: [2],
    explanation: 'Acknowledge tells Event Grid to delete the event from that event subscription. Release returns the event for redelivery. Reject dead-letters the event if a dead-letter destination exists, and otherwise drops it.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/pull-delivery-overview',
  },
  {
    id: 'eg-pull-reject', skill: 'eventgrid', topic: 'Namespaces',
    q: 'A pull-delivery consumer receives an event whose payload is malformed and can never be parsed. The event should go to the dead-letter destination if one is configured. Which operation should the consumer call?',
    options: ['Release', 'Reject', 'Acknowledge', 'Renew lock'],
    answers: [1],
    explanation: 'Reject is for events that can\'t be processed because of a lasting condition. They are dead-lettered if a dead-letter destination exists, and otherwise dropped. Release would make the same broken event available again.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/pull-delivery-overview',
  },
  {
    id: 'eg-namespace-schema', skill: 'eventgrid', topic: 'Namespaces',
    q: 'The following code publishes to an Event Grid namespace topic, and every call fails. What should you change?',
    code: `from azure.eventgrid import EventGridPublisherClient, EventGridEvent

client = EventGridPublisherClient(
    endpoint, DefaultAzureCredential(), namespace_topic="orders"
)
client.send(EventGridEvent(
    subject="orders/1001",
    event_type="Contoso.Order.Created",
    data={"orderId": 1001},
    data_version="1.0",
))`,
    options: ['Remove `namespace_topic` from the client constructor', 'Send a `CloudEvent` from `azure.core.messaging` instead of an `EventGridEvent`', 'Use `AzureKeyCredential`, because namespaces don\'t support Microsoft Entra ID', 'Call `client.send()` once per property of `data`'],
    answers: [1],
    explanation: 'Namespace topics accept only CloudEvents 1.0. Removing `namespace_topic` would make the client target an Event Grid Basic resource, which is the wrong resource type here.',
    link: 'https://learn.microsoft.com/en-us/python/api/overview/azure/eventgrid-readme?view=azure-python',
  },
  {
    id: 'eg-publisher-rbac', skill: 'eventgrid', topic: 'Security',
    q: 'A container app publishes to a custom topic with the following code, using its managed identity. Publishing fails with HTTP 403. What should you do?',
    code: `from azure.core.messaging import CloudEvent
from azure.eventgrid import EventGridPublisherClient
from azure.identity import DefaultAzureCredential

client = EventGridPublisherClient(
    "https://docs.westeurope-1.eventgrid.azure.net/api/events",
    DefaultAzureCredential(),
)
client.send([CloudEvent(type="Contoso.Doc.Indexed",
                        source="/indexer", data={"id": 42})])`,
    options: ['Assign the EventGrid Data Sender role on the topic to the managed identity', 'Assign the EventGrid EventSubscription Contributor role to the managed identity', 'Replace `DefaultAzureCredential` with the `aeg-sas-key` header', 'Change the topic input schema to Event Grid schema'],
    answers: [0],
    explanation: 'Microsoft Entra publishing requires the `Microsoft.EventGrid/events/send/action` permission, which the EventGrid Data Sender role grants. EventSubscription Contributor manages subscriptions and can\'t publish, and keys are less secure than managed identity.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/authenticate-with-microsoft-entra-id',
  },
  {
    id: 'eg-filter-subject', skill: 'eventgrid', topic: 'Filtering',
    q: 'An event subscription on a storage account should fire only for `.pdf` blobs in the `docs` container. Which filter settings should you use?',
    options: ['An advanced filter `StringContains` on `data.url` with the values `docs` and `.pdf`', 'Included event type `Microsoft.Storage.BlobDeleted` only', '`subjectBeginsWith` = `/blobServices/default/containers/docs/` and `subjectEndsWith` = `.pdf`', '`subjectBeginsWith` = `/blobServices/default/containers/` and `subjectEndsWith` = `docs/*.pdf`'],
    answers: [2],
    explanation: 'Blob event subjects use the format `/blobServices/default/containers/<container>/blobs/<path>`, so a prefix and suffix filter scopes events to the container and extension. `subjectEndsWith` is a literal suffix match, so `docs/*.pdf` would only match subjects ending in exactly that text.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-filtering',
  },
  {
    id: 'eg-advanced-filter', skill: 'eventgrid', topic: 'Filtering',
    q: 'An event subscription has the following advanced filters. Which event is delivered?',
    code: `"advancedFilters": [
  {
    "operatorType": "StringIn",
    "key": "data.region",
    "values": ["EU", "NO"]
  },
  {
    "operatorType": "NumberGreaterThan",
    "key": "data.amount",
    "value": 1000
  }
]`,
    options: ['`{"region": "US", "amount": 5000}`', '`{"region": "eu", "amount": 1500}`', '`{"region": "NO", "amount": 1000}`', '`{"region": "EU"}`'],
    answers: [1],
    explanation: 'Values within one filter are ORed, separate filters are ANDed, and string comparisons are case-insensitive, so `eu` with 1500 matches. 1000 isn\'t greater than 1000, and a missing `amount` key doesn\'t match `NumberGreaterThan`.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-filtering',
  },
  {
    id: 'eg-filter-missing-key', skill: 'eventgrid', topic: 'Filtering',
    q: 'An event subscription has only the following advanced filter. A publisher sends an event whose `data` has no `status` property. What happens?',
    code: `"advancedFilters": [
  {
    "operatorType": "StringNotIn",
    "key": "data.status",
    "values": ["test", "draft"]
  }
]`,
    options: ['The event is dropped because the key is missing', 'The event is delivered', 'The event is dead-lettered with a filter error', 'Event Grid rejects the publish request with HTTP 400'],
    answers: [1],
    explanation: 'When the key is missing, most operators evaluate to no match, but `StringNotIn` and `NumberNotIn` evaluate to a match. Add `IsNotNull` on the key if events without it should be excluded.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-filtering',
  },
  {
    id: 'eg-retry-policy', skill: 'eventgrid', topic: 'Retry and dead-lettering',
    q: 'You create an event subscription with the following command. The endpoint is down for 3 hours. When does Event Grid stop retrying an event and dead-letter it?',
    code: `az eventgrid event-subscription create \\
  --source-resource-id $topicid \\
  --name orders-to-api \\
  --endpoint https://api.contoso.com/events \\
  --event-ttl 30 \\
  --max-delivery-attempts 10 \\
  --deadletter-endpoint $storageid/blobServices/default/containers/deadletters`,
    options: ['After 10 delivery attempts, because attempts take priority', 'After 24 hours, the default event TTL', 'Never, because retries continue while a dead-letter endpoint exists', 'After about 30 minutes, because the TTL is reached before the 10th attempt'],
    answers: [3],
    explanation: 'Event Grid stops at whichever limit is reached first. Because of the exponential backoff schedule, only about six attempts fit into 30 minutes, so the TTL ends delivery first. The retry schedule itself can\'t be configured.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/manage-event-delivery',
  },
  {
    id: 'eg-retry-dlq', skill: 'eventgrid', topic: 'Retry and dead-lettering',
    q: 'Your webhook was down for two days, and events published during the outage were lost. What should you configure so undelivered events are kept for later processing?',
    options: ['A higher `--max-delivery-attempts` value on the event subscription', 'A dead-letter Blob Storage container on the event subscription', 'A longer delivery timeout configured on the webhook endpoint', 'Batching with a larger preferred batch size on the subscription'],
    answers: [1],
    explanation: 'By default Event Grid retries for up to 30 attempts or 24 hours, then drops the event. Both limits are maximums, so raising attempts can\'t cover a two-day outage. With dead-lettering configured, undelivered events are written to a blob container.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry',
  },
  {
    id: 'eg-no-retry-400', skill: 'eventgrid', topic: 'Retry and dead-lettering',
    q: 'A webhook handler returns HTTP 400 whenever its database is temporarily unavailable. You notice that these events are never retried. What should you do?',
    options: ['Return a 5xx status code such as 503 for transient failures', 'Increase the event subscription\'s max delivery attempts to 30', 'Return HTTP 202 so that Event Grid retries later', 'Enable batching on the event subscription'],
    answers: [0],
    explanation: 'Event Grid doesn\'t retry 400 (Bad Request) or 413 responses and dead-letters them immediately when dead-lettering is configured. Transient failures should return a retryable code such as 503. A 202 counts as success, so the event would be lost.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry',
  },
  {
    id: 'eg-batching', skill: 'eventgrid', topic: 'Delivery',
    q: 'A high-volume webhook receives thousands of events per minute, one HTTP request per event. You need to reduce the number of HTTP requests. What should you configure on the event subscription?',
    options: ['Set `--max-events-per-batch` and a preferred batch size', 'Set `--event-ttl` to 1 and `--max-delivery-attempts` to 1', 'Set `--event-delivery-schema` to `cloudeventschemav1_0`', 'Add a custom delivery header that requests compression'],
    answers: [0],
    explanation: 'Batching is off by default. With batching enabled, Event Grid sends up to `max-events-per-batch` events per request, and a batch succeeds or fails as a whole. The schema and TTL don\'t change the number of requests.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry',
  },
  {
    id: 'eg-idempotent', skill: 'eventgrid', topic: 'Delivery',
    q: 'Which delivery guarantee does Event Grid provide, and what does it mean for event handlers?',
    options: ['Exactly once, so handlers need no special handling', 'At most once, so handlers must poll for missed events', 'At least once, so handlers should be idempotent', 'Ordered delivery, so handlers can rely on the event sequence'],
    answers: [2],
    explanation: 'Event Grid can deliver an event more than once and doesn\'t guarantee order. Handlers should therefore be idempotent, for example by deduplicating on the event `id`.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/delivery-and-retry',
  },
  {
    id: 'eg-handlers', skill: 'eventgrid', topic: 'Event handlers',
    q: 'Events from a custom topic must be buffered durably so that a back-end worker can process them later. Which two can you configure directly as the event subscription\'s handler? (Choose two.)',
    options: ['An Azure Cosmos DB container', 'A Service Bus queue', 'An Azure SQL Database table', 'An Azure Storage queue'],
    answers: [1, 3],
    explanation: 'Supported handlers include webhooks, Azure Functions, Event Hubs, Service Bus queues and topics, Relay hybrid connections, Storage queues and namespace topics. Cosmos DB and SQL need code, such as a function, in between.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-handlers',
  },
  {
    id: 'eg-validation', skill: 'eventgrid', topic: 'Webhook validation',
    q: 'You create an event subscription (Event Grid schema) to your own webhook, and subscription creation fails. What must the endpoint do?',
    options: ['Return HTTP 202 Accepted to the first `SubscriptionValidationEvent`', 'Present a self-signed client certificate during the TLS handshake', 'Return the topic\'s `aeg-sas-key` value in the response body', 'Return the `validationCode` from the `SubscriptionValidationEvent`'],
    answers: [3],
    explanation: 'Event Grid proves endpoint ownership with a validation handshake. The endpoint returns HTTP 200 with `validationResponse` set to the code, or a GET request is sent to the `validationUrl` within 10 minutes. A 202 response isn\'t accepted for validation.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema',
  },
  {
    id: 'eg-validation-code', skill: 'eventgrid', topic: 'Webhook validation',
    q: 'You implement an Event Grid webhook (Event Grid schema) as an HTTP-triggered Python function. Which statement should replace the comment so that subscription validation succeeds?',
    code: `def main(req: func.HttpRequest) -> func.HttpResponse:
  events = req.get_json()
  if req.headers.get("aeg-event-type") == "SubscriptionValidation":
    code = events[0]["data"]["validationCode"]
    # return the validation response here
  for e in events:
    handle(e)
  return func.HttpResponse(status_code=200)`,
    options: ['`return func.HttpResponse(json.dumps({"validationCode": code}), status_code=202)`', '`return func.HttpResponse(json.dumps({"validationResponse": code}), status_code=200)`', '`return func.HttpResponse(events[0]["data"]["validationUrl"], status_code=302)`', '`return func.HttpResponse(status_code=204)`'],
    answers: [1],
    explanation: 'The endpoint must return HTTP 200 with a JSON body whose `validationResponse` property holds the received code. A 202 isn\'t accepted, and the `validationUrl` is for a manual GET, not something to return to Event Grid.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema',
  },
  {
    id: 'eg-auto-validation', skill: 'eventgrid', topic: 'Webhook validation',
    q: 'Which two event handlers complete the Event Grid subscription validation handshake automatically, without code that you write? (Choose two.)',
    options: ['An Azure Function that uses the Event Grid trigger', 'An Azure Function that uses an HTTP trigger', 'An Azure Logic Apps workflow with the Event Grid trigger', 'An ASP.NET Core API hosted on Azure App Service'],
    answers: [0, 2],
    explanation: 'Logic Apps, Azure Automation and the Functions Event Grid trigger handle validation for you. An HTTP-triggered function or your own web API must implement the `SubscriptionValidationEvent` handshake.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-event-grid-events-schema',
  },
  {
    id: 'eg-cloudevents-validation', skill: 'eventgrid', topic: 'Webhook validation',
    q: 'An event subscription delivers events to your webhook in the CloudEvents 1.0 schema. How does Event Grid validate the endpoint?',
    options: ['It sends an HTTP OPTIONS request and expects a `WebHook-Allowed-Origin` header', 'It POSTs a `SubscriptionValidationEvent` and expects `validationResponse` in the reply', 'It requires a client certificate issued by Microsoft Entra ID for the endpoint', 'It skips validation because CloudEvents endpoints authenticate with Entra ID'],
    answers: [0],
    explanation: 'With the CloudEvents output schema, Event Grid uses the CloudEvents v1.0 abuse-protection handshake: an HTTP OPTIONS request with a `WebHook-Request-Origin` header, answered with `WebHook-Allowed-Origin`, instead of the validation event. The `SubscriptionValidationEvent` flow is for the Event Grid schema.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/end-point-validation-cloud-events-schema',
  },
  {
    id: 'eg-schema-mapping', skill: 'eventgrid', topic: 'Event schemas',
    q: 'A custom topic was created with the CloudEvents 1.0 input schema. A legacy subscriber can only parse the Event Grid event schema. What is true?',
    options: ['Set the subscription\'s delivery schema to Event Grid schema to convert events', 'Add an advanced filter on `specversion` to deliver only Event Grid events', 'Event Grid can\'t convert CloudEvents input to Event Grid output schema', 'Event Grid detects the subscriber\'s schema during the validation handshake'],
    answers: [2],
    explanation: 'Event Grid can convert Event Grid input to CloudEvents output, but not the other way, because CloudEvents extension attributes have no place in the Event Grid schema. CloudEvents input supports only CloudEvents output.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/cloud-event-schema',
  },
];
