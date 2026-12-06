import type { QuestionDraft } from '../types';

export const CONTAINERS: QuestionDraft[] = [
  // ---------------------------------------------------------------------------
  // acr-images: Build, store, version, and manage container images by using ACR
  // ---------------------------------------------------------------------------
  {
    id: 'acr-sku-georep', skill: 'acr-images', topic: 'Container Registry',
    q: 'You need a single Azure Container Registry that serves images from both West Europe and East US with network-close pulls. Which service tier is required?',
    options: ['Basic', 'Standard', 'Any tier, geo-replication is free', 'Premium'],
    answers: [3],
    explanation: 'Geo-replication is a Premium-only feature. Premium also adds private endpoints, customer-managed keys and higher throughput.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-skus',
  },
  {
    id: 'acr-tagging', skill: 'acr-images', topic: 'Container Registry',
    q: 'Which tagging strategy is recommended for images that are deployed to production so a deployment always runs exactly the image that was tested?',
    options: ['Use unique tags, such as a build ID or commit SHA, or the digest', 'Always deploy `:latest` so every node pulls the newest tested build', 'Use stable tags like `:1.2` and overwrite them on each build', 'Use a date tag such as `:2026-12` that CI overwrites every day'],
    answers: [0],
    explanation: 'Stable tags move when you push a new build, so a node can pull a different image than the one you tested. Unique tags such as a build ID, or digests, identify one specific image and are recommended for deployments.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-tag-version',
  },
  {
    id: 'acr-purge', skill: 'acr-images', topic: 'Container Registry',
    q: 'Your registry fills up with old CI images. You want to delete tags in the `app` repository older than 30 days on a schedule. What should you use?',
    options: ['`az acr repository delete` in a nightly cron job on a build VM', 'Registry geo-replication with a 30-day replica retention setting', 'A scheduled ACR task running `acr purge --filter \'app:.*\' --ago 30d`', 'A Blob Storage lifecycle management policy on the registry storage'],
    answers: [2],
    explanation: 'The `acr purge` command (currently in preview) runs as an ACR task and can be scheduled with a timer trigger. It deletes tags by repository filter and age, and skips locked images by default.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-auto-purge',
  },
  {
    id: 'acr-base-stable-tag', skill: 'acr-images', topic: 'Container Registry',
    q: 'Your team publishes a Python base image that many application teams build on. Consumers must automatically receive OS and framework patches when they rebuild. How should you tag the base image?',
    options: ['With a unique build ID tag that changes on every patched build', 'With a stable tag such as `python-base:3.12`, updated on each patch', 'With the image digest, so consumers pin the exact patched content', 'Without a tag, so consumers always resolve the newest manifest'],
    answers: [1],
    explanation: 'Stable tags are recommended for base images: they keep the same name while pointing to the latest patched build. Unique tags are recommended for deployments, where you want the exact image that was tested.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-tag-version',
  },
  {
    id: 'acr-lock-tag', skill: 'acr-images', topic: 'Container Registry',
    q: 'You run the following command after a release. What is the effect?',
    code: `az acr repository update \\
  --name myregistry \\
  --image inference-api:2.4.1 \\
  --write-enabled false`,
    options: ['The tag is hidden from `az acr repository list` but can still be overwritten', 'The whole `inference-api` repository becomes read-only for every tag', 'Pulls of `inference-api:2.4.1` are blocked until the lock is removed', 'The image can\'t be deleted or overwritten, but it can still be pulled'],
    answers: [3],
    explanation: 'Setting `write-enabled` to false locks that image so it cannot be deleted or overwritten, while pulls continue to work. To lock a whole repository you pass `--repository` instead of `--image`, and blocking pulls uses `--read-enabled false`.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-lock',
  },
  {
    id: 'acr-delete-protect', skill: 'acr-images', topic: 'Container Registry',
    q: 'A repository must keep receiving new pushes to its existing tags, but nobody may delete images from it. Which attribute combination should you set on the repository?',
    options: ['`--delete-enabled false --write-enabled true`', '`--write-enabled false`', '`--read-enabled false --delete-enabled true`', '`--list-enabled false`'],
    answers: [0],
    explanation: 'Disabling `delete-enabled` while leaving `write-enabled` true prevents deletion but still allows updates. Setting `write-enabled` to false would also block updates.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-lock',
  },
  {
    id: 'acr-resource-lock', skill: 'acr-images', topic: 'Container Registry',
    q: 'An administrator applied an Azure `CanNotDelete` resource lock to your container registry. Later, a cleanup script still deleted several image tags. Why?',
    options: ['Resource locks only protect registries in the Premium service tier', 'The script used the admin user, which bypasses Azure resource locks', 'Resource locks protect the registry resource, not the images stored in it', 'Resource locks take up to 24 hours to apply to existing repositories'],
    answers: [2],
    explanation: 'An Azure resource lock prevents deleting or changing the registry resource itself, not the images inside it. To protect images, lock them with `az acr repository update` and the `delete-enabled` or `write-enabled` attributes.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-lock',
  },
  {
    id: 'acr-import', skill: 'acr-images', topic: 'Container Registry',
    q: 'You run the following command from a build agent that has no Docker installed. Which statement about it is true?',
    code: `az acr import \\
  --name myregistry \\
  --source docker.io/library/python:3.12-slim \\
  --image base/python:3.12-slim`,
    options: ['It fails because `az acr import` needs a local Docker engine to pull', 'It copies the image, with all its architectures, into `myregistry`', 'It rebuilds the image from its Dockerfile in a temporary ACR task', 'It only creates a cache rule; the image is copied on the first pull'],
    answers: [1],
    explanation: 'Import copies content registry-to-registry inside Azure, so no local Docker is needed, and a multi-architecture image is imported with all its platforms. Cache rules are a different feature (artifact cache) that pulls on demand.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-import-images',
  },
  {
    id: 'acr-import-network', skill: 'acr-images', topic: 'Container Registry',
    q: 'Your registry has public network access disabled and is reachable only through a private endpoint. `az acr import` from another Azure registry fails with an access error. What should you enable on the target registry?',
    options: ['Anonymous pull access on the target registry', 'The admin user, so import can use basic credentials', 'A dedicated data endpoint for the registry region', 'Allow trusted Microsoft services to access the registry'],
    answers: [3],
    explanation: 'Importing into a network-restricted registry requires the registry to allow access by trusted services, because the import runs from the ACR service rather than from your network. The admin user does not bypass network rules.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-import-images',
  },
  {
    id: 'acr-premium-features', skill: 'acr-images', topic: 'Container Registry',
    q: 'You are choosing an Azure Container Registry tier. Which TWO features require the Premium tier? (Choose two.)',
    options: ['Private endpoints', 'Webhooks', 'Geo-replication', 'Availability zone redundancy', 'Anonymous pull access'],
    answers: [0, 2],
    explanation: 'Private endpoints and geo-replication are Premium-only. Webhooks exist on every tier (with different limits), zone redundancy is available in all tiers, and anonymous pull is available in Standard and Premium.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-skus',
  },
  {
    id: 'acr-role-push', skill: 'acr-images', topic: 'Container Registry',
    q: 'A CI pipeline identity must push and pull images to a registry that uses the "RBAC Registry Permissions" mode. You must follow least privilege. Which role should you assign?',
    options: ['AcrPush', 'AcrPull', 'Contributor', 'Owner'],
    answers: [0],
    explanation: '`AcrPush` grants push and pull on registries that use RBAC-only permissions. `AcrPull` cannot push, and Contributor or Owner grants unnecessary control-plane rights.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-built-in-roles-overview',
  },
  {
    id: 'acr-role-abac', skill: 'acr-images', topic: 'Container Registry',
    q: 'Your registry uses the "RBAC Registry + ABAC Repository Permissions" mode. A team identity must push and pull images in the `team-a/*` repositories but must not delete images. Which built-in role should you assign with an ABAC condition?',
    options: ['Container Registry Repository Reader', 'Container Registry Repository Contributor', 'Container Registry Repository Writer', 'AcrPush'],
    answers: [2],
    explanation: 'On ABAC-enabled registries, Repository Writer allows push and pull without delete, while Repository Contributor also allows delete. `AcrPush` is meant for RBAC-only registries and cannot be scoped to repositories with ABAC conditions.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-rbac-built-in-roles-overview',
  },
  {
    id: 'acr-artifact-cache', skill: 'acr-images', topic: 'Container Registry',
    q: 'Your AKS nodes pull public images from Docker Hub and sometimes fail because of Docker Hub rate limits. You want pulls to go through your own registry without scripting imports. What should you configure?',
    options: ['A webhook that runs `az acr import` whenever Docker Hub publishes a tag', 'An artifact cache rule with a credential set backed by Key Vault secrets', 'Geo-replication of the registry to the region closest to Docker Hub', 'Anonymous pull access on the registry, so nodes pull without tokens'],
    answers: [1],
    explanation: 'Artifact cache rules cache upstream images in your registry on first pull, avoiding upstream rate limits. Docker Hub requires authenticated pulls, so you add a credential set that reads the username and password from Key Vault.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/artifact-cache-overview',
  },
  {
    id: 'acr-digest', skill: 'acr-images', topic: 'Container Registry',
    q: 'A security policy requires that a Kubernetes manifest always references exactly one immutable image, even if someone later pushes a new image with the same tag. How should the manifest reference the image?',
    options: ['`myregistry.azurecr.io/scorer:latest`', '`myregistry.azurecr.io/scorer:1.4.0-build.20261201`', '`myregistry.azurecr.io/scorer:stable`', '`myregistry.azurecr.io/scorer@sha256:<digest>`'],
    answers: [3],
    explanation: 'A digest is a SHA-256 hash of the manifest, so it always identifies the same image content. Any tag, even a version tag, can be overwritten unless it is locked.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-image-tag-version',
  },

  // ---------------------------------------------------------------------------
  // acr-tasks: Build and run images by using ACR Tasks
  // ---------------------------------------------------------------------------
  {
    id: 'acr-build-cloud', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'Your build agent has no Docker engine. Which command builds the Dockerfile in the current folder in Azure and pushes the result to the registry `myreg`?',
    options: ['`az acr build --registry myreg --image app:v1 .`', '`docker build -t myreg.azurecr.io/app:v1 .`', '`az acr import --name myreg --source app:v1`', '`az acr login --name myreg`'],
    answers: [0],
    explanation: '`az acr build` is an ACR quick task: it uploads the build context, builds in Azure, and pushes the image to the registry. `az acr import` copies an existing image and does not build anything.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tutorial-quick-task',
  },
  {
    id: 'acr-task-baseimage', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You want application images rebuilt automatically when a commit is pushed to GitHub and when their base image is patched. What should you create?',
    options: ['A registry webhook that calls `docker build` on a self-hosted agent', 'An Azure Function with a timer trigger that runs `az acr import`', 'An ACR task created with `az acr task create` and a Git context', 'Geo-replication, which re-pulls updated base images automatically'],
    answers: [2],
    explanation: 'ACR tasks support source-code commit triggers and base image update triggers. Both are enabled by default when you create a task with a Git context.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview',
  },
  {
    id: 'acr-task-yaml-push', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You run `az acr run -f acr-task.yaml --registry myreg .` with the following file. The run succeeds, but the image does not appear in the registry. What should you add?',
    code: `version: v1.1.0
steps:
  - build: -t $Registry/rag-api:$ID .`,
    options: ['A `--push` flag on the `az acr run` command', 'A `push` step that lists `$Registry/rag-api:$ID`', 'A `when: ["-"]` property on the build step', 'A `cmd` step that runs `docker login`'],
    answers: [1],
    explanation: 'Unlike `az acr build`, a multi-step task does not push built images automatically; you need an explicit `push` step. The registry login is handled by the task, so `docker login` is not required.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml',
  },
  {
    id: 'acr-task-yaml-when', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'In the following multi-step task, how do the two build steps run?',
    code: `version: v1.1.0
steps:
  - id: build-api
    build: -t $Registry/api:$ID -f api.Dockerfile .
    when: ["-"]
  - id: build-worker
    build: -t $Registry/worker:$ID -f worker.Dockerfile .
    when: ["-"]
  - push:
    - $Registry/api:$ID
    - $Registry/worker:$ID
    when: ["build-api", "build-worker"]`,
    options: ['Sequentially in the order listed, then the push step runs', 'In parallel, and the push step starts at the same time as the builds', 'Only `build-api` runs because the step IDs conflict', 'In parallel, and the push step waits until both build steps complete'],
    answers: [3],
    explanation: '`when: ["-"]` means the step has no dependencies and starts immediately, so both builds run in parallel. The push step lists both step IDs in `when`, so it waits for them to finish.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml',
  },
  {
    id: 'acr-task-runid', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'A task step uses `build: -t $Registry/embedder:$ID .`. What value does `$ID` resolve to?',
    options: ['The unique identifier of the current task run', 'The Git commit SHA of the source being built', 'The login server name of the registry', 'The current date and time of the run in UTC'],
    answers: [0],
    explanation: '`$ID` is an alias for `Run.ID`, the unique ID of the run, which gives every build a unique tag. `$Commit` is the commit SHA, `$Registry` is the login server and `$Date` is the date-time.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml',
  },
  {
    id: 'acr-task-values', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'A task file contains `build: -t $Registry/app:{{.Values.tag}} .`. Which command runs the existing task `mytask` so that the image is tagged `v2`?',
    options: ['`az acr task run --name mytask --registry myreg --image app:v2`', '`az acr build --registry myreg --tag v2 mytask`', '`az acr task run --name mytask --registry myreg --set tag=v2`', '`az acr task update --name mytask --registry myreg --values v2`'],
    answers: [2],
    explanation: '`--set name=value` supplies a value that the task reads through `{{.Values.name}}`. The other commands either do not exist in this form or do not pass task values.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-reference-yaml',
  },
  {
    id: 'acr-task-schedule', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You create the following task. At what time does it run?',
    code: `az acr task create \\
  --name nightly-rebuild \\
  --registry myreg \\
  --context https://github.com/contoso/rag-api.git#main \\
  --file Dockerfile \\
  --image rag-api:{{.Run.ID}} \\
  --schedule "0 21 * * *" \\
  --git-access-token $PAT`,
    options: ['Every day at 21:00 in the registry region time zone', 'Every day at 21:00 UTC', 'Every 21 minutes', 'At 00:21 on the first day of each month'],
    answers: [1],
    explanation: 'Task timer triggers use a five-field cron expression that is evaluated in UTC, so `0 21 * * *` runs daily at 21:00 UTC. The first field is minutes and the second is hours.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-scheduled',
  },
  {
    id: 'acr-task-cron', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You need to add a second timer to an existing ACR task. Which cron expression is valid for an ACR task timer trigger?',
    options: ['`0 0 21 * * *` (with a seconds field)', '`0 21 * * * 2026` (with a year field)', '`@every 6h`', '`30 6 * * 1-5`'],
    answers: [3],
    explanation: 'ACR task timers use standard five-field cron (minute, hour, day of month, month, day of week); `30 6 * * 1-5` runs at 06:30 UTC on weekdays. Seconds and year fields are not supported.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-scheduled',
  },
  {
    id: 'acr-task-default-triggers', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You create an ACR task with `az acr task create` using a GitHub repository as context and a personal access token, without specifying any trigger flags. Which TWO triggers are enabled by default? (Choose two.)',
    options: ['Source code commit trigger', 'Pull request trigger', 'Base image update trigger', 'Timer trigger'],
    answers: [0, 2],
    explanation: 'Commit triggers and base image update triggers are enabled by default. The pull request trigger is disabled by default, and a timer only exists if you add a schedule.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview',
  },
  {
    id: 'acr-task-dockerhub-delay', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'Your task builds `FROM mcr.microsoft.com/azurelinux/base/python:3`. Microsoft publishes a patched version of that base image, but your task does not rebuild immediately. What is the most likely explanation?',
    options: ['Public base images are checked for updates at a random 10 to 60 minute interval', 'Base image triggers only work for base images stored in Azure Container Registry', 'The task must be run manually after every update to a public base image', 'Base image update triggers require the registry to use the Premium tier'],
    answers: [0],
    explanation: 'Updates to base images in another Azure registry trigger almost immediately, but public base images such as those on Docker Hub or MCR are checked at a random 10 to 60 minute interval. The trigger still fires; it is just delayed.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-base-images',
  },
  {
    id: 'acr-task-multistage', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'Your Dockerfile uses a multi-stage build: a `golang` SDK image for the build stage and a `distroless` image for the final runtime stage. A base image update trigger is enabled. Which base image updates trigger a rebuild?',
    options: ['Only updates to the `golang` build image', 'Updates to either image', 'Only updates to the `distroless` runtime image', 'Neither, because multi-stage builds disable base image triggers'],
    answers: [2],
    explanation: 'ACR Tasks tracks the runtime base image, which is the image in the final stage. Images used only in intermediate build stages are not tracked for base image updates.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-base-images',
  },
  {
    id: 'acr-task-identity', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'A multi-step ACR task must read a Hugging Face token from Azure Key Vault during the build. You must not store any credential in the task definition. What should you do?',
    options: ['Pass the token with `--set` each time you run or schedule the task', 'Give the task a managed identity with secret access and use a `secrets` block', 'Enable the registry admin user and store the token in a registry webhook', 'Store the token as an `ARG` default in the Dockerfile and use a build stage'],
    answers: [1],
    explanation: 'A task can have a system-assigned or user-assigned managed identity, and the `secrets` block in the task YAML can fetch Key Vault secrets with that identity. Passing the token with `--set` exposes it on every run.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-authentication-managed-identity',
  },
  {
    id: 'acr-task-arm64', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'You must build an image for ARM64 nodes by using an ACR quick task. By default, ACR Tasks builds for which platform, and what should you change?',
    options: ['Windows/AMD64; add `--os linux`', 'Linux/ARM64; no change is needed', 'The host platform of the client; build on an ARM64 laptop', 'Linux/AMD64; add `--platform linux/arm64/v8`'],
    answers: [3],
    explanation: 'ACR Tasks builds Linux/AMD64 images by default; use the `--platform` parameter to target other architectures such as ARM64. The build runs in Azure, so the client architecture does not matter.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview',
  },
  {
    id: 'acr-task-logs', skill: 'acr-tasks', topic: 'Container Registry Tasks',
    q: 'A task that was triggered by a Git commit failed overnight. How do you view its build output?',
    options: ['Run `az acr task list-runs` to find the run ID, then `az acr task logs --run-id <id>`', 'The output was streamed to the console of the developer who pushed the commit', 'Query the `ContainerLogV2` table in Log Analytics', 'Run `docker logs` against the registry'],
    answers: [0],
    explanation: 'Logs for automatically triggered runs are stored and can be retrieved with `az acr task logs`; `az acr task list-runs` shows the run history. Only manually started runs stream their logs to your console.',
    link: 'https://learn.microsoft.com/en-us/azure/container-registry/container-registry-tasks-overview',
  },

  // ---------------------------------------------------------------------------
  // appservice-containers: Deploy containers to App Service, env vars, secrets
  // ---------------------------------------------------------------------------
  {
    id: 'appsvc-acr-mi', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'An App Service web app pulls its custom container from a private Azure Container Registry. You must not store registry credentials. What do you configure?',
    options: ['Enable the registry admin user and store its password in app settings', 'Make the registry public and restrict it with firewall IP rules', 'Use a managed identity with AcrPull and enable managed identity pulls', 'Assign the Owner role on the registry to the App Service plan'],
    answers: [2],
    explanation: 'App Service can pull from ACR using a managed identity with the AcrPull role (setting `acrUseManagedIdentityCreds`). This avoids the admin user and stored passwords.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container#use-managed-identity-to-pull-image-from-azure-container-registry',
  },
  {
    id: 'appsvc-port', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'Your custom container listens on port 5000, and App Service returns errors because it cannot reach the app. Which app setting fixes this?',
    options: ['`PORT=5000`', '`WEBSITES_PORT=5000`', '`ASPNETCORE_URLS=5000`', '`EXPOSE=5000`'],
    answers: [1],
    explanation: 'For custom containers, set `WEBSITES_PORT` to tell App Service which port to forward requests to. App Service supports only one exposed HTTP port per container.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container#configure-port-number',
  },
  {
    id: 'appsvc-env', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'How does code in an App Service custom container read a value you configured as an app setting?',
    options: ['From a mounted file at `/home/appsettings.json`', 'By calling the App Service REST API at startup', 'App settings are not available to custom containers', 'As a normal process environment variable'],
    answers: [3],
    explanation: 'App settings are injected into the container as environment variables, so code reads them with `os.environ` (or the equivalent).',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container#configure-environment-variables',
  },
  {
    id: 'appsvc-kvref', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'You want an App Service app setting to read a secret from Key Vault without code changes. Which value do you use (assuming the app identity can read secrets)?',
    options: ['`@Microsoft.KeyVault(SecretUri=https://myvault.vault.azure.net/secrets/mysecret/)`', '`@Microsoft.KeyVault(VaultUri=https://myvault.vault.azure.net;Secret=mysecret)`', '`secretref:https://myvault.vault.azure.net/secrets/mysecret/`', '`kv://myvault.vault.azure.net/secrets/mysecret?identity=system`'],
    answers: [0],
    explanation: 'Key Vault references use the `@Microsoft.KeyVault(...)` syntax and resolve with the app\'s managed identity. `secretref:` is the Container Apps syntax.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'appsvc-uami-acr', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'A web app has only a user-assigned managed identity, which has the AcrPull role on the registry. You ran the first command below, but image pulls still fail. What must you also configure?',
    code: `az webapp config set --resource-group rg-ai --name chat-web \\
  --generic-configurations '{"acrUseManagedIdentityCreds": true}'`,
    options: ['Enable the registry admin user as a fallback credential', 'Set the `DOCKER_REGISTRY_SERVER_PASSWORD` app setting', 'Set `acrUserManagedIdentityID` to the identity\'s client ID', 'Assign the AcrPush role to the user-assigned identity'],
    answers: [2],
    explanation: 'Without `acrUserManagedIdentityID`, App Service uses the system-assigned identity for the pull. For a user-assigned identity, set that property to the identity\'s client ID in the same generic configuration.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },
  {
    id: 'appsvc-arm-audience', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'App Service is configured to pull from ACR with a managed identity that has AcrPull. The pull fails with `UNAUTHORIZED` and the message "token validation failed". What is the most likely cause?',
    options: ['The registry is on the Basic tier, which blocks identity pulls', 'The registry does not allow ARM audience tokens for authentication', 'The web app is not integrated with a virtual network', 'The image tag is locked with `write-enabled false`'],
    answers: [1],
    explanation: 'Managed identity pulls use ARM audience tokens, so the registry must allow them (for example with `az acr config authentication-as-arm update --status enabled`). Tag locks do not affect pulls.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },
  {
    id: 'appsvc-vnet-pull', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'Your registry is reachable only through a private endpoint. The web app has regional virtual network integration, but image pulls still go over the public internet and fail. What should you configure?',
    options: ['Set `WEBSITES_PORT` to 443 so pulls use the private endpoint', 'Enable anonymous pull on the registry for the app subnet', 'Add a Microsoft.Web service endpoint on the registry subnet', 'Enable the `vnetImagePullEnabled` site setting on the app'],
    answers: [3],
    explanation: 'Virtual network integration does not route image pulls by default; enabling `vnetImagePullEnabled` sends them through the integrated network. Anonymous pull would not bypass the network restriction.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },
  {
    id: 'appsvc-start-time', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'A Linux custom container downloads a 2 GB ML model at startup and takes about 6 minutes to start responding. App Service keeps restarting it. Which app setting should you change?',
    options: ['`WEBSITES_CONTAINER_START_TIME_LIMIT`', '`WEBSITES_CONTAINER_STOP_TIME_LIMIT`', '`WEBSITES_ENABLE_APP_SERVICE_STORAGE`', '`WEBSITE_MEMORY_LIMIT_MB`'],
    answers: [0],
    explanation: '`WEBSITES_CONTAINER_START_TIME_LIMIT` controls how long App Service waits for the container to start (230 seconds by default, up to 1800 seconds on Linux). The stop time limit only affects graceful shutdown.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },
  {
    id: 'appsvc-kv-uami', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'A web app has both a system-assigned and a user-assigned managed identity. Only the user-assigned identity has access to Key Vault, and the app\'s Key Vault references fail to resolve. What should you configure?',
    options: ['Add `identity=user` inside each `@Microsoft.KeyVault(...)` reference', 'Grant the system-assigned identity the Key Vault Reader role', 'Set `keyVaultReferenceIdentity` to the user-assigned identity\'s ID', 'Mark each Key Vault reference setting as a deployment slot setting'],
    answers: [2],
    explanation: 'Key Vault references use the system-assigned identity by default. Setting `keyVaultReferenceIdentity` to the user-assigned identity\'s resource ID makes all references use that identity instead.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'appsvc-kv-rotation', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'An app setting uses `@Microsoft.KeyVault(VaultName=kv-ai;SecretName=openai-key)`. You rotate the secret in Key Vault. Which statement describes when the container sees the new value?',
    options: ['Never; you must update the reference to point to the new version', 'Within 24 hours, or right away after any app configuration change', 'Within 30 seconds, because App Service polls Key Vault continuously', 'Only after you redeploy the container image or restart the plan'],
    answers: [1],
    explanation: 'Unversioned references pick up the latest version within 24 hours, and any configuration change forces an immediate refetch. A reference that pins a specific version would not rotate.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'appsvc-kv-steps', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'You add an app setting with a Key Vault reference to a containerized web app that has no identity yet. The vault uses Azure RBAC. Which TWO actions are required for the reference to resolve? (Choose two.)',
    options: ['Enable a managed identity on the web app', 'Assign the Key Vault Secrets User role on the vault to the app\'s identity', 'Enable the registry admin user', 'Set `WEBSITES_ENABLE_APP_SERVICE_STORAGE` to `true`', 'Assign the Key Vault Crypto User role to the App Service plan'],
    answers: [0, 1],
    explanation: 'Key Vault references authenticate with the app\'s managed identity, which needs permission to get secrets, such as the Key Vault Secrets User role. Crypto roles cover keys, not secrets.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'appsvc-sidecar', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'Your Linux custom container app on App Service needs a local small language model and an OpenTelemetry collector running next to it. You currently plan to use Docker Compose. What should you use instead?',
    options: ['A second App Service plan for each helper container', 'Windows containers with multiple processes', 'Azure Container Instances linked through a VNet', 'Sidecar containers configured on the App Service app'],
    answers: [3],
    explanation: 'App Service sidecars run up to nine auxiliary containers alongside the main container and share its lifecycle and network namespace. Docker Compose multi-container apps are being retired in favour of sidecars.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/overview-sidecar',
  },
  {
    id: 'appsvc-sidecar-localhost', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'A main container on App Service calls an inference sidecar that listens on port 11434. Which URL should the main container use?',
    options: ['`http://localhost:11434`', '`http://sidecar:11434`', '`https://<app-name>.azurewebsites.net:11434`', '`http://<sidecar-name>.internal:11434`'],
    answers: [0],
    explanation: 'All containers in a sidecar-enabled app share one network namespace and talk over `localhost`; no service-name resolution is involved. Only ports 80 and 8080 are exposed for external HTTP traffic.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/overview-sidecar',
  },
  {
    id: 'appsvc-change-image', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'You need to point an existing web app at a new image tag in ACR from a script. Which command should you complete?',
    code: `az webapp config container set \\
  --resource-group rg-ai \\
  --name chat-web \\
  ________ myregistry.azurecr.io/chat-web:2026.11.3 \\
  --docker-registry-server-url https://myregistry.azurecr.io`,
    options: ['`--image-name`', '`--docker-file-path`', '`--container-image-name`', '`--container-registry-image`'],
    answers: [2],
    explanation: '`az webapp config container set` takes the image through `--container-image-name` and the registry through `--docker-registry-server-url`. During the switch, the old container keeps serving until the new one is ready.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },
  {
    id: 'appsvc-container-logs', skill: 'appservice-containers', topic: 'App Service containers',
    q: 'A Linux custom container on App Service fails at startup and you want to see its stdout and stderr live from a terminal. Which commands should you run?',
    code: `# 1
az webapp log config --resource-group rg-ai --name chat-web \\
  --docker-container-logging filesystem
# 2
az webapp log tail --resource-group rg-ai --name chat-web`,
    options: ['Only command 2; container logging is always on for custom containers', 'Command 1 to enable container logging, then command 2 to stream it', 'Only command 1; it enables logging and then streams it to the console', 'Neither; container output is only available in Application Insights'],
    answers: [1],
    explanation: 'You first enable container logging to the file system, then `az webapp log tail` streams the log output. Command 1 alone only changes configuration.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/configure-custom-container',
  },

  // ---------------------------------------------------------------------------
  // containerapps-deploy: environment configuration and revision management
  // ---------------------------------------------------------------------------
  {
    id: 'aca-traffic', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You want to send 20% of traffic to a new revision of a Container App and 80% to the current one. What must you do first?',
    options: ['Create a second Container Apps environment', 'Enable Dapr', 'Add a KEDA HTTP scale rule', 'Switch the app to multiple revision mode'],
    answers: [3],
    explanation: 'In single revision mode the latest revision gets all traffic. Multiple revision mode lets several revisions stay active and splits traffic by weight.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/revisions',
  },
  {
    id: 'aca-revision-scope', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'Which change to a Container App creates a new revision?',
    options: ['Updating the container image tag', 'Changing the ingress target port', 'Adding a secret', 'Adding a registry credential'],
    answers: [0],
    explanation: 'Revision-scope changes (anything under `properties.template`, such as image, env vars and scale rules) create a new revision. Application-scope changes such as ingress, secrets and registries do not.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/revisions#change-types',
  },
  {
    id: 'aca-secretref', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A Container App has a secret named `db-password`. How do you expose it to the container as the environment variable `DB_PASSWORD`?',
    options: ['`DB_PASSWORD=@Microsoft.KeyVault(db-password)`', '`DB_PASSWORD=$(db-password)`', '`DB_PASSWORD=secretref:db-password`', 'Secrets are mounted only as files'],
    answers: [2],
    explanation: 'Container Apps environment variables reference app-level secrets with the `secretref:` prefix.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets',
  },
  {
    id: 'aca-probes', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A replica temporarily cannot serve requests while warming a cache. It should stop receiving traffic but must not be restarted. Which probe fits?',
    options: ['Liveness probe', 'Readiness probe', 'Startup probe', 'No probe; use a scale rule'],
    answers: [1],
    explanation: 'Container Apps probes follow Kubernetes semantics: readiness decides whether a replica is ready to receive traffic. Liveness checks whether the app is still running and responsive, and is the probe used to restart a hung container.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/health-probes',
  },
  {
    id: 'aca-env', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'What do container apps in the same Container Apps environment share?',
    options: ['The same container image and registry', 'The same active revision and traffic split', 'The same managed identity and Key Vault access', 'The same virtual network and log destination'],
    answers: [3],
    explanation: 'An environment is a secure boundary: its apps share a virtual network and write logs to the same destination, such as a Log Analytics workspace.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/environment',
  },
  {
    id: 'aca-traffic-cli', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A container app is in multiple revision mode. You run the following command to start a canary release. What happens?',
    code: `az containerapp ingress traffic set \\
  --name rag-api \\
  --resource-group rg-ai \\
  --revision-weight rag-api--v1=80 rag-api--v2=30`,
    options: ['The command fails because the weights must add up to 100', 'Traffic is normalized to roughly 73% and 27%', '`rag-api--v1` receives 80% and the remaining 20% is dropped', '`rag-api--v2` receives 30% and `rag-api--v1` receives 70%'],
    answers: [0],
    explanation: 'Traffic weights across revisions (or labels) must total 100, so this command is rejected. Use, for example, `rag-api--v1=70 rag-api--v2=30`.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/traffic-splitting',
  },
  {
    id: 'aca-kv-secret', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You configure a container app secret as shown. The Key Vault secret is later rotated. What happens?',
    code: `az containerapp secret set \\
  --name rag-api \\
  --resource-group rg-ai \\
  --secrets "openai-key=keyvaultref:https://kv-ai.vault.azure.net/secrets/openai-key,identityref:$IDENTITY_ID"`,
    options: ['Nothing; the secret keeps the value that was read when it was created', 'A new revision is created immediately and receives the new value', 'Within 30 minutes the new version is fetched and affected revisions restart', 'The command fails because unversioned Key Vault URIs are not supported'],
    answers: [2],
    explanation: 'With an unversioned secret URI, Container Apps fetches the latest version within 30 minutes and automatically restarts revisions whose environment variables use the secret. Secrets are application-scoped, so they never create a new revision by themselves.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets',
  },
  {
    id: 'aca-secret-update', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You change the value of a plain (non-Key Vault) secret with `az containerapp secret set`. The running replicas still use the old value. What should you do?',
    options: ['Nothing; wait for the 24-hour refresh interval', 'Restart the active revision or deploy a new revision', 'Switch the app to multiple revision mode', 'Delete and recreate the Container Apps environment'],
    answers: [1],
    explanation: 'Secrets are application-scope settings: updating them does not create a revision, and existing replicas keep the old value until the revision restarts or a new revision is deployed. The 24-hour refresh belongs to App Service Key Vault references.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets',
  },
  {
    id: 'aca-registry-identity', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You create a container app from a private ACR image without registry passwords. The identity already has AcrPull. What does the `--registry-identity` parameter do?',
    code: `az containerapp create \\
  --name rag-api \\
  --resource-group rg-ai \\
  --environment cae-ai \\
  --user-assigned $IDENTITY_ID \\
  --registry-identity $IDENTITY_ID \\
  --registry-server myregistry.azurecr.io \\
  --image myregistry.azurecr.io/rag-api:1.0.0`,
    options: ['It assigns the AcrPull role on the registry to the identity automatically', 'It sets the identity that app code uses through `DefaultAzureCredential`', 'It enables the registry admin user and stores its password as a secret', 'It makes Container Apps pull images from the registry with that identity'],
    answers: [3],
    explanation: '`--registry-identity` selects the managed identity used to pull from the registry; the identity must also be assigned to the app (`--user-assigned`) and have pull permission. It does not create role assignments.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/managed-identity-image-pull',
  },
  {
    id: 'aca-ingress-internal', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A vector-search API runs as a container app. Only other container apps in the same environment should be able to call it. Which ingress setting should you use?',
    options: ['Internal ingress, limited to the Container Apps environment', 'External ingress with IP restrictions for the environment subnet', 'No ingress, with the app reachable through its replica IP addresses', 'External ingress with a custom domain and a managed certificate'],
    answers: [0],
    explanation: 'Internal ingress makes the app reachable only from within the same environment. External ingress publishes the app on the environment\'s inbound IP address.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview',
  },
  {
    id: 'aca-ingress-vnet-only', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'An internal AI dashboard must be reachable from virtual machines and on-premises clients connected to your virtual network, but never from the public internet. How should you configure the environment and the app?',
    options: ['Public environment, app ingress set to internal', 'Internal environment (`--internal-only true`), app ingress set to internal', 'Internal environment (`--internal-only true`), app ingress set to external', 'Public environment, app ingress set to external with IP restrictions'],
    answers: [2],
    explanation: 'An internal environment has no public endpoint, and external app ingress publishes the app on the environment\'s internal load balancer so VNet clients can reach it. Internal app ingress in an internal environment hides the app from the VNet too, and requests return HTTP 404.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/ingress-overview',
  },
  {
    id: 'aca-probe-types', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You define health probes for a container app. Which TWO probe mechanisms are supported? (Choose two.)',
    options: ['`httpGet` with a path and port', '`tcpSocket` with a port', '`exec` with a command', '`grpc` with a service name'],
    answers: [0, 1],
    explanation: 'Container Apps probes can use HTTP(S) or TCP only. `exec` probes and gRPC probes are not supported, and named ports are not allowed.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/health-probes',
  },
  {
    id: 'aca-job-type', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You need to re-embed your document corpus into a vector index every night. The process runs for about 40 minutes and then exits. What should you deploy?',
    options: ['A container app with `minReplicas: 1`', 'A Container Apps job with the Schedule trigger type', 'A Container Apps job with the Manual trigger type started by a container app', 'A container app with an HTTP scale rule'],
    answers: [1],
    explanation: 'Jobs run for a finite time and stop, and the Schedule trigger type starts executions from a cron expression. Container apps are for continuously running services and restart when a container exits.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/jobs',
  },
  {
    id: 'aca-job-cron', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You create the following job. When does it run?',
    code: `az containerapp job create \\
  --name reindex-job \\
  --resource-group rg-ai \\
  --environment cae-ai \\
  --trigger-type "Schedule" \\
  --cron-expression "0 2 * * *" \\
  --replica-timeout 3600 \\
  --replica-retry-limit 1 \\
  --image myregistry.azurecr.io/reindex:1.3.0 \\
  --cpu "1" --memory "2Gi"`,
    options: ['Every day at 02:00 in the environment region\'s local time', 'Every 2 hours', 'Every 2 minutes', 'Every day at 02:00 UTC'],
    answers: [3],
    explanation: 'Container Apps jobs use five-field cron expressions evaluated in UTC, so `0 2 * * *` runs daily at 02:00 UTC. Every two hours would be `0 */2 * * *`.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/jobs',
  },
  {
    id: 'aca-gpu-env', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'You want to host an open-source LLM in Azure Container Apps on serverless GPUs that scale to zero when idle. Which environment type is required?',
    options: ['A workload profiles environment with a Consumption GPU workload profile', 'A Consumption-only environment, which supports GPU per-second billing', 'Any environment type, as long as the app uses external HTTP ingress', 'An environment backed by an AKS cluster that has GPU node pools'],
    answers: [0],
    explanation: 'Serverless GPUs are supported only through Consumption workload profiles in a workload profiles environment. Consumption-only environments do not support them.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/gpu-serverless-overview',
  },
  {
    id: 'aca-app-scope-changes', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A container app runs in single revision mode. Which TWO changes are applied without creating a new revision? (Choose two.)',
    options: ['Adding a secret', 'Changing the ingress configuration', 'Changing an environment variable', 'Adding a custom scale rule', 'Changing the container image'],
    answers: [0, 1],
    explanation: 'Secrets and ingress are application-scope settings under `properties.configuration`, so they don\'t create revisions. Environment variables, scale rules and images are under `properties.template` and create a new revision.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/revisions',
  },
  {
    id: 'aca-probe-slow-start', skill: 'containerapps-deploy', topic: 'Container Apps',
    q: 'A container loads a large model and takes about 90 seconds before `/health` responds. With the probe below, replicas keep restarting and never become healthy. What should you do?',
    code: `probes:
  - type: Liveness
    httpGet:
      path: /health
      port: 8080
    initialDelaySeconds: 5
    periodSeconds: 3`,
    options: ['Change the probe to an `exec` probe that checks for a ready file', 'Remove ingress so that health probes are no longer evaluated', 'Add a startup probe, or raise the initial delay and failure threshold', 'Change `port` to the named port `http` defined by the container'],
    answers: [2],
    explanation: 'For apps with long startup times, adjust probe settings (for example with a startup probe, a longer `initialDelaySeconds` or a higher `failureThreshold`) so containers are not restarted before they are ready. Container Apps does not support `exec` probes or named ports.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/health-probes',
  },

  // ---------------------------------------------------------------------------
  // containerapps-keda: event-driven scaling with KEDA in Container Apps
  // ---------------------------------------------------------------------------
  {
    id: 'aca-keda-sb', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A Container App processes messages from a Service Bus queue. Replicas should scale out when there are more than 5 messages per replica. Which scale rule do you add?',
    options: ['An HTTP scale rule with a concurrency target of 5 requests per replica', 'A custom `azure-servicebus` rule with the queue name and `messageCount=5`', 'A CPU scale rule that scales out at 5% average utilization', 'A TCP scale rule with 5 concurrent connections per replica'],
    answers: [1],
    explanation: 'Container Apps custom scale rules use KEDA scalers. The `azure-servicebus` scaler scales on queue or subscription length, using `messageCount` as the target per replica.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-scale-zero', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A background worker container app has ingress disabled, `minReplicas` set to 0 and no scale rules. What happens after deployment?',
    options: ['It runs one replica permanently because no rule is defined', 'It scales on CPU usage, which is the default without ingress', 'The deployment fails validation because a scale rule is required', 'It scales to zero and has no way of starting back up'],
    answers: [3],
    explanation: 'Without ingress, the default HTTP rule never receives traffic, so the app scales to zero and nothing can wake it. Add a custom (event) scale rule or set `minReplicas` to at least 1.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-calc', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A container app has an `azure-servicebus` scale rule with `messageCount` set to 10, `minReplicas` 0 and `maxReplicas` 8. The queue contains 120 messages. How many replicas does the app target?',
    options: ['8', '1', '10', '12'],
    answers: [0],
    explanation: 'The desired count is ceil(120 / 10) = 12 replicas, but the scaler never exceeds `maxReplicas`, so the app targets 8. Replica counts are a target, not a guarantee.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-auth', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'In the following Bicep scale rule, what does `triggerParameter: \'connection\'` do?',
    code: `scale: {
  minReplicas: 0
  maxReplicas: 30
  rules: [
    {
      name: 'orders-queue'
      custom: {
        type: 'azure-servicebus'
        metadata: {
          queueName: 'orders'
          messageCount: '5'
        }
        auth: [
          {
            secretRef: 'sb-connection'
            triggerParameter: 'connection'
          }
        ]
      }
    }
  ]
}`,
    options: ['It names the environment variable that the container reads the connection string from', 'It creates a new Service Bus connection named `connection`', 'It passes the value of the app secret `sb-connection` to the KEDA scaler\'s `connection` parameter', 'It tells KEDA to use the app\'s managed identity'],
    answers: [2],
    explanation: '`auth` maps an app secret (`secretRef`) to a scaler authentication parameter (`triggerParameter`), so the scaler can read the queue length. It does not affect the container\'s environment variables.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-identity', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'Your security team forbids connection strings in Container Apps secrets. A Service Bus scale rule currently uses `--scale-rule-auth "connection=sb-conn"`. What should you do instead?',
    options: ['Remove the auth parameter so KEDA reads the queue anonymously', 'Give the scale rule a managed identity with read access to Service Bus', 'Store the connection string in an environment variable instead of a secret', 'Replace the Service Bus rule with a CPU scale rule at 70% utilization'],
    answers: [1],
    explanation: 'Azure Queue Storage, Service Bus and Event Hubs scale rules can authenticate with a managed identity instead of a secret. The identity needs permission to read the queue metrics.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-default-rule', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'You deploy a container app with external ingress and do not define any scale rules or replica limits. How does it scale?',
    options: ['It always runs exactly one replica', 'With a default CPU rule at 70% utilization, between 1 and 10 replicas', 'It does not scale until you add a KEDA rule', 'With the default HTTP rule, between 0 and 10 replicas'],
    answers: [3],
    explanation: 'When no scale rule is defined, Container Apps applies an HTTP scale rule with a minimum of 0 and a maximum of 10 replicas. There is no default CPU rule.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-multi-rules', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A container app has both an HTTP scale rule and an Azure Service Bus scale rule. When does the app begin to scale out?',
    options: ['As soon as any one of the rules meets its condition', 'Only when both rules exceed their thresholds at the same time', 'Only the first rule in the list is evaluated by the scaler', 'The rules alternate between each 30-second polling interval'],
    answers: [0],
    explanation: 'When you define several scale rules, the app begins to scale as soon as the first condition is met. Rules are not combined with AND logic.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-cooldown', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A queue-driven container app with the default scale behavior is running one replica. The queue becomes empty. Roughly how long does it take before the app scales to zero?',
    options: ['Immediately, at the next 30-second poll', 'About 15 seconds, the HTTP request window', 'About 300 seconds, the default cool-down period', 'It never scales to zero with custom rules'],
    answers: [2],
    explanation: 'KEDA polls every 30 seconds, but scaling from the last replica down to zero waits for the 300-second cool-down period. This cool-down applies only to the final step to zero.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-scale-steps', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A queue-driven app at zero replicas suddenly receives a large backlog that justifies 40 replicas. How does Container Apps scale out with the default behavior?',
    options: ['Straight to 40 replicas in a single step at the next poll', 'In growing steps (1, 4, 8, 16, 32...) until the target is reached', 'One replica per polling interval until 40 replicas are running', 'Up to 10 replicas only, because custom rules cannot exceed 10'],
    answers: [1],
    explanation: 'Scale-up happens in increasing steps (1, 4, 8, 16, 32...) per polling interval until the desired replica count or `maxReplicas` is reached. Scale-down uses a 300-second stabilization window by default.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-http-concurrency', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'You update an inference API with the following command. What does the value `20` represent?',
    code: `az containerapp update \\
  --name llm-gateway \\
  --resource-group rg-ai \\
  --min-replicas 1 \\
  --max-replicas 15 \\
  --scale-rule-name http-load \\
  --scale-rule-type http \\
  --scale-rule-http-concurrency 20`,
    options: ['The maximum number of requests per second for the whole app', 'The average CPU percentage per replica that triggers scale-out', 'The number of seconds between two scale evaluations by KEDA', 'The concurrent HTTP requests per replica that trigger scale-out'],
    answers: [3],
    explanation: 'The HTTP rule\'s `concurrentRequests` value is a per-replica target; when concurrent requests exceed it, more replicas are added (default 10). Concurrency is calculated over the past 15 seconds.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-job-event', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'Each uploaded PDF places one message in an Azure Storage queue. Every PDF needs its own container with dedicated resources for up to 20 minutes of OCR and embedding. What should you deploy?',
    options: ['An event-driven Container Apps job with an `azure-queue` scale rule', 'A container app with an `azure-queue` scale rule and `queueLength=1`', 'A scheduled Container Apps job that runs every minute', 'A container app with an HTTP scale rule'],
    answers: [0],
    explanation: 'In an event-driven job, the KEDA rule decides how many job executions to start, and each execution typically processes one event and then exits. A container app instead keeps replicas running that continuously process messages.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/jobs',
  },
  {
    id: 'aca-keda-job-cli', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'You create an event-driven job with the following command. Which statement is correct?',
    code: `az containerapp job create \\
  --name ocr-job --resource-group rg-ai --environment cae-ai \\
  --trigger-type "Event" \\
  --replica-timeout 1800 \\
  --image myregistry.azurecr.io/ocr:2.0 \\
  --cpu "1" --memory "2Gi" \\
  --min-executions 0 \\
  --max-executions 10 \\
  --scale-rule-name "queue" \\
  --scale-rule-type "azure-queue" \\
  --scale-rule-metadata "accountName=stdocs" "queueName=pdf-in" "queueLength=1" \\
  --scale-rule-auth "connection=queue-conn" \\
  --secrets "queue-conn=<CONNECTION_STRING>"`,
    options: ['The job keeps 10 replicas running at all times to drain the queue', 'The job runs once per day and processes up to 10 messages per run', 'It starts up to 10 executions per poll, about one per queued message', 'The command fails because jobs support only HTTP and TCP scale rules'],
    answers: [2],
    explanation: 'With `queueLength=1`, the scaler targets one execution per message, capped by `--max-executions`. Jobs use KEDA event scalers and do not support HTTP or TCP scale rules.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/jobs',
  },
  {
    id: 'aca-keda-job-rules', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'You are migrating scale rules from container apps to Container Apps jobs. Which TWO rule types cannot be used with jobs? (Choose two.)',
    options: ['HTTP', 'TCP', 'Azure Service Bus', 'Azure Storage queue'],
    answers: [0, 1],
    explanation: 'Container Apps jobs do not support HTTP or TCP scale rules; event-driven jobs use KEDA scalers such as Service Bus or Storage queues. These custom scalers work for both apps and jobs.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-mi-scalers', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'You want custom scale rules that authenticate with a managed identity instead of a secret. Which TWO scale rule types support managed identity authentication in Container Apps? (Choose two.)',
    options: ['Azure Service Bus', 'HTTP', 'Azure Event Hubs', 'TCP'],
    answers: [0, 2],
    explanation: 'Managed identity authentication is supported for the Azure Queue Storage, Service Bus and Event Hubs scale rules. HTTP and TCP rules use request or connection counts and need no authentication.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },
  {
    id: 'aca-keda-yaml-calc', skill: 'containerapps-keda', topic: 'KEDA scaling',
    q: 'A container app uses the scale configuration below. The `pdf-jobs` queue holds 23 messages. How many replicas does KEDA target?',
    code: `scale:
  minReplicas: 0
  maxReplicas: 10
  rules:
    - name: pdf-queue
      custom:
        type: azure-queue
        metadata:
          accountName: stdocs
          queueName: pdf-jobs
          queueLength: "5"
        identity: system`,
    options: ['1', '5', '4', '10'],
    answers: [1],
    explanation: 'The desired replica count is ceil(23 / 5) = 5, which is within `maxReplicas`. KEDA does not simply jump to `maxReplicas` when messages are waiting.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  },

  // ---------------------------------------------------------------------------
  // aks-manifests: deploy and manage applications on AKS with manifest files
  // ---------------------------------------------------------------------------
  {
    id: 'aks-deployment', skill: 'aks-manifests', topic: 'AKS',
    q: 'In an AKS manifest, which Kubernetes object keeps three identical pods running and replaces any that fail?',
    options: ['Pod', 'Service', 'ConfigMap', 'Deployment'],
    answers: [3],
    explanation: 'A Deployment manages a ReplicaSet that maintains the desired number of pod replicas and supports rolling updates. A Service only routes traffic to pods.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/learn/quick-kubernetes-deploy-cli',
  },
  {
    id: 'aks-service-lb', skill: 'aks-manifests', topic: 'AKS',
    q: 'Your AKS app must be reachable from the internet on a public IP address with the least configuration. Which Service type do you use?',
    options: ['LoadBalancer', 'ClusterIP', 'NodePort', 'ExternalName'],
    answers: [0],
    explanation: 'A `LoadBalancer` Service makes AKS provision an Azure Load Balancer with a public IP. ClusterIP is internal only.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/concepts-network-services',
  },
  {
    id: 'aks-apply', skill: 'aks-manifests', topic: 'AKS',
    q: 'Which command creates or updates the resources defined in `app.yaml` on your AKS cluster?',
    options: ['`az aks create -f app.yaml`', '`kubectl get -f app.yaml`', '`kubectl apply -f app.yaml`', '`az acr build -f app.yaml`'],
    answers: [2],
    explanation: '`kubectl apply -f` declaratively creates or updates resources from a manifest. Get credentials first with `az aks get-credentials`.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/tutorial-kubernetes-deploy-application',
  },
  {
    id: 'aks-attach-acr', skill: 'aks-manifests', topic: 'AKS',
    q: 'AKS pods fail with `ImagePullBackOff` when pulling from your private ACR, which uses RBAC-only permissions. Which command grants the cluster pull access without image pull secrets?',
    options: ['`az acr update --name myreg --admin-enabled true`', '`az aks update --name aks --resource-group rg --attach-acr myreg`', '`kubectl create secret docker-registry acr-secret --docker-server myreg.azurecr.io`', '`az aks nodepool update --name np1 --cluster-name aks --enable-acr`'],
    answers: [1],
    explanation: '`--attach-acr` assigns the AcrPull role to the cluster\'s kubelet managed identity on the registry. Enabling the admin user would still require an image pull secret.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/cluster-container-registry-integration',
  },
  {
    id: 'aks-configmap', skill: 'aks-manifests', topic: 'AKS',
    q: 'Which TWO Kubernetes objects inject configuration into pods without rebuilding the image? (Choose two.)',
    options: ['ConfigMap', 'Secret', 'ReplicaSet', 'Ingress'],
    answers: [0, 1],
    explanation: 'ConfigMaps hold non-sensitive configuration and Secrets hold sensitive values. Both can be exposed as environment variables or mounted files.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/learn/quick-kubernetes-deploy-cli',
  },
  {
    id: 'aks-abac-attach', skill: 'aks-manifests', topic: 'AKS',
    q: 'Your ACR uses the "RBAC Registry + ABAC Repository Permissions" mode. AKS must pull images from it. What should you do?',
    options: ['Run `az aks update --attach-acr` as usual for the kubelet identity', 'Assign the AcrPull role to the cluster\'s control plane identity', 'Enable anonymous pull on the registry for the cluster subnet', 'Assign Container Registry Repository Reader to the kubelet identity'],
    answers: [3],
    explanation: '`--attach-acr` assigns AcrPull and is not supported for ABAC-enabled registries, which require Container Registry Repository Reader for pulls. Assign that role to the kubelet identity yourself, for example with `az role assignment create`.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/cluster-container-registry-integration',
  },
  {
    id: 'aks-requests-limits', skill: 'aks-manifests', topic: 'AKS',
    q: 'A pod uses the following resources section. Which statement is correct?',
    code: `resources:
  requests:
    cpu: 250m
    memory: 512Mi
  limits:
    cpu: 500m
    memory: 1Gi`,
    options: ['Scheduling reserves 0.25 vCPU and 512 MiB; using over 1 GiB of memory gets the pod removed', 'The pod always gets 500m CPU and 1 GiB of memory reserved on its node, regardless of requests', 'The pod is killed whenever its CPU use exceeds 250m, and memory is capped at 512 MiB', '`250m` means 250 MB of CPU cache, and the pod is evicted if it uses more than 500 MB'],
    answers: [0],
    explanation: 'Requests are what the scheduler reserves (250m is 0.25 vCPU), and limits are the maximum. Exceeding the memory limit gets the pod removed, while exceeding the CPU limit does not get the pod removed.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/developer-best-practices-resource-management',
  },
  {
    id: 'aks-hpa', skill: 'aks-manifests', topic: 'AKS',
    q: 'You apply the following manifest, but `kubectl get hpa` shows `<unknown>` for the CPU target and no scaling happens. What is the most likely cause?',
    code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: embed-api-hpa
spec:
  minReplicas: 3
  maxReplicas: 10
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: embed-api
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 50`,
    options: ['`minReplicas` must be 1', 'HPA requires the KEDA add-on', 'The `embed-api` containers do not define CPU requests', '`averageUtilization` must be a percentage string such as `"50%"`'],
    answers: [2],
    explanation: 'CPU utilization is measured relative to the container\'s CPU request, so the containers must define requests (and the tutorial recommends limits too) for the HPA to work. HPA is built into Kubernetes and does not need KEDA.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/tutorial-kubernetes-scale',
  },
  {
    id: 'aks-scale-cmd', skill: 'aks-manifests', topic: 'AKS',
    q: 'You need to quickly run five pods of the `store-front` Deployment without editing its manifest. Which command should you use?',
    options: ['`az aks scale --name aks --node-count 5`', '`kubectl scale --replicas=5 deployment/store-front`', '`kubectl apply --replicas=5 -f store-front.yaml`', '`kubectl autoscale pod store-front --count=5`'],
    answers: [1],
    explanation: '`kubectl scale --replicas` changes the replica count of a Deployment. `az aks scale` changes the number of nodes, not pods.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/tutorial-kubernetes-scale',
  },
  {
    id: 'aks-clusterip-default', skill: 'aks-manifests', topic: 'AKS',
    q: 'You define a Service for an internal embedding API but omit the `type` field. How is the Service exposed?',
    options: ['As a LoadBalancer with a public IP', 'As a NodePort on every node', 'It is not created because `type` is required', 'As a ClusterIP reachable only inside the cluster'],
    answers: [3],
    explanation: 'ClusterIP is the default Service type and gives an internal IP for use within the cluster. It suits internal services that support other workloads.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/concepts-network-services',
  },
  {
    id: 'aks-internal-lb', skill: 'aks-manifests', topic: 'AKS',
    q: 'An AKS-hosted model API must be reachable from other workloads in your Azure virtual network through a stable IP, but must not be reachable from the internet. What should you deploy?',
    options: ['A LoadBalancer Service configured as an internal load balancer', 'A LoadBalancer Service with a public IP address and a restrictive NSG', 'An ExternalName Service that maps to a private DNS name', 'A ClusterIP Service with a fixed `clusterIP` address'],
    answers: [0],
    explanation: 'An internal load balancer is assigned only a private IP address, so it is reachable from the virtual network but not from the internet. A ClusterIP is reachable only from inside the cluster.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/concepts-network-services',
  },
  {
    id: 'aks-workload-identity', skill: 'aks-manifests', topic: 'AKS',
    q: 'A pod must call Azure OpenAI with Microsoft Entra Workload ID. The cluster has the OIDC issuer and workload identity enabled, and a federated credential exists. Which TWO settings must the manifests contain? (Choose two.)',
    options: ['The `azure.workload.identity/client-id` annotation on the Kubernetes service account', 'The `azure.workload.identity/use: "true"` label on the pod template', 'An image pull secret that contains the client secret', 'The `aadpodidbinding` label on the pod'],
    answers: [0, 1],
    explanation: 'The service account is annotated with the identity\'s client ID, and only pods labeled `azure.workload.identity/use: "true"` are mutated to receive the token and environment variables. `aadpodidbinding` belongs to the deprecated pod-managed identity.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview',
  },
  {
    id: 'aks-workload-identity-token', skill: 'aks-manifests', topic: 'AKS',
    q: 'A Python app in a pod uses `DefaultAzureCredential` with Workload ID. A developer wants to hard-code the token path `/var/run/secrets/azure/tokens/azure-identity-token` in the manifest. What should you recommend?',
    options: ['Hard-code it, because the path is part of the stable API contract', 'Mount the token from a Kubernetes Secret at the same path instead', 'Read the path from the injected `AZURE_FEDERATED_TOKEN_FILE` variable', 'Store a client secret in an environment variable as a fallback'],
    answers: [2],
    explanation: 'The mutating webhook sets `AZURE_FEDERATED_TOKEN_FILE` to the projected token path, and the Azure Identity libraries read it automatically. The mount path is an implementation detail that can change.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/workload-identity-overview',
  },
  {
    id: 'aks-secret-namespace', skill: 'aks-manifests', topic: 'AKS',
    q: 'A Secret named `openai-key` exists in the `shared` namespace. A pod in the `rag` namespace references it with `secretKeyRef` and fails to start. Why?',
    options: ['Secrets can only be mounted as files, not used as environment variables', 'Secrets are only accessible from pods in the same namespace', 'The Secret value must be stored in plain text', 'Secrets require the Key Vault CSI driver'],
    answers: [1],
    explanation: 'Kubernetes Secrets are namespaced and only pods in the same namespace can use them. Create the Secret in the `rag` namespace or sync it from Key Vault there.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/concepts-security',
  },
  {
    id: 'aks-secret-env', skill: 'aks-manifests', topic: 'AKS',
    q: 'What does the following container spec fragment do?',
    code: `containers:
  - name: rag-api
    image: myregistry.azurecr.io/rag-api:1.2.0
    env:
      - name: SEARCH_API_KEY
        valueFrom:
          secretKeyRef:
            name: search-credentials
            key: api-key`,
    options: ['It creates a Secret named `search-credentials` with the key `api-key`', 'It reads `api-key` from Azure Key Vault through the Secrets Store CSI driver', 'It mounts the Secret as a file at `/search-credentials/api-key` in the container', 'It sets `SEARCH_API_KEY` from the `api-key` key of a Secret in the same namespace'],
    answers: [3],
    explanation: '`secretKeyRef` injects one key of an existing Secret in the same namespace as an environment variable. Reading from Key Vault would need the Secrets Store CSI driver, and file mounts use `volumes` and `volumeMounts`.',
    link: 'https://learn.microsoft.com/en-us/azure/aks/concepts-security',
  },
  {
    id: 'aks-mutable-tag', skill: 'aks-manifests', topic: 'AKS',
    q: 'You push a fixed image to the same `:dev` tag and restart pods, but some nodes keep running the old image. You must keep using the `:dev` tag in the dev cluster. What should you set in the container spec?',
    code: `containers:
  - name: rag-api
    image: myregistry.azurecr.io/rag-api:dev
    ________`,
    options: ['`imagePullPolicy: Always`', '`imagePullPolicy: IfNotPresent`', '`restartPolicy: Always`', '`terminationGracePeriodSeconds: 0`'],
    answers: [0],
    explanation: 'With a reused tag, a node can keep a cached image; `imagePullPolicy: Always` makes kubelet resolve the tag again on every pod start. For production, prefer unique immutable tags.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/cannot-pull-image-from-acr-to-aks-cluster',
  },

  // ---------------------------------------------------------------------------
  // container-troubleshoot: logs, events and connectivity on AKS and Container Apps
  // ---------------------------------------------------------------------------
  {
    id: 'aca-logs', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'You want to see the live console output of a Container App from your terminal. Which command do you run?',
    options: ['`kubectl logs deployment/app --follow --namespace rg`', '`az monitor activity-log list --resource-group rg --offset 1h`', '`az containerapp logs show --name app --resource-group rg --follow`', '`az containerapp show --name app --resource-group rg --query logs`'],
    answers: [2],
    explanation: '`az containerapp logs show --follow` streams console logs. Use `--type system` to stream system logs instead.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/log-streaming',
  },
  {
    id: 'aks-describe', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A pod is stuck in `Pending`. Which command shows the scheduling events that explain why?',
    options: ['`kubectl logs <pod> --previous`', '`kubectl describe pod <pod>`', '`kubectl top pod <pod> --containers`', '`az aks show --name aks --resource-group rg`'],
    answers: [1],
    explanation: '`kubectl describe pod` shows the pod\'s events, such as insufficient CPU or failed image pulls. `kubectl logs` only works once a container has started.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/connection-issues-application-hosted-aks-cluster',
  },
  {
    id: 'aks-crashloop', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A pod is in `CrashLoopBackOff`. How do you view the output of the container instance that just crashed?',
    options: ['`kubectl get events --watch`', '`kubectl exec <pod> -- cat /var/log`', '`kubectl rollout status`', '`kubectl logs <pod> --previous`'],
    answers: [3],
    explanation: '`--previous` returns logs from the previous, terminated container instance, which contains the crash output. `kubectl exec` fails because the container keeps exiting.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/connection-issues-application-hosted-aks-cluster',
  },
  {
    id: 'aks-insights', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'You want node and pod metrics plus container logs from AKS collected in a Log Analytics workspace. What do you enable?',
    options: ['Container insights (Azure Monitor)', 'Diagnostic settings on the ACR', 'Application Insights availability tests', 'Azure Advisor'],
    answers: [0],
    explanation: 'Container insights collects performance metrics, inventory and container logs from AKS into Azure Monitor and Log Analytics.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/containers/container-insights-overview',
  },
  {
    id: 'aca-logs-system', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A new revision of a container app never becomes ready, and its console log stream is empty. You suspect the image cannot be pulled. Which command shows the relevant messages?',
    options: ['`az containerapp logs show --name rag-api --resource-group rg-ai --type console`', '`az containerapp exec --name rag-api --resource-group rg-ai`', '`az containerapp logs show --name rag-api --resource-group rg-ai --type system`', '`az containerapp revision restart --name rag-api --resource-group rg-ai`'],
    answers: [2],
    explanation: 'System logs come from the Container Apps service and include revision provisioning errors such as `ErrImagePull`. Console logs only contain the container\'s own stdout and stderr, which never ran here.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/log-streaming',
  },
  {
    id: 'aca-kql-console', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'Your Container Apps environment sends logs to Log Analytics. You need the stdout lines that contain "Timeout" from revision `rag-api--v7`. Which table should replace `<TABLE>`?',
    code: `<TABLE>
| where ContainerAppName_s == "rag-api"
| where RevisionName_s == "rag-api--v7"
| where Log_s contains "Timeout"
| project TimeGenerated, ContainerGroupName_g, Log_s
| order by TimeGenerated desc`,
    options: ['`ContainerAppSystemLogs_CL`', '`ContainerAppConsoleLogs_CL`', '`ContainerLogV2`', '`AppServiceConsoleLogs`'],
    answers: [1],
    explanation: '`ContainerAppConsoleLogs_CL` holds container stdout and stderr, with columns such as `RevisionName_s` and `Log_s`. `ContainerAppSystemLogs_CL` holds service events, and `ContainerLogV2` is the AKS Container insights table.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/log-monitoring',
  },
  {
    id: 'aca-log-delay', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'While reproducing a bug, you query `ContainerAppConsoleLogs_CL` but the newest lines are missing for several minutes. You need to see output in real time. What should you do?',
    options: ['Change the environment log destination from Log Analytics to Azure Monitor', 'Increase the Log Analytics retention period for the workspace', 'Restart the revision to flush buffered logs to Log Analytics', 'Use the log stream (portal or `az containerapp logs show --follow`)'],
    answers: [3],
    explanation: 'Logs sent to Log Analytics or Azure Monitor take several minutes to be ingested. Log streaming shows container output in real time, even when log storage is disabled.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/log-options',
  },
  {
    id: 'aks-acr-401', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'You review the output below after deploying to AKS. What is the most likely cause?',
    code: `$ kubectl get pods
NAME                       READY   STATUS             RESTARTS   AGE
rag-api-7d9c6b5f8b-x2kqp   0/1     ImagePullBackOff   0          4m

$ kubectl describe pod rag-api-7d9c6b5f8b-x2kqp
Events:
  Warning  Failed  Failed to pull image "myacr.azurecr.io/rag-api:1.2.0":
    failed to fetch oauth token: unexpected status: 401 Unauthorized`,
    options: ['The node identity has no permission to pull from the registry', 'The image was built for a different CPU architecture than the nodes', 'The registry is throttling the node with rate-limit errors', 'The container crashes immediately after it starts on the node'],
    answers: [0],
    explanation: 'A `401 Unauthorized` while fetching the token points to authentication or authorization, such as a missing AcrPull role for the kubelet identity. Architecture mismatches show `no match for platform in manifest`, and rate limiting returns 429.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/cannot-pull-image-from-acr-to-aks-cluster',
  },
  {
    id: 'aks-crashloop-causes', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A pod in AKS is in `CrashLoopBackOff`. Which TWO are common causes of this state? (Choose two.)',
    options: ['The container references a ConfigMap or Secret that is missing', 'The memory limit is too low for the application', 'The Service selector does not match the pod labels', 'The node pool has no free CPU for the pod request'],
    answers: [0, 1],
    explanation: 'CrashLoopBackOff means the container starts and then keeps failing, for example from missing configuration, insufficient resource limits or misconfigured probes. A selector mismatch leaves the Service without endpoints, and insufficient CPU keeps the pod Pending.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/create-upgrade-delete/pod-stuck-crashloopbackoff-mode',
  },
  {
    id: 'aca-target-port', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A container app revision is running, but requests to its external endpoint fail. The Dockerfile has `EXPOSE 8000` and the app listens on port 8000. The ingress target port is 80. What should you change?',
    options: ['Change the ingress type to TCP', 'Set `allowInsecure` to true', 'Set the ingress target port to 8000', 'Switch to multiple revision mode'],
    answers: [2],
    explanation: 'The ingress target port must match the port the container listens on. Allowing insecure HTTP does not fix a port mismatch.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting',
  },
  {
    id: 'aca-degraded', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'After a deployment, a revision shows Provision status "Provisioned" but Running status "Degraded" with the message `Deployment Progress Deadline Exceeded. 0/1 replicas ready.` What should you check first?',
    options: ['The traffic weights between revisions', 'The health probe configuration of the container', 'The Log Analytics workspace retention', 'The Azure CLI containerapp extension version'],
    answers: [1],
    explanation: 'Replicas that never pass their probes are never ready, so the revision becomes degraded. Verify that probe paths, ports and timings match the app, especially for slow-starting AI containers.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting',
  },
  {
    id: 'aca-internal-404', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A container app runs in an internal environment. Its revision is healthy, but clients in the virtual network receive HTTP 404 from the environment\'s internal load balancer. What is the most likely cause?',
    options: ['The app is scaled to zero and the first request returns 404', 'The environment is missing a public IP address for its load balancer', 'The app uses single revision mode, so an old revision gets traffic', 'The app\'s ingress is "Limited to Container Apps Environment"'],
    answers: [3],
    explanation: 'In an internal environment, internal app ingress hides the app from the VNet and requests to the internal load balancer return 404. Set ingress to "Accepting traffic from anywhere" to publish it on the internal load balancer.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/troubleshooting',
  },
  {
    id: 'aks-containerlogv2', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'Container insights is enabled on your AKS cluster with the default schema. Complete the query to get recent log lines of the `scorer` container in the `ml` namespace.',
    code: `________
| where TimeGenerated > ago(1h)
| where PodNamespace == "ml"
| where ContainerName == "scorer"
| project TimeGenerated, PodName, LogLevel, LogMessage
| order by TimeGenerated desc`,
    options: ['`ContainerLogV2`', '`ContainerLog`', '`ContainerAppConsoleLogs_CL`', '`KubeEvents`'],
    answers: [0],
    explanation: '`ContainerLogV2` is the default Container insights log table and includes `PodNamespace`, `PodName`, `ContainerName` and `LogLevel` directly. The legacy `ContainerLog` table lacks those columns and is being retired.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/containers/container-insights-logs-schema',
  },
  {
    id: 'aks-kubeevents', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'You query the `KubeEvents` table in Log Analytics and see `Warning` events such as `BackOff`, but no `Normal` events such as `Scheduled` or `Pulled`. Why?',
    options: ['`Normal` events are stored in the `ContainerLogV2` table instead', '`Normal` events are only retained in Log Analytics for 5 minutes', '`Normal` events aren\'t collected unless `collect_all_kube_events` is set', 'The cluster is missing the OIDC issuer needed to export `Normal` events'],
    answers: [2],
    explanation: 'By default, Container insights skips `Normal` event types. Set `collect_all_kube_events` in the `container-azm-ms-agentconfig` ConfigMap to collect them.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-monitor/containers/container-insights-log-query',
  },
  {
    id: 'aks-no-endpoints', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'Pods of the embedding API are Running and respond on their pod IPs, but requests to the Service time out. `kubectl describe svc embed-api` shows `Endpoints: <none>`. Based on the manifests, what is wrong?',
    code: `# Deployment pod template
metadata:
  labels:
    app: embedding-api
---
# Service
spec:
  selector:
    app: embed-api
  ports:
    - port: 80
      targetPort: 8080`,
    options: ['The Service type must be LoadBalancer', 'The Service selector does not match the pod labels', '`targetPort` must equal `port`', 'The pods need a readiness probe to be scheduled'],
    answers: [1],
    explanation: 'A Service only gets endpoints for pods whose labels match its selector; `embed-api` does not match `embedding-api`. Fix the selector or the labels.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/connection-issues-application-hosted-aks-cluster',
  },
  {
    id: 'aks-check-acr', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'Pods show `ErrImagePull` for images in ACR. You want to validate from the Azure side whether the AKS cluster can authenticate to and reach the registry. Which command should you run?',
    options: ['`az acr check-health --name myacr --ignore-errors --yes`', '`kubectl get secrets --all-namespaces --field-selector type=kubernetes.io/dockerconfigjson`', '`az aks get-credentials --resource-group rg --name aks`', '`az aks check-acr --resource-group rg --name aks --acr myacr.azurecr.io`'],
    answers: [3],
    explanation: '`az aks check-acr` validates that the cluster can access the registry from its nodes. `az acr check-health` only checks the registry and your own client environment, not the cluster\'s identity.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/cannot-pull-image-from-acr-to-aks-cluster',
  },
  {
    id: 'aks-arch-mismatch', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A developer built an image on an Apple silicon (ARM64) laptop and pushed it to ACR. On AMD64 AKS nodes, pod events show `no match for platform in manifest` or `exec format error`. What is the cause?',
    options: ['The image architecture does not match the node architecture', 'The kubelet identity lacks the AcrPull role on the registry', 'The registry is not geo-replicated to the cluster region', 'The pod is missing a CPU limit, so the runtime rejects it'],
    answers: [0],
    explanation: 'These errors mean the image was built for a different platform than the node. Build a multi-architecture or AMD64 image (for example with `az acr build --platform`), or schedule the pod onto matching nodes.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/connectivity/cannot-pull-image-from-acr-to-aks-cluster',
  },
  {
    id: 'aks-insufficient-cpu', skill: 'container-troubleshoot', topic: 'Monitoring containers',
    q: 'A new inference pod stays `Pending`, and `kubectl describe pod` shows `0/3 nodes are available: 3 Insufficient cpu.` Which TWO actions can resolve this? (Choose two.)',
    options: ['Lower the pod\'s CPU request to a value the nodes can satisfy', 'Add nodes or a node pool with more CPU capacity', 'Remove the pod\'s liveness probe', 'Set `imagePullPolicy: Always`'],
    answers: [0, 1],
    explanation: 'The scheduler cannot find a node with enough unreserved CPU for the pod\'s request. Reduce the request or add capacity; probes and pull policy do not affect scheduling.',
    link: 'https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/availability-performance/troubleshoot-pod-scheduler-errors',
  },
];
