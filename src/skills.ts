import type { Domain, DomainId, Skill } from './types';

export const DOMAINS: Domain[] = [
  { id: 'containers', name: 'Containerized solutions', weight: 22.5 },
  { id: 'data', name: 'AI with Azure data services', weight: 27.5 },
  { id: 'connect', name: 'Connect & consume services', weight: 22.5 },
  { id: 'secure', name: 'Secure, monitor & troubleshoot', weight: 22.5 },
];

/** Every "skills measured" bullet from the AI-200 study guide (2026-04-15 revision). */
export const SKILLS: Skill[] = [
  { id: 'acr-images', domain: 'containers', name: 'Container Registry images', text: 'Build, store, version, and manage container images by using Azure Container Registry' },
  { id: 'acr-tasks', domain: 'containers', name: 'ACR Tasks', text: 'Build and run images by using Azure Container Registry Tasks' },
  { id: 'appservice-containers', domain: 'containers', name: 'App Service containers', text: 'Deploy containers to Azure App Service, including configuring App Service to supply environment variables and secrets' },
  { id: 'containerapps-deploy', domain: 'containers', name: 'Container Apps & revisions', text: 'Deploy applications to Azure Container Apps, including environment configuration and revision management' },
  { id: 'containerapps-keda', domain: 'containers', name: 'KEDA scaling', text: 'Implement event-driven scaling by using Kubernetes Event-driven Autoscaling (KEDA) in Container Apps' },
  { id: 'aks-manifests', domain: 'containers', name: 'AKS manifests', text: 'Deploy and manage applications to Azure Kubernetes Service (AKS) by using manifest files' },
  { id: 'container-troubleshoot', domain: 'containers', name: 'Troubleshoot AKS & Container Apps', text: 'Monitor and troubleshoot solutions on AKS and Container Apps by inspecting logs, events, and end-to-end connectivity' },

  { id: 'cosmos-sdk-query', domain: 'data', name: 'Cosmos DB SDK & queries', text: 'Connect to Azure Cosmos DB for NoSQL by using the SDK and run queries' },
  { id: 'cosmos-indexing-consistency', domain: 'data', name: 'Cosmos DB indexing, consistency & RUs', text: 'Optimize query performance and Request Units (RUs) consumption by using indexing policies and consistency levels' },
  { id: 'cosmos-vector', domain: 'data', name: 'Cosmos DB vector search', text: 'Store and retrieve embeddings and execute vector similarity search for semantic retrieval' },
  { id: 'cosmos-change-feed', domain: 'data', name: 'Cosmos DB change feed', text: 'Implement a change feed processor to detect and handle new or updated items' },
  { id: 'pg-sdk-connect', domain: 'data', name: 'PostgreSQL SDK & queries', text: 'Connect and query Azure Database for PostgreSQL by using SDKs' },
  { id: 'pg-schema-types', domain: 'data', name: 'PostgreSQL schema & data types', text: 'Model schemas and implement indexing strategies, including designing tables and choosing appropriate data types' },
  { id: 'pg-indexing', domain: 'data', name: 'PostgreSQL & pgvector indexing', text: 'Implement indexing strategies, including optimizing query latency and reducing pgvector compute overhead' },
  { id: 'pg-compute', domain: 'data', name: 'PostgreSQL compute for vectors', text: 'Configure compute, memory, and storage resources to support vector workloads' },
  { id: 'pg-vector-rag', domain: 'data', name: 'PostgreSQL vector search & RAG', text: 'Run vector similarity search, including storing embeddings, semantic retrieval, and implementing RAG patterns by using metadata filter' },
  { id: 'pg-connections', domain: 'data', name: 'PostgreSQL connection optimization', text: 'Implement connection optimization to improve throughput and minimize latency' },
  { id: 'redis-data', domain: 'data', name: 'Redis caching & expiration', text: 'Implement Azure Managed Redis data operations, including caching, expiration, and invalidation' },
  { id: 'redis-vector', domain: 'data', name: 'Redis vector search', text: 'Implement vector indexing to enable similarity search' },

  { id: 'servicebus', domain: 'connect', name: 'Service Bus', text: 'Queue and process back-end operations by using Azure Service Bus, including dead-letter queue handling, messages, topics, and subscriptions' },
  { id: 'eventgrid', domain: 'connect', name: 'Event Grid', text: 'Implement event-driven workflows by using Azure Event Grid, including filters, custom events, and retries' },
  { id: 'functions-triggers-bindings', domain: 'connect', name: 'Functions triggers & bindings', text: 'Build serverless APIs, including implementing triggers and bindings' },
  { id: 'functions-deploy-config', domain: 'connect', name: 'Function app configuration & deployment', text: 'Configure and deploy function apps' },

  { id: 'keyvault', domain: 'secure', name: 'Key Vault', text: 'Secure secrets by using Azure Key Vault, including rotation and retrieval' },
  { id: 'appconfig', domain: 'secure', name: 'App Configuration', text: 'Store and retrieve app configuration information by using Azure App Configuration' },
  { id: 'opentelemetry', domain: 'secure', name: 'OpenTelemetry tracing', text: 'Trace distributed systems by using OpenTelemetry SDKs' },
  { id: 'kql', domain: 'secure', name: 'KQL', text: 'Write KQL queries to analyze logs and metrics' },
];

/**
 * Minimum bank size per skill, so that four mock exams can be drawn without repeating questions
 * and every skill is drilled from several angles. Domains with fewer skills need more per skill.
 */
export const MIN_QUESTIONS_PER_SKILL: Record<DomainId, number> = {
  containers: 12,
  data: 11,
  connect: 20,
  secure: 20,
};
