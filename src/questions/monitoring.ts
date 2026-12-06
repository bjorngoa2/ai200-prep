import type { QuestionDraft } from '../types';

const OTEL_ENABLE = 'https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-enable?tabs=python';
const OTEL_CONFIG = 'https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-configuration?tabs=python';
const OTEL_ADD_MODIFY = 'https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-add-modify?tabs=python';
const OTEL_SAMPLING = 'https://learn.microsoft.com/en-us/azure/azure-monitor/app/opentelemetry-sampling';
const PY_DISTRO = 'https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-readme';
const PY_EXPORTER = 'https://learn.microsoft.com/en-us/python/api/overview/azure/monitor-opentelemetry-exporter-readme';
const KUSTO = 'https://learn.microsoft.com/en-us/kusto/query/';

export const MONITORING: QuestionDraft[] = [
  // ---------------------------------------------------------------- opentelemetry
  {
    id: 'otel-distro',
    skill: 'opentelemetry',
    topic: 'Azure Monitor OpenTelemetry Distro',
    q: 'You are developing a Python Flask API that must send traces, metrics, and logs to Application Insights. You want automatic instrumentation of incoming HTTP requests and outgoing calls with the least amount of code. What should you do?',
    options: [
      'Install `opentelemetry-sdk` and write a custom exporter that posts spans to the Application Insights REST API.',
      'Install `azure-monitor-opentelemetry-exporter` and create a `TracerProvider` manually for each signal.',
      'Install `azure-monitor-opentelemetry` and call `configure_azure_monitor()` once at application startup.',
      'Enable Application Insights on the App Service plan and add `print()` statements for diagnostics.',
    ],
    answers: [2],
    explanation:
      'The Azure Monitor OpenTelemetry Distro bundles the SDK, Azure Monitor exporters, and instrumentations for libraries such as Flask, `requests`, and `urllib3`, so one `configure_azure_monitor()` call enables all three signals. The standalone exporter works but requires you to wire providers, processors, and instrumentations yourself.',
    link: PY_DISTRO,
  },
  {
    id: 'otel-span',
    skill: 'opentelemetry',
    topic: 'Manual spans',
    q: 'You add the following code to an instrumented Python service. Which statement describes the behavior of the span?',
    code: `from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def resize(image):
  with tracer.start_as_current_span("resize-image") as span:
    span.set_attribute("image.width", image.width)
    return do_resize(image)`,
    options: [
      'The span is created when the `with` block is entered, but it stays open until you call `span.end()` explicitly before `return`.',
      'The span starts and becomes the current span when the `with` block is entered, and it ends automatically when the block exits.',
      'The span is buffered and exported only if `do_resize` raises an exception, because successful spans are dropped by default.',
      'The span always starts a new root trace unrelated to the incoming request, because `start_as_current_span` ignores the active context.',
    ],
    answers: [1],
    explanation:
      '`start_as_current_span` used as a context manager starts the span, sets it as the current span so that child spans and instrumented calls are parented to it, and ends it when the block exits. If a request span is already active, the new span becomes its child instead of starting a new trace.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-propagation',
    skill: 'opentelemetry',
    topic: 'Context propagation',
    q: 'Two Python microservices are instrumented with OpenTelemetry. Service A calls service B over HTTP by using the instrumented `requests` library. How does service B learn which trace and parent span the incoming request belongs to?',
    options: [
      'Both services query the Application Insights API for the most recent operation ID.',
      'Service A writes the trace ID to a shared Azure Storage table that service B reads.',
      'Service B generates a new trace ID and Application Insights correlates the calls by timestamp.',
      'Service A injects a W3C Trace Context `traceparent` header that service B extracts.',
    ],
    answers: [3],
    explanation:
      'OpenTelemetry propagates context in-band by using the W3C Trace Context `traceparent` (and optional `tracestate`) header, which carries the trace ID and parent span ID. Timestamp-based correlation does not exist; without propagation, service B would start a separate trace.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-functions/opentelemetry-howto?tabs=app-insights&pivots=programming-language-python',
  },
  {
    id: 'otel-cloud-role',
    skill: 'opentelemetry',
    topic: 'Cloud role name',
    q: 'Several Python services send telemetry to the same Application Insights resource, but Application Map does not show them as separate, meaningfully named nodes. You need to set the cloud role name for each service. What should you configure?',
    options: [
      'The `service.name` resource attribute (optionally with `service.namespace`), for example by using `OTEL_SERVICE_NAME` or `OTEL_RESOURCE_ATTRIBUTES`.',
      'A span attribute named `cloud_RoleName` that you set on every span the service creates, for example in a custom span processor.',
      'A separate connection string for each service, each with its own `IngestionEndpoint` value but pointing to the same resource.',
      'The `logger_name` parameter of `configure_azure_monitor()`, set to the service name so that each named logger maps to its own role node.',
    ],
    answers: [0],
    explanation:
      'Cloud role name is derived from the `service.namespace` and `service.name` resource attributes (falling back to `service.name`), and cloud role instance comes from `service.instance.id`. Resource attributes describe the whole process, so setting a span attribute per span is not the supported mechanism.',
    link: OTEL_CONFIG,
  },
  {
    id: 'otel-trace-def',
    skill: 'opentelemetry',
    topic: 'Traces and spans',
    q: 'In OpenTelemetry, how is a trace related to spans?',
    options: [
      'A trace is a single log record that captures the duration and result code of one HTTP request handled by a service.',
      'A span is a group of traces that share the same service name.',
      'A trace is a directed acyclic graph of spans, where each span represents a single operation within the trace.',
      'A trace and a span are synonyms; different language SDKs simply use different names for the same timed operation.',
    ],
    answers: [2],
    explanation:
      'A trace represents the end-to-end path of a request and is made of spans connected by parent/child relationships; each span is one timed operation such as an HTTP call or a database query. Spans are the building blocks of traces, not the other way around.',
    link: PY_EXPORTER,
  },
  {
    id: 'otel-sampling',
    skill: 'opentelemetry',
    topic: 'Sampling',
    q: 'A Python app uses the Azure Monitor OpenTelemetry Distro. You need to keep about 10 percent of traces while preserving complete end-to-end traces. Which two configurations achieve this? (Choose two.)',
    options: [
      'Configure ingestion sampling at 10 percent on the Application Insights resource.',
      'Call `configure_azure_monitor(sampling_ratio=0.1)`.',
      'Set `OTEL_TRACES_SAMPLER=microsoft.fixed_percentage` and `OTEL_TRACES_SAMPLER_ARG=0.1`.',
      'Call `configure_azure_monitor(traces_per_second=0.1)`.',
    ],
    answers: [1, 2],
    explanation:
      'Fixed-percentage sampling can be set with `sampling_ratio` or with the `microsoft.fixed_percentage` sampler and a ratio argument; it makes the decision per trace so traces stay complete. Ingestion sampling is not recommended because it can produce broken traces, and `traces_per_second` configures rate-limited sampling instead of a percentage.',
    link: OTEL_SAMPLING,
  },
  {
    id: 'otel-span-kind-server',
    skill: 'opentelemetry',
    topic: 'Span kind',
    q: 'A worker processes queue messages and creates the following span. In Application Insights the spans appear in the `dependencies` table with type `InProc`, but you need each message to appear as an operation in the `requests` table. What should you change?',
    code: `from opentelemetry import trace

tracer = trace.get_tracer(__name__)

def process_message(msg):
  with tracer.start_as_current_span("process-order") as span:
    handle(msg)`,
    options: [
      'Add `span.set_attribute("type", "Request")` inside the `with` block.',
      'Pass `kind=SpanKind.INTERNAL` to `start_as_current_span`.',
      'Replace `start_as_current_span` with `start_span` so the span has no parent.',
      'Pass `kind=SpanKind.SERVER` to `start_as_current_span`.',
    ],
    answers: [3],
    explanation:
      'Custom spans default to an internal kind and are stored as `InProc` dependencies; for background jobs that are not captured by autoinstrumentation, Microsoft recommends `SpanKind.SERVER` so the span lands in the `requests` table. `SpanKind.INTERNAL` is effectively the default and keeps the span as a dependency.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-record-exception',
    skill: 'opentelemetry',
    topic: 'Recording exceptions',
    q: 'Why does the following code call `span.record_exception(ex)` explicitly?',
    code: `with tracer.start_as_current_span("charge-card", record_exception=False) as span:
  try:
    gateway.charge(order)
  except PaymentError as ex:
    span.record_exception(ex)
    raise`,
    options: [
      'Because `record_exception=False` disables automatic exception recording, so the exception must be recorded manually to be attached to the span.',
      'Because OpenTelemetry never records exceptions on spans by itself, even when they propagate out of a `with` block, unless `record_exception` is called.',
      'Because `record_exception` converts the span into a request in Application Insights so that the failure appears in the Failures view.',
      'Because re-raising the exception would otherwise end the trace immediately, and the span processor would drop the spans without exporting them.',
    ],
    answers: [0],
    explanation:
      'By default, an exception that escapes a `start_as_current_span` block is recorded on the span automatically; setting `record_exception=False` turns that off so you control what is recorded with `span.record_exception`. Recorded exceptions appear as exception telemetry, but they do not change the span kind or table.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-span-processor',
    skill: 'opentelemetry',
    topic: 'Span processors',
    q: 'You need every span emitted by a Python app to carry a `tenant.id` attribute so it appears in `customDimensions`. You write a span processor. Which argument completes the `configure_azure_monitor` call?',
    code: `from opentelemetry.sdk.trace import SpanProcessor

class TenantProcessor(SpanProcessor):
  def on_start(self, span, parent_context=None):
    span.set_attribute("tenant.id", get_tenant())

configure_azure_monitor(
  connection_string=conn,
  ____,
)`,
    options: [
      '`log_record_processors=[TenantProcessor()]`',
      '`instrumentation_options={"tenant": TenantProcessor()}`',
      '`span_processors=[TenantProcessor()]`',
      '`resource=TenantProcessor()`',
    ],
    answers: [2],
    explanation:
      'Custom span processors are registered through the `span_processors` list, and `on_start` runs for every span so attributes added there become `customDimensions` on requests and dependencies. `log_record_processors` applies to log records, not spans.',
    link: PY_DISTRO,
  },
  {
    id: 'otel-disable-instrumentation',
    skill: 'opentelemetry',
    topic: 'Instrumentation options',
    q: 'A Python app uses `configure_azure_monitor()`. You need to stop collecting telemetry from the bundled Flask instrumentation while keeping the other instrumentations. Which two actions achieve this? (Choose two.)',
    options: [
      'Uninstall the `azure-monitor-opentelemetry` package and reinstall it without Flask.',
      'Pass `instrumentation_options={"flask": {"enabled": False}}` to `configure_azure_monitor()`.',
      'Set `OTEL_TRACES_EXPORTER` to `None`.',
      'Set the `OTEL_PYTHON_DISABLED_INSTRUMENTATIONS` environment variable to `flask`.',
    ],
    answers: [1, 3],
    explanation:
      'Individual bundled instrumentations can be turned off with `instrumentation_options` or with the comma-separated `OTEL_PYTHON_DISABLED_INSTRUMENTATIONS` variable. Setting `OTEL_TRACES_EXPORTER` to `None` disables all trace export, not just Flask.',
    link: PY_DISTRO,
  },
  {
    id: 'otel-logger-name',
    skill: 'opentelemetry',
    topic: 'Log collection',
    q: 'After enabling the Azure Monitor OpenTelemetry Distro, the `traces` table fills with log records from third-party libraries and the Azure SDK. You want only records from your application logger `orders` to be collected. What should you do?',
    options: [
      'Set `sampling_ratio=0.1` so that only about 10 percent of log records from all loggers are exported to Application Insights.',
      'Pass `logger_name="orders"` to `configure_azure_monitor()` and log by using `logging.getLogger("orders")`.',
      'Set `enable_live_metrics=False` to stop forwarding Azure SDK logs.',
      'Keep collecting all records and filter out the unwanted loggers in a KQL query on the `traces` table when you read the data.',
    ],
    answers: [1],
    explanation:
      'The `logger_name` option (or `PYTHON_APPLICATIONINSIGHTS_LOGGER_NAME`) scopes log collection to a named logger and its children, which avoids collecting unrelated logs. Filtering in KQL hides records but you still pay to ingest them.',
    link: PY_DISTRO,
  },
  {
    id: 'otel-live-metrics',
    skill: 'opentelemetry',
    topic: 'Live Metrics',
    q: 'A Python app calls `configure_azure_monitor()` with only a connection string. Security review requires that Live Metrics is not used. What should you do?',
    options: [
      'Pass `enable_live_metrics=False` to `configure_azure_monitor()`, because Live Metrics is enabled by default.',
      'Do nothing, because Live Metrics stays disabled unless you explicitly pass `enable_live_metrics=True` at startup.',
      'Set `OTEL_METRICS_EXPORTER` to `None`.',
      'Remove the Monitoring Metrics Publisher role from the app identity so that the Live Metrics stream cannot authenticate.',
    ],
    answers: [0],
    explanation:
      'In the Azure Monitor OpenTelemetry Distro for Python, `enable_live_metrics` defaults to `True`, so you must explicitly set it to `False`. Disabling the metrics exporter stops standard metric export, which is a different feature.',
    link: PY_DISTRO,
  },
  {
    id: 'otel-sampling-env',
    skill: 'opentelemetry',
    topic: 'Sampling configuration precedence',
    q: 'A container runs a Python app with the following environment variables and startup code. What sampling behavior should you expect?',
    code: `# Environment variables
OTEL_TRACES_SAMPLER=microsoft.fixed_percentage
OTEL_TRACES_SAMPLER_ARG=0.25

# app.py
configure_azure_monitor(sampling_ratio=1.0)`,
    options: [
      'All traces are kept because the code-level `sampling_ratio` overrides environment variables.',
      'At most 25 traces per second are kept.',
      'Sampling is disabled because the two settings conflict.',
      'About 25 percent of traces are kept because environment-variable sampling settings take precedence.',
    ],
    answers: [3],
    explanation:
      'Sampling configured through `OTEL_TRACES_SAMPLER` and `OTEL_TRACES_SAMPLER_ARG` takes precedence over the `sampling_ratio` argument, and for `microsoft.fixed_percentage` the argument is a ratio, so 0.25 means about 25 percent. A traces-per-second limit applies only to `microsoft.rate_limited`.',
    link: OTEL_SAMPLING,
  },
  {
    id: 'otel-metrics-not-sampled',
    skill: 'opentelemetry',
    topic: 'Sampling and alerting',
    q: 'You enabled trace sampling in an app that uses Azure Monitor OpenTelemetry. You need an alert on request rate that is not distorted by sampling. What should you base the alert on?',
    options: [
      'A log search alert that runs `count()` on the `requests` table.',
      'A log search alert on the `traces` table, because logs are never sampled.',
      'Metrics, because OpenTelemetry metrics are not affected by trace sampling.',
      'An activity log alert on the Application Insights resource.',
    ],
    answers: [2],
    explanation:
      'Sampling applies to traces (and optionally to correlated logs) but metrics are never sampled, so Microsoft recommends alerting on metrics. A raw `count()` over sampled requests undercounts unless you account for `itemCount`.',
    link: OTEL_SAMPLING,
  },
  {
    id: 'otel-histogram',
    skill: 'opentelemetry',
    topic: 'Metric instruments',
    q: 'You need to report checkout latency so that Azure Monitor can show minimum, maximum, and average values. Which line completes the code?',
    code: `from opentelemetry import metrics

meter = metrics.get_meter_provider().get_meter("checkout")
latency = ____

def on_request_done(ms):
  latency.record(ms, {"route": "/pay"})`,
    options: [
      '`meter.create_counter("checkout.latency")`',
      '`meter.create_histogram("checkout.latency")`',
      '`meter.create_up_down_counter("checkout.latency")`',
      '`meter.create_observable_gauge("checkout.latency")`',
    ],
    answers: [1],
    explanation:
      'A histogram records individual measurements with `record()`, and Azure Monitor aggregates it into min, max, average, sum, and count. Counters use `add()` and are aggregated only as a sum.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-observable-gauge',
    skill: 'opentelemetry',
    topic: 'Metric instruments',
    q: 'You need to report the current length of an in-memory work queue. The value should be read periodically by the SDK rather than pushed on every change. Which OpenTelemetry instrument should you use?',
    options: [
      'An asynchronous (observable) gauge created with `create_observable_gauge` and a callback that yields an `Observation`.',
      'A counter created with `create_counter`, incremented with `add()` whenever an item is enqueued and reported at each export interval.',
      'A histogram created with `create_histogram`, recording the current queue length with `record()` every time an item is dequeued.',
      'A span attribute named `queue.length`, set on every request span by a custom span processor that reads the queue in `on_start`.',
    ],
    answers: [0],
    explanation:
      'Observable instruments use callbacks that the SDK invokes at each collection, which suits sampling a current value such as queue length; Azure Monitor aggregates an asynchronous gauge as an average. A counter only ever increases, so it cannot represent a value that goes down.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-manual-exporter',
    skill: 'opentelemetry',
    topic: 'Azure Monitor exporter',
    q: 'You use the standalone Azure Monitor exporter instead of the distro. The script runs, but no spans arrive in Application Insights. Which line must you add after the tracer provider is set?',
    code: `from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from azure.monitor.opentelemetry.exporter import AzureMonitorTraceExporter

exporter = AzureMonitorTraceExporter(connection_string=conn)
trace.set_tracer_provider(TracerProvider())
tracer = trace.get_tracer(__name__)

with tracer.start_as_current_span("hello"):
  print("Hello, World!")`,
    options: [
      '`exporter.export(trace.get_tracer_provider().get_tracer(__name__))`',
      '`trace.set_tracer_provider(TracerProvider(exporter=BatchSpanProcessor(exporter)))`',
      '`tracer.add_span_processor(BatchSpanProcessor(exporter, schedule_delay_millis=5000))`',
      '`trace.get_tracer_provider().add_span_processor(BatchSpanProcessor(exporter))`',
    ],
    answers: [3],
    explanation:
      'An exporter only receives spans when it is attached to the tracer provider through a span processor, typically `BatchSpanProcessor`. The exporter is not a tracer provider argument, and tracers have no `add_span_processor` method; processors are added to the provider.',
    link: PY_EXPORTER,
  },
  {
    id: 'otel-community-instrumentation',
    skill: 'opentelemetry',
    topic: 'Instrumentation libraries',
    q: 'A Python app is instrumented with an Azure Monitor OpenTelemetry distro. Calls made through SQLAlchemy do not appear as dependencies. What should you do?',
    options: [
      'Pass `instrumentation_options={"sqlalchemy": {"enabled": True}}` to turn on the SQLAlchemy instrumentation that ships with the distro.',
      'Set `OTEL_PYTHON_DISABLED_INSTRUMENTATIONS` to an empty string so the distro stops skipping its built-in SQLAlchemy instrumentation.',
      'Install the community `opentelemetry-instrumentation-sqlalchemy` package and call `SQLAlchemyInstrumentor().instrument(engine=engine)`.',
      'Initialize the Microsoft OpenTelemetry Distro alongside the current distro so that each one instruments a different set of libraries.',
    ],
    answers: [2],
    explanation:
      'SQLAlchemy is not one of the instrumentations bundled with the distro, so you add the OpenTelemetry community instrumentation library and enable it yourself. You should not manually instrument libraries the distro already instruments or initialize two distros, because duplicate instrumentation is unsupported.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-functions-extract',
    skill: 'opentelemetry',
    topic: 'Azure Functions trace context',
    q: 'In a Python Azure Function, custom spans are not connected to the trace started by the Functions host. Which argument completes the code so the span joins the incoming trace?',
    code: `from opentelemetry.propagate import extract

def main(req, context):
  carrier = {
    "traceparent": context.trace_context.Traceparent,
    "tracestate": context.trace_context.Tracestate,
  }
  with tracer.start_as_current_span("work", ____):
    process(req)`,
    options: [
      '`links=carrier`',
      '`context=extract(carrier)`',
      '`attributes=carrier`',
      '`kind=extract(carrier)`',
    ],
    answers: [1],
    explanation:
      '`extract` turns the `traceparent` and `tracestate` values into an OpenTelemetry context, and passing it as `context` makes the new span a child of the host span. Putting the carrier in `attributes` only stores strings on a span that still starts a new trace.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-functions/opentelemetry-howto?tabs=app-insights&pivots=programming-language-python',
  },
  {
    id: 'otel-custom-event',
    skill: 'opentelemetry',
    topic: 'Custom events',
    q: 'A Python app uses the Azure Monitor OpenTelemetry Distro and runs the following code. In which Application Insights table does the record appear?',
    code: `import logging

logger = logging.getLogger(__name__)

logger.warning(
  "Checkout completed",
  extra={"microsoft.custom_event.name": "CheckoutCompleted"},
)`,
    options: [
      '`customEvents` (`AppEvents` in Log Analytics)',
      '`traces` (`AppTraces` in Log Analytics)',
      '`customMetrics` (`AppMetrics` in Log Analytics)',
      '`exceptions` (`AppExceptions` in Log Analytics)',
    ],
    answers: [0],
    explanation:
      'A log record that carries the `microsoft.custom_event.name` attribute is exported as a custom event. Without that attribute, a Python logging record is stored in the `traces` table.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-entra-auth',
    skill: 'opentelemetry',
    topic: 'Microsoft Entra authentication',
    q: 'You disable local authentication on an Application Insights resource so that only Microsoft Entra authenticated telemetry is accepted. A Python app running in Azure Container Apps uses `configure_azure_monitor()` and a user-assigned managed identity. What should you do?',
    options: [
      'Remove the connection string, set only the instrumentation key, and assign the Monitoring Contributor role to the managed identity.',
      'Assign the Reader role to the identity on the resource and keep sending telemetry with only `APPLICATIONINSIGHTS_CONNECTION_STRING` set.',
      'Assign the Contributor role to the identity and pass its client ID in `OTEL_RESOURCE_ATTRIBUTES` as an `azure.client_id` attribute.',
      'Assign the Monitoring Metrics Publisher role to the identity and pass `credential=ManagedIdentityCredential(client_id=...)` to `configure_azure_monitor()`.',
    ],
    answers: [3],
    explanation:
      'With Entra-based ingestion, the distro uses an `azure-identity` credential (still with the connection string) and the identity needs the Monitoring Metrics Publisher role on the resource, which publishes all telemetry despite its name. Reader grants no ingestion rights.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/app/azure-ad-authentication?tabs=python',
  },
  {
    id: 'otel-traceparent-ids',
    skill: 'opentelemetry',
    topic: 'W3C Trace Context',
    q: 'Which statement about the identifiers carried in a W3C Trace Context `traceparent` header is correct?',
    options: [
      'The trace ID changes at each service hop so that every call is unique, while the span ID stays the same for the whole request.',
      'The trace ID is a GUID that Application Insights generates at ingestion time and then writes back into the `operation_Id` field.',
      'The 16-byte trace ID is shared by every span in the trace, and the 8-byte parent ID identifies the calling span.',
      'The header carries only an 8-byte span ID, and the 16-byte trace ID is sent separately in the `tracestate` header.',
    ],
    answers: [2],
    explanation:
      'W3C Trace Context uses a 16-byte trace ID that stays constant across the distributed operation and an 8-byte span ID for the parent span, so each new span links to its caller. In Application Insights the trace ID surfaces as `operation_Id`, but it is created by the instrumented app, not at ingestion.',
    link: 'https://learn.microsoft.com/en-us/dotnet/core/diagnostics/distributed-tracing-concepts',
  },
  {
    id: 'otel-enrich-request',
    skill: 'opentelemetry',
    topic: 'Adding custom properties',
    q: 'A Flask app uses the Azure Monitor OpenTelemetry Distro. You need a `cart.size` value to appear in `customDimensions` of the request telemetry. Which two approaches work? (Choose two.)',
    options: [
      'Call `trace.get_current_span().set_attribute("cart.size", n)` inside the route handler.',
      'Log `cart.size` with `logger.info(..., extra={"cart.size": n})`.',
      'Register a custom `SpanProcessor` whose `on_start` method sets the attribute, through `span_processors`.',
      'Append `cart.size` to `OTEL_RESOURCE_ATTRIBUTES` at container startup.',
    ],
    answers: [0, 2],
    explanation:
      'Span attributes become `customDimensions` on the request or dependency, and you can set them on the current span or centrally in a span processor. Logging with `extra` adds the property to a separate `traces` record, and resource attributes describe the service rather than a per-request value.',
    link: OTEL_ADD_MODIFY,
  },
  {
    id: 'otel-microsoft-distro',
    skill: 'opentelemetry',
    topic: 'Choosing a distro',
    q: 'An existing Python service already calls `configure_azure_monitor()` from `azure-monitor-opentelemetry`. A developer adds `use_microsoft_opentelemetry(enable_azure_monitor=True)` from the newer Microsoft OpenTelemetry Distro in the same startup code. What is the best guidance?',
    options: [
      'Keep both calls so that each distro instruments a different set of libraries and the telemetry is merged in Application Insights.',
      'Use only one distro in a process; either keep `configure_azure_monitor()` or migrate fully to `use_microsoft_opentelemetry()`.',
      'Call `use_microsoft_opentelemetry()` first so that its sampler and exporters override those set by `configure_azure_monitor()`.',
      'Keep both calls but give each distro a different connection string so the duplicate telemetry lands in separate resources.',
    ],
    answers: [1],
    explanation:
      'Existing apps on the Azure Monitor OpenTelemetry Distro remain supported, and Microsoft recommends the Microsoft OpenTelemetry Distro for new apps, but the two must not be initialized together because duplicate instrumentation is unsupported. Different connection strings would still duplicate the instrumentation.',
    link: OTEL_ENABLE,
  },

  // ---------------------------------------------------------------- kql
  {
    id: 'kql-fail-hourly',
    skill: 'kql',
    topic: 'summarize with bin',
    q: 'You need to chart the number of failed requests per hour over the last day from the Application Insights `requests` table. Which query should you use?',
    options: [
      '`requests | where timestamp > ago(1d) | summarize failed = count() by success, bin(timestamp, 1d)`',
      '`requests | where timestamp > ago(1d) and success == false | project timestamp, name | take 24`',
      '`requests | where timestamp > ago(1d) and success == false | summarize count() by bin(timestamp, 1h)`',
      '`requests | summarize count() by bin(timestamp, 1h) | where timestamp > ago(1d) and success == false`',
    ],
    answers: [2],
    explanation:
      '`bin(timestamp, 1h)` groups rows into hourly buckets and `summarize count()` counts the failed rows in each. The last option fails because `success` no longer exists after `summarize` and the bin size is one day.',
    link: KUSTO + 'summarize-operator',
  },
  {
    id: 'kql-top-slow',
    skill: 'kql',
    topic: 'top',
    q: 'You need the 10 slowest requests from the last hour. Which query returns them deterministically?',
    options: [
      '`requests | where timestamp > ago(1h) | take 10`',
      '`requests | where timestamp > ago(1h) | top 10 by duration`',
      '`requests | where timestamp > ago(1h) | top 10 by duration asc`',
      '`requests | where timestamp > ago(1h) | summarize max(duration) | take 10`',
    ],
    answers: [1],
    explanation:
      '`top` sorts by the expression and returns the first N rows, and it sorts descending by default. `take` returns arbitrary rows with no ordering guarantee, and `asc` would return the fastest requests.',
    link: KUSTO + 'top-operator',
  },
  {
    id: 'kql-p95',
    skill: 'kql',
    topic: 'percentile',
    q: 'You run the following query. What is the name of the aggregated column in the result?',
    code: `requests
| where timestamp > ago(1d)
| summarize percentile(duration, 95) by bin(timestamp, 1h)`,
    options: [
      '`percentile_95_duration`',
      '`duration_percentile_95`',
      '`percentile_duration`',
      '`percentile_duration_95`',
    ],
    answers: [3],
    explanation:
      'When you do not name an aggregation, Kusto generates a name from the function and its arguments, so `percentile(duration, 95)` becomes `percentile_duration_95`. Write `P95 = percentile(duration, 95)` if you want a friendlier name.',
    link: KUSTO + 'percentiles-aggregation-function',
  },
  {
    id: 'kql-join',
    skill: 'kql',
    topic: 'join kinds',
    q: 'Several microservices log a failed request with the same `operation_Id`. The following query returns only one failed request per operation. You need every matching request and exception pair. What should you do?',
    code: `requests
| where success == false
| join (exceptions) on operation_Id
| project timestamp, cloud_RoleName, name, problemId`,
    options: [
      'Add `kind=inner` to the `join` operator.',
      'Add `kind=leftanti` to the `join` operator.',
      'Replace `join` with `union`.',
      'Add `| distinct operation_Id` before the `join`.',
    ],
    answers: [0],
    explanation:
      'The default join kind is `innerunique`, which deduplicates the left table on the join key before matching. `kind=inner` keeps all left rows, whereas `leftanti` returns only left rows without a match.',
    link: KUSTO + 'join-operator',
  },
  {
    id: 'kql-extend',
    skill: 'kql',
    topic: 'extend vs project',
    q: 'You need to add a calculated column `DurationSec = DurationMs / 1000` to `AppRequests` results while keeping all existing columns. Which operator should you use?',
    options: [
      '`project`',
      '`summarize`',
      '`extend`',
      '`parse`',
    ],
    answers: [2],
    explanation:
      '`extend` appends calculated columns and keeps every existing column. `project` also can compute columns, but it returns only the columns you list.',
    link: KUSTO + 'extend-operator',
  },
  {
    id: 'kql-workspace-table',
    skill: 'kql',
    topic: 'Workspace-based Application Insights tables',
    q: 'You query a workspace-based Application Insights resource directly from its Log Analytics workspace. Which query returns slow requests?',
    options: [
      '`requests | where duration > 1000 and timestamp > ago(1h)`',
      '`AppRequests | where DurationMs > 1000 and TimeGenerated > ago(1h)`',
      '`AppRequests | where duration > 1000 and timestamp > ago(1h)`',
      '`Requests | where DurationMs > 1000 and TimeGenerated > ago(1h)`',
    ],
    answers: [1],
    explanation:
      'In the Log Analytics workspace, request telemetry is stored in `AppRequests` with columns such as `DurationMs`, `TimeGenerated`, `Success`, and `OperationId`. The classic `requests` table with `duration` and `timestamp` is what you see when querying from the Application Insights resource.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/apprequests',
  },
  {
    id: 'kql-where-early',
    skill: 'kql',
    topic: 'Query performance',
    q: 'You need to improve the performance of a slow KQL query over a large `AppTraces` table. Which two changes follow KQL best practices? (Choose two.)',
    options: [
      'Filter on `TimeGenerated` as early as possible in the query.',
      'Move all `where` clauses after the `summarize` operator.',
      'Replace `has` with `contains` for whole-word searches.',
      'Use `has` instead of `contains` when searching for whole terms.',
    ],
    answers: [0, 3],
    explanation:
      'Filtering on the time column first reduces the data scanned, and `has` uses the term index so it is faster than the substring search done by `contains`. Filtering after `summarize` forces the engine to aggregate data you then discard.',
    link: KUSTO + 'best-practices',
  },
  {
    id: 'kql-has-contains',
    skill: 'kql',
    topic: 'has vs contains',
    q: 'The `Message` column contains the value `KustoExplorerQueryRun`. What does the following query return for that row?',
    code: `AppTraces
| where Message has "Explorer"`,
    options: [
      'No match, because `has` matches whole terms and "Explorer" is only a substring of a term.',
      'A match, because `has` performs a case-insensitive substring search anywhere inside the column value.',
      'A match, because `has` is the case-sensitive version of `contains` and the casing of "Explorer" is identical.',
      'An error, because `has` expects a parenthesized list of values, such as `("Explorer")`, rather than a string.',
    ],
    answers: [0],
    explanation:
      '`has` looks for whole indexed terms, so a substring inside `KustoExplorerQueryRun` does not match; `contains` would match because it searches substrings. Case sensitivity is controlled by the `_cs` variants, not by choosing `has` over `contains`.',
    link: KUSTO + 'datatypes-string-operators',
  },
  {
    id: 'kql-make-series',
    skill: 'kql',
    topic: 'make-series',
    q: 'The following query renders a chart of hourly requests, but hours with no requests are missing and the line interpolates across them. You need those hours to appear as zero. What should you use?',
    code: `AppRequests
| where TimeGenerated > ago(1d)
| summarize Count = count() by bin(TimeGenerated, 1h)
| render timechart`,
    options: [
      '`| summarize Count = dcount(OperationId) by bin(TimeGenerated, 1h), AppRoleName`',
      '`| make-series Count = count() default=0 on TimeGenerated from ago(1d) to now() step 1h`',
      '`| extend Count = iff(isnull(Count), 0, Count)` added after the existing `summarize`',
      '`| summarize Count = count() by bin_at(TimeGenerated, 1h, now()) | top 24 by TimeGenerated`',
    ],
    answers: [1],
    explanation:
      '`make-series` creates a value for every step in the range and fills empty bins with the `default` value. `summarize` produces no row at all for an empty bin, so an `extend` afterward has nothing to fill.',
    link: KUSTO + 'make-series-operator',
  },
  {
    id: 'kql-mv-expand',
    skill: 'kql',
    topic: 'mv-expand',
    q: 'How many rows does the following query return?',
    code: `let Orders = datatable(OrderId:string, Items:dynamic)
[
  "A1", dynamic(["pen", "ink"]),
  "B2", dynamic([])
];
Orders
| mv-expand Items`,
    options: [
      '3',
      '1',
      '4',
      '2',
    ],
    answers: [3],
    explanation:
      '`mv-expand` creates one row per array element, so `A1` yields two rows, and an empty array produces no rows, so `B2` disappears. Only a null value (not an empty array) produces a single row.',
    link: KUSTO + 'mv-expand-operator',
  },
  {
    id: 'kql-parse',
    skill: 'kql',
    topic: 'parse',
    q: 'You run the following query. What happens to rows whose `Message` does not contain the text `elapsed=`?',
    code: `AppTraces
| parse Message with * "elapsed=" ElapsedMs:long "ms" *
| project TimeGenerated, Message, ElapsedMs`,
    options: [
      'The rows are kept and `ElapsedMs` is null.',
      'The rows are removed from the result.',
      'The query fails with a parse error.',
      'The rows are kept and `ElapsedMs` is set to 0.',
    ],
    answers: [0],
    explanation:
      '`parse` keeps every input row and leaves the extracted columns null when the pattern does not match. Use `parse-where` if you want non-matching rows to be filtered out.',
    link: KUSTO + 'parse-operator',
  },
  {
    id: 'kql-let',
    skill: 'kql',
    topic: 'let statements',
    q: 'The following query returns a syntax error. What should you change?',
    code: `let threshold = 500
AppRequests
| where DurationMs > threshold`,
    options: [
      'Rename `threshold` to `$threshold`.',
      'Wrap `500` in `toscalar()`.',
      'End the `let` statement with a semicolon.',
      'Move the `let` statement after the `where` clause.',
    ],
    answers: [2],
    explanation:
      'Every `let` statement must be terminated with `;` before the query expression that uses it. `toscalar()` is for converting a tabular result into a scalar, which a literal does not need.',
    link: KUSTO + 'let-statement',
  },
  {
    id: 'kql-arg-max',
    skill: 'kql',
    topic: 'arg_max',
    q: 'You need the most recent `KubePodInventory` record (all columns) for each pod. Which query should you use?',
    options: [
      '`KubePodInventory | summarize max(TimeGenerated) by Name`',
      '`KubePodInventory | summarize arg_max(TimeGenerated, *) by Name`',
      '`KubePodInventory | top 1 by TimeGenerated`',
      '`KubePodInventory | distinct Name, TimeGenerated`',
    ],
    answers: [1],
    explanation:
      '`arg_max(TimeGenerated, *)` returns the whole row that has the latest timestamp within each group. `max(TimeGenerated)` returns only the timestamp, and `top 1` returns a single row for the whole table.',
    link: KUSTO + 'arg-max-aggregation-function',
  },
  {
    id: 'kql-dcount',
    skill: 'kql',
    topic: 'dcount',
    q: 'A dashboard runs `AppPageViews | summarize dcount(UserId)` over a large time range. Running the same query twice on unchanged data returns slightly different values. What is the reason?',
    options: [
      '`dcount` returns an estimate based on HyperLogLog, so results can vary slightly between runs.',
      '`dcount` counts duplicate values more than once when the same `UserId` appears in different data partitions.',
      'The table is sampled differently each time the query runs.',
      '`dcount` silently ignores rows where `UserId` is longer than 64 characters, and those rows vary between runs.',
    ],
    answers: [0],
    explanation:
      '`dcount` trades exactness for performance by estimating cardinality, and the estimate may differ between runs; you can raise its optional accuracy level to reduce the error. Sampling happens at collection time, not at query time.',
    link: KUSTO + 'dcount-aggregation-function',
  },
  {
    id: 'kql-take-top',
    skill: 'kql',
    topic: 'take vs top',
    q: 'A colleague uses `AppExceptions | take 20` to show the 20 newest exceptions, but the results change unpredictably and include old rows. Which query should be used instead?',
    options: [
      '`AppExceptions | limit 20`',
      '`AppExceptions | take 20 | sort by TimeGenerated desc`',
      '`AppExceptions | sample 20`',
      '`AppExceptions | top 20 by TimeGenerated desc`',
    ],
    answers: [3],
    explanation:
      '`take` (and its alias `limit`) returns an arbitrary set of rows with no ordering guarantee. `top` sorts first and then returns the first N rows; sorting after `take` only reorders the arbitrary rows.',
    link: KUSTO + 'take-operator',
  },
  {
    id: 'kql-render',
    skill: 'kql',
    topic: 'render',
    q: 'The following query fails. What is the cause?',
    code: `AppRequests
| summarize count() by bin(TimeGenerated, 5m)
| render timechart
| where count_ > 100`,
    options: [
      'The `count_` column does not exist after `summarize`.',
      '`render` must be the last operator in the query.',
      '`render timechart` requires `make-series` instead of `summarize`.',
      '`bin` cannot be used with a 5-minute interval.',
    ],
    answers: [1],
    explanation:
      '`render` only tells the client how to visualize results and must be the final operator. `count()` without a name produces a column named `count_`, so the filter itself is valid if moved before `render`.',
    link: KUSTO + 'render-operator',
  },
  {
    id: 'kql-containerlogv2',
    skill: 'kql',
    topic: 'Container insights logs',
    q: 'An AKS cluster sends container logs to Log Analytics by using the `ContainerLogV2` schema. You need error-level log entries from pods in the `checkout` namespace. Which condition completes the query?',
    code: `ContainerLogV2
| where TimeGenerated > ago(1h)
| where PodNamespace == "checkout"
| where ____
| project TimeGenerated, PodName, ContainerName, LogMessage`,
    options: [
      '`LogSource == "stderr"`',
      '`LogLevel =~ "error"`',
      '`LogMessage == "ERROR"`',
      '`SeverityLevel == 3`',
    ],
    answers: [1],
    explanation:
      '`ContainerLogV2` includes a `LogLevel` column with values such as CRITICAL, ERROR, WARNING, and INFO. `LogSource` only says whether a line came from stdout or stderr, and many apps write non-error output to stderr; `SeverityLevel` belongs to Application Insights tables.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/containerlogv2',
  },
  {
    id: 'kql-kubepod-restarts',
    skill: 'kql',
    topic: 'KubePodInventory',
    q: 'The following query fails with an error about an unknown column. What should you change?',
    code: `KubePodInventory
| where TimeGenerated > ago(1h)
| summarize Restarts = max(PodRestartCount) by PodName, Namespace
| top 5 by Restarts`,
    options: [
      'Replace `PodName` with `Name`, because `KubePodInventory` stores the pod name in the `Name` column.',
      'Replace `PodRestartCount` with `RestartCount`, because `KubePodInventory` exposes restart counts in a single column.',
      'Replace `Namespace` with `PodNamespace`, because every Container insights table uses the `Pod` prefix for it.',
      'Replace `top 5 by Restarts` with `take 5`.',
    ],
    answers: [0],
    explanation:
      'In `KubePodInventory` the pod name column is `Name` and the namespace column is `Namespace`, while `PodRestartCount` exists. `PodName` and `PodNamespace` are column names in `ContainerLogV2`, which is an easy confusion.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/kubepodinventory',
  },
  {
    id: 'kql-resource-specific',
    skill: 'kql',
    topic: 'Resource logs collection mode',
    q: 'You are configuring diagnostic settings for an Azure resource that supports both collection modes. Which two benefits does resource-specific mode provide compared to Azure diagnostics mode? (Choose two.)',
    options: [
      'All resource types share one `AzureDiagnostics` table, so one query covers every service.',
      'Each log category has its own table with a well-defined schema, which makes queries simpler.',
      'You can grant access to individual tables by using table-level RBAC.',
      'Data is retained for 93 days at no charge.',
    ],
    answers: [1, 2],
    explanation:
      'Resource-specific mode writes each category to its own table, which improves schema discovery, query simplicity, ingestion latency, and allows per-table access control. The single shared table describes the legacy Azure diagnostics mode.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/platform/resource-logs',
  },
  {
    id: 'kql-union-after-switch',
    skill: 'kql',
    topic: 'AzureDiagnostics migration',
    q: 'Yesterday you switched a resource from Azure diagnostics mode to resource-specific mode. A report must cover the last 7 days. What should you do?',
    options: [
      'Query only the new resource-specific table, because existing data is migrated automatically.',
      'Delete the diagnostic setting and re-create it to backfill the new table.',
      'Query only `AzureDiagnostics`, because the new table populates after 30 days.',
      'Use `union` to combine `AzureDiagnostics` and the new resource-specific table.',
    ],
    answers: [3],
    explanation:
      'Data that was already collected stays in `AzureDiagnostics` and is not moved, while new data goes to the resource-specific table. A `union` of both tables covers the full period during the transition.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/platform/resource-logs',
  },
  {
    id: 'kql-log-alert-violations',
    skill: 'kql',
    topic: 'Log search alerts',
    q: 'You create a log search alert rule and want it to fire only when the condition is breached in 3 out of 4 evaluation periods by using "Number of violations to trigger the alert". What must the query results include?',
    options: [
      'A `render timechart` operator at the end of the query.',
      'A column named `AlertSeverity`.',
      'A datetime column.',
      'At least six dimension columns.',
    ],
    answers: [2],
    explanation:
      'The number-of-violations setting needs a datetime column in the results so the service can evaluate violations across time periods. Dimensions are optional and limited to six, not required.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-create-log-alert-rule',
  },
  {
    id: 'kql-metric-vs-log-alert',
    skill: 'kql',
    topic: 'Metric vs log alerts',
    q: 'You need an alert when more than five exceptions whose `customDimensions` contain a specific `tenantId` occur within 10 minutes. Which alert type should you use?',
    options: [
      'A metric alert on the Application Insights exceptions metric, split by a `tenantId` dimension.',
      'A log search alert that runs a KQL query against the exception data.',
      'An activity log alert on the Application Insights resource that filters on exception events.',
      'A smart detection rule for exceptions.',
    ],
    answers: [1],
    explanation:
      'Log search alerts run KQL, so they can filter on arbitrary properties such as values inside `customDimensions`. Metric alerts work on precomputed metrics and their standard dimensions, which do not include arbitrary custom properties, and activity log alerts cover control-plane operations on resources.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/alerts/alerts-types',
  },
  {
    id: 'kql-failure-rate',
    skill: 'kql',
    topic: 'countif',
    q: 'You need the percentage of failed requests per role over the last hour. Which expression completes the query?',
    code: `requests
| where timestamp > ago(1h)
| summarize FailureRate = ____ by cloud_RoleName`,
    options: [
      '`countif(success == false) * 100.0 / count()`',
      '`count(success == false) * 100.0 / count()`',
      '`dcount(success) * 100.0 / count()`',
      '`percentile(success, 100)`',
    ],
    answers: [0],
    explanation:
      '`countif` counts only rows that satisfy the predicate, and multiplying by `100.0` forces decimal division. `count()` does not take a predicate, and `dcount(success)` returns the number of distinct values (at most two).',
    link: KUSTO + 'countif-aggregation-function',
  },
  {
    id: 'kql-sampling-itemcount',
    skill: 'kql',
    topic: 'Sampling and itemCount',
    q: 'You run the following query to check whether sampling is active. For `requests`, `RetainedPercentage` is 20. What does this mean?',
    code: `union requests, dependencies, traces, exceptions
| where timestamp > ago(1d)
| summarize RetainedPercentage = 100 / avg(itemCount) by bin(timestamp, 1h), itemType`,
    options: [
      '20 percent of requests failed during each hour.',
      'Requests are not sampled at all, because sampling in Azure Monitor applies only to dependencies and traces.',
      '80 percent of requests were kept and 20 percent were discarded, so each retained item represents 1.25 items.',
      'About 20 percent of requests were kept, so each retained item represents about five original items.',
    ],
    answers: [3],
    explanation:
      'Each retained item carries an `itemCount` equal to the number of original items it represents, so `100 / avg(itemCount)` is the retained percentage; a value below 100 means that type is sampled. A value of 20 corresponds to `itemCount` of about 5.',
    link: OTEL_SAMPLING,
  },
];
