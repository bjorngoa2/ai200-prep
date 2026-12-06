import type { QuestionDraft } from '../types';

export const SECURITY: QuestionDraft[] = [
  // ---------------------------------------------------------------------------
  // Azure Key Vault
  // ---------------------------------------------------------------------------
  {
    id: 'kv-python', skill: 'keyvault', topic: 'Key Vault SDK',
    q: 'You are developing a Python app that runs in Azure Container Apps with a managed identity. The app must read the current value of the Key Vault secret `openai-key`. Which code should you use?',
    options: [
      '`KeyClient(vault_url=url, credential=DefaultAzureCredential()).get_key("openai-key")`',
      '`SecretClient(vault_url=url, credential=DefaultAzureCredential()).list_properties_of_secrets()`',
      '`SecretClient(vault_url=url, credential=DefaultAzureCredential()).get_secret("openai-key").value`',
      '`CertificateClient(vault_url=url, credential=DefaultAzureCredential()).get_certificate("openai-key")`',
    ],
    answers: [2],
    explanation: '`SecretClient` from `azure-keyvault-secrets` returns a `KeyVaultSecret` whose `.value` holds the secret, and `DefaultAzureCredential` uses the managed identity in Azure. `list_properties_of_secrets` returns only metadata, never values.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/secrets/quick-create-python',
  },
  {
    id: 'kv-rbac-role', skill: 'keyvault', topic: 'Key Vault RBAC',
    q: 'A key vault uses the Azure RBAC permission model. An app\'s managed identity must read secret values and must not create, update or delete secrets. Which built-in role should you assign at vault scope?',
    options: ['Key Vault Secrets User', 'Key Vault Secrets Officer', 'Key Vault Reader', 'Key Vault Contributor'],
    answers: [0],
    explanation: 'Key Vault Secrets User can read secret contents, which is the least privilege for an app. Secrets Officer can also manage secrets, Key Vault Reader sees only metadata, and Key Vault Contributor is a control-plane role with no data access.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide',
  },
  {
    id: 'kv-purge', skill: 'keyvault', topic: 'Soft delete & purge protection',
    q: 'Your compliance team requires that no one, including subscription owners, can permanently delete a deleted secret before its retention period ends. Deleted secrets must still be recoverable. What should you enable on the vault?',
    options: ['Soft delete with a 90-day retention period', 'A resource lock of type `CanNotDelete`', 'The vault firewall with `--default-action deny`', 'Purge protection'],
    answers: [3],
    explanation: 'Purge protection blocks purging of soft-deleted vaults and objects until the retention period has passed, while still allowing recovery. Soft delete alone lets anyone with purge permission permanently delete objects early.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/soft-delete-overview',
  },
  {
    id: 'kv-rotation', skill: 'keyvault', topic: 'Secret rotation',
    q: 'A SQL Database password is stored as a Key Vault secret with an expiration date. You need the password to rotate automatically before it expires, with no manual steps. What should you implement?',
    options: [
      'A rotation policy on the secret with a `Rotate` lifetime action 30 days before expiry',
      'A certificate policy whose `autoRenew` lifetime action regenerates the stored password',
      'A function triggered by `SecretNearExpiry` that resets the SQL password and adds a secret version',
      'A versionless Key Vault reference so App Service generates a new password before expiry',
    ],
    answers: [2],
    explanation: 'Key Vault publishes `SecretNearExpiry` to Event Grid 30 days before expiry, and a function performs the rotation in both SQL and Key Vault. Rotation policies apply only to keys, because Key Vault cannot change an external password by itself.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation',
  },
  {
    id: 'kv-key-policy', skill: 'keyvault', topic: 'Key rotation',
    q: 'A storage account uses a customer-managed key from Key Vault. You need Key Vault to create a new key version automatically 18 months after each version is created. What should you configure?',
    options: [
      'An Event Grid subscription to `KeyNearExpiry` that calls `az keyvault key create`',
      'A key rotation policy with a `Rotate` lifetime action using `timeAfterCreate`',
      'A secret expiration date of 18 months',
      'Purge protection with an 18-month retention period',
    ],
    answers: [1],
    explanation: 'Keys support a native rotation policy whose `Rotate` action triggers at `timeAfterCreate` or `timeBeforeExpiry`, so no custom code is needed. Consuming services should use a versionless key URI to pick up the new version.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/keys/how-to-configure-key-rotation',
  },
  {
    id: 'kv-versionless', skill: 'keyvault', topic: 'App Service Key Vault references',
    q: 'An App Service app setting uses `@Microsoft.KeyVault(VaultName=kv-prod;SecretName=ApiKey)`. A new version of `ApiKey` is created. Nobody changes the app. What happens?',
    options: [
      'The app keeps the old value until you add `SecretVersion` to the reference',
      'The reference fails until the app is redeployed',
      'App Service picks up the new version immediately through Event Grid',
      'App Service picks up the new version within 24 hours',
    ],
    answers: [3],
    explanation: 'Versionless references resolve to the latest version, and App Service refetches them within 24 hours. Any app configuration change restarts the app and refetches immediately, and you can also call the `configreferences/appsettings/refresh` API.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references#understand-rotation',
  },
  {
    id: 'id-dac-chain', skill: 'keyvault', topic: 'Credentials for Key Vault',
    q: 'You are writing Python code that reads Key Vault secrets. The same code must run on developer laptops with no secrets in code or config, and in Azure App Service. Which credential should you pass to `SecretClient` during development?',
    options: ['`ClientSecretCredential` with a secret from `.env`', '`DefaultAzureCredential`', '`UsernamePasswordCredential`', 'The vault\'s access key'],
    answers: [1],
    explanation: '`DefaultAzureCredential` tries a chain (environment, workload identity, managed identity, then developer tools such as Azure CLI), so the same code works locally and in Azure. Key Vault has no access keys, and client secrets in files reintroduce secrets.',
    link: 'https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/credential-chains',
  },
  {
    id: 'id-user-assigned', skill: 'keyvault', topic: 'Managed identities',
    q: 'Five container apps need the same Key Vault Secrets User role assignment. The role assignment must exist before the apps are deployed and must survive when an app is deleted. Which identity should you use?',
    options: ['A system-assigned managed identity on each app', 'A service principal with a client secret in app settings', 'One user-assigned managed identity shared by all apps', 'The identity of the deployment pipeline'],
    answers: [2],
    explanation: 'A user-assigned identity is a standalone resource that can be pre-authorized and attached to many resources. A system-assigned identity is created and deleted with its resource and can\'t be shared.',
    link: 'https://learn.microsoft.com/en-us/entra/identity/managed-identities-azure-resources/overview',
  },
  {
    id: 'id-client-id', skill: 'keyvault', topic: 'Managed identities',
    q: 'A production container app has two user-assigned managed identities. Only `id-orders` has access to the vault. Microsoft recommends a deterministic credential in Azure-hosted production code. How should you complete the code?',
    code: `from azure.identity import ManagedIdentityCredential
from azure.keyvault.secrets import SecretClient

credential = ______
client = SecretClient(
  vault_url="https://kv-orders-prod.vault.azure.net",
  credential=credential,
)`,
    options: [
      '`ManagedIdentityCredential(client_id="<client-id-of-id-orders>")`',
      '`ManagedIdentityCredential()`',
      '`DefaultAzureCredential(exclude_managed_identity_credential=True)`',
      '`AzureCliCredential()`',
    ],
    answers: [0],
    explanation: 'With several user-assigned identities you must specify which one to use, and `ManagedIdentityCredential(client_id=...)` avoids the chain picking up an unexpected credential. Without a client ID, `ManagedIdentityCredential` targets the system-assigned identity.',
    link: 'https://learn.microsoft.com/en-us/azure/developer/python/sdk/authentication/user-assigned-managed-identity',
  },
  {
    id: 'kv-reader-auditor', skill: 'keyvault', topic: 'Key Vault RBAC',
    q: 'An auditor must list the names, tags and expiration dates of all secrets in an RBAC-enabled vault, but must never see secret values. Which role should you assign?',
    options: ['Key Vault Secrets User', 'Key Vault Administrator', 'Key Vault Secrets Officer', 'Key Vault Reader'],
    answers: [3],
    explanation: 'Key Vault Reader can read metadata of keys, secrets and certificates but not secret contents or key material. Secrets User would expose the values.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide',
  },
  {
    id: 'kv-contributor-policy', skill: 'keyvault', topic: 'Key Vault RBAC',
    q: 'A vault uses the legacy access policy permission model. A security review finds that developers with the Contributor role on the vault can read production secrets even though no access policy grants them access. What is the best fix?',
    options: [
      'Switch the vault to the Azure RBAC permission model and grant data-plane roles explicitly',
      'Enable purge protection on the vault',
      'Assign the developers Key Vault Reader instead of Contributor at subscription scope',
      'Enable the vault firewall and allow trusted Microsoft services',
    ],
    answers: [0],
    explanation: 'With access policies, anyone who can write the vault resource (for example Contributor) can add an access policy granting themselves data access. Azure RBAC separates control-plane and data-plane permissions, so Contributor no longer implies secret access.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide',
  },
  {
    id: 'kv-cert-private-key', skill: 'keyvault', topic: 'Certificates',
    q: 'A Key Vault certificate `api-tls` was created with an exportable key. Your Python app must load the full certificate including its private key as PFX/PEM at runtime. What should the app do?',
    options: [
      'Call `CertificateClient.get_certificate("api-tls")` and read the `.cer` property',
      'Call `KeyClient.get_key("api-tls")` and export the key material',
      'Call `SecretClient.get_secret("api-tls")` and use the returned value',
      'Download the certificate from the Azure portal and bundle it with the app',
    ],
    answers: [2],
    explanation: 'Creating a certificate also creates an addressable secret with the same name, and that secret returns the certificate with its private key when the key is exportable. `get_certificate` returns only the public portion, and key material can\'t be exported through the key.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/certificates/about-certificates',
  },
  {
    id: 'kv-soft-delete-conflict', skill: 'keyvault', topic: 'Soft delete & purge protection',
    q: 'A teammate deleted the secret `smtp-password` yesterday. The vault has soft delete and purge protection enabled. You run the following code and it fails with "(Conflict) Secret is currently in a deleted but recoverable state." You need the original secret and all its versions back. What should you do?',
    code: `from azure.identity import DefaultAzureCredential
from azure.keyvault.secrets import SecretClient

client = SecretClient(
  vault_url="https://kv-mail.vault.azure.net",
  credential=DefaultAzureCredential(),
)
client.set_secret("smtp-password", "P@ssw0rd!")`,
    options: [
      'Call `client.purge_deleted_secret("smtp-password")` and then `set_secret` again',
      'Call `client.begin_recover_deleted_secret("smtp-password").result()`',
      'Call `client.restore_secret_backup("smtp-password")`',
      'Call `client.set_secret` with a new `version` argument',
    ],
    answers: [1],
    explanation: '`begin_recover_deleted_secret` restores the soft-deleted secret with all its versions. Purging is blocked by purge protection and would destroy the old versions anyway, and `restore_secret_backup` needs bytes from an earlier `backup_secret` call.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-keyvault-secrets/azure.keyvault.secrets.secretclient',
  },
  {
    id: 'kv-set-expiry', skill: 'keyvault', topic: 'Secret rotation',
    q: 'Your rotation function is triggered by the `Microsoft.KeyVault.SecretNearExpiry` Event Grid event. When the function stores the new password, the next rotation must happen automatically. Which argument completes the call?',
    code: `from datetime import datetime, timedelta, timezone

client.set_secret(
  "sql-admin-password",
  new_password,
  ______=datetime.now(timezone.utc) + timedelta(days=60),
)`,
    options: ['`not_before`', '`content_type`', '`tags`', '`expires_on`'],
    answers: [3],
    explanation: '`SecretNearExpiry` fires 30 days before the expiration date, so each new version must have `expires_on` set. `not_before` sets an activation date and doesn\'t produce near-expiry events.',
    link: 'https://learn.microsoft.com/en-us/azure/event-grid/event-schema-key-vault',
  },
  {
    id: 'kv-list-versions', skill: 'keyvault', topic: 'Key Vault SDK',
    q: 'You need to print the value of every version of the secret `api-key`. How should you complete the loop?',
    code: `for props in client.list_properties_of_secret_versions("api-key"):
  print(props.version, ______)`,
    options: [
      '`props.value`',
      '`client.get_secret_properties(props.version).value`',
      '`client.get_deleted_secret("api-key").value`',
      '`client.get_secret("api-key", props.version).value`',
    ],
    answers: [3],
    explanation: 'The `list_properties_of_*` methods return `SecretProperties` without values, so you must call `get_secret` with the version for each one. `get_deleted_secret` only works for soft-deleted secrets.',
    link: 'https://learn.microsoft.com/en-us/python/api/azure-keyvault-secrets/azure.keyvault.secrets.secretclient',
  },
  {
    id: 'kv-dual-rotation', skill: 'keyvault', topic: 'Secret rotation',
    q: 'Apps read a storage account key from a Key Vault secret and cache it for hours. When the key rotates, apps still using the cached key must keep working until their next refresh. Which rotation design should you use?',
    options: [
      'On `SecretNearExpiry`, regenerate the key in the current version and store it as a new version',
      'On `SecretNearExpiry`, store both keys comma-separated in one new version of the secret',
      'On `SecretNearExpiry`, regenerate the key not in the current version and store it as a new version',
      'On `SecretNearExpiry`, regenerate the key and disable all apps\' caching until they restart',
    ],
    answers: [2],
    explanation: 'The dual-credential pattern alternates between key1 and key2, so the key that apps currently hold stays valid for a full rotation cycle. Regenerating the current key breaks every cached copy immediately.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/secrets/tutorial-rotation-dual',
  },
  {
    id: 'kv-throttling', skill: 'keyvault', topic: 'Caching & throttling',
    q: 'A high-traffic API reads the same Key Vault secret on every request and starts receiving HTTP 429 responses. Which two actions follow Key Vault guidance? (Choose two.)',
    options: [
      'Cache the secret in memory and re-read it only when the cached value stops working',
      'Retry 429 responses immediately in a tight loop',
      'Retry 429 responses with exponential backoff',
      'Create a new `SecretClient` for every request',
    ],
    answers: [0, 2],
    explanation: 'Key Vault recommends caching secrets in memory and retrying throttled requests with exponential backoff (for example 1, 2, 4, 8, 16 seconds). Immediate retries add load and keep the client throttled.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/overview-throttling',
  },
  {
    id: 'kv-private-endpoint-dns', skill: 'keyvault', topic: 'Network security',
    q: 'You created a private endpoint (sub-resource `vault`) for `kv-contoso` and denied public access. From a VM in the same VNet, requests fail and `nslookup` returns the output below. What is the most likely cause?',
    code: `> nslookup kv-contoso.vault.azure.net
Non-authoritative answer:
Name:    azkms-prod-weu-b.westeurope.cloudapp.azure.com
Address: 52.157.x.x
Aliases: kv-contoso.vault.azure.net
         kv-contoso.privatelink.vaultcore.azure.net`,
    options: [
      'The private endpoint must use the `secrets` sub-resource instead of `vault`',
      'The `privatelink.vaultcore.azure.net` zone isn\'t linked to the VNet',
      'The VM\'s managed identity lacks the Key Vault Secrets User role',
      'The vault firewall must also allow trusted Microsoft services',
    ],
    answers: [1],
    explanation: 'Inside the VNet the vault name should resolve through `privatelink.vaultcore.azure.net` to a private IP. A public IP means the private DNS zone isn\'t configured or linked, so traffic goes to the blocked public endpoint.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/private-link-service',
  },
  {
    id: 'kv-appservice-uami', skill: 'keyvault', topic: 'App Service Key Vault references',
    q: 'A web app has only a user-assigned managed identity, which has the Key Vault Secrets User role. Its Key Vault references show an error status. What should you run to fix this?',
    code: `identityResourceId=$(az identity show \\
  --resource-group rg-web --name id-web \\
  --query id -o tsv)

az webapp update --resource-group rg-web --name app-web \\
  --set ______=\$identityResourceId`,
    options: ['`identity.type`', '`keyVaultReferenceIdentity`', '`siteConfig.vnetRouteAllEnabled`', '`clientCertEnabled`'],
    answers: [1],
    explanation: 'Key Vault references use the system-assigned identity by default. To use a user-assigned identity, set the app\'s `keyVaultReferenceIdentity` property to the identity\'s resource ID.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'kv-appservice-vnet', skill: 'keyvault', topic: 'App Service Key Vault references',
    q: 'A Linux App Service app (Premium v3) resolves Key Vault references. After the vault\'s public network access is restricted to a private endpoint in `vnet-prod`, the references fail. The identity\'s role assignment is correct. Which two actions should you take? (Choose two.)',
    options: [
      'Configure VNet integration for the app into a subnet that can reach the private endpoint',
      'Add `SecretVersion` to every Key Vault reference',
      'Set `WEBSITE_SKIP_CONTENTSHARE_VALIDATION` to `1`',
      'Set `vnetRouteAllEnabled` to `true` on the app',
    ],
    answers: [0, 3],
    explanation: 'A network-restricted vault requires the app to reach it through VNet integration, and Linux apps must route all traffic through the VNet (`vnetRouteAllEnabled`) for references to resolve. `WEBSITE_SKIP_CONTENTSHARE_VALIDATION` only applies to the content share connection string.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-key-vault-references',
  },
  {
    id: 'kv-containerapps-ref', skill: 'keyvault', topic: 'Container Apps secrets',
    q: 'You create a container app with a secret that references Key Vault in a single command. Why does the command use a user-assigned identity in `identityref` instead of the system-assigned identity?',
    code: `az containerapp create \\
  --resource-group rg-orders --name ca-orders \\
  --environment cae-prod --image myacr.azurecr.io/orders:1.4 \\
  --user-assigned \$UAMI_ID \\
  --secrets "db-conn=keyvaultref:https://kv-orders.vault.azure.net/secrets/db-conn,identityref:\$UAMI_ID" \\
  --env-vars "DB_CONNECTION=secretref:db-conn"`,
    options: [
      'The system-assigned identity doesn\'t exist yet, so it can\'t be granted vault access in advance',
      'Container Apps Key Vault references never support system-assigned identities at all',
      'Only user-assigned identities can pass the vault firewall via trusted service bypass',
      'System-assigned identities can\'t be assigned the Key Vault Secrets User role',
    ],
    answers: [0],
    explanation: 'The system-assigned identity is created with the app, so it can\'t already have vault access when `az containerapp create` resolves the reference. You can use `identity: "system"` later, after the app exists and has been granted access.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets',
  },
  {
    id: 'kv-containerapps-refresh', skill: 'keyvault', topic: 'Container Apps secrets',
    q: 'A container app secret references a Key Vault secret URI without a version, and an environment variable uses it through `secretRef`. A new version of the Key Vault secret is created. Which two statements are true? (Choose two.)',
    options: [
      'You must redeploy the app to read the new value',
      'Container Apps retrieves the latest version within 30 minutes',
      'Active revisions that reference the secret in an environment variable restart automatically',
      'A new revision is created with the new secret value',
    ],
    answers: [1, 2],
    explanation: 'Versionless references pick up the latest version within 30 minutes, and active revisions that use the secret in environment variables are restarted to load it. Secrets are app-scoped, so changing them doesn\'t create a new revision.',
    link: 'https://learn.microsoft.com/en-us/azure/container-apps/manage-secrets',
  },
  {
    id: 'kv-rbac-default', skill: 'keyvault', topic: 'Key Vault RBAC',
    q: 'Your IaC creates a new key vault using control-plane API version 2026-02-01 and doesn\'t set `enableRbacAuthorization`. Your app\'s identity has an access policy granting Get on secrets but gets 403 errors. Why?',
    options: [
      'New vaults default to the Azure RBAC model, so access policies are ignored',
      'Access policies on new vaults apply only to keys and certificates',
      'Soft delete must be disabled before access policies take effect',
      'Access policies take up to 24 hours to propagate to the data plane',
    ],
    answers: [0],
    explanation: 'Starting with API version 2026-02-01, new vaults default to `enableRbacAuthorization = true`. Grant a data-plane role such as Key Vault Secrets User instead of relying on the legacy access policies.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/access-control-default',
  },
  {
    id: 'kv-recover-vault', skill: 'keyvault', topic: 'Soft delete & purge protection',
    q: 'An RBAC-enabled vault was deleted by mistake and you recovered it from soft delete. The secrets are back, but apps get 403 errors and the `SecretNearExpiry` rotation function no longer runs. What should you do?',
    options: [
      'Wait up to 24 hours for the restored role assignments to propagate',
      'Purge the vault and re-create it with the same name and secrets',
      'Enable purge protection so the vault\'s settings are reactivated',
      'Re-create the role assignments and the Event Grid subscription',
    ],
    answers: [3],
    explanation: 'Soft-deleting a vault deletes its RBAC role assignments and Event Grid subscriptions, and recovering the vault doesn\'t restore them. You must add them again.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/soft-delete-overview',
  },
  {
    id: 'kv-firewall-trusted', skill: 'keyvault', topic: 'Network security',
    q: 'You need to block all public internet access to a vault except from an on-premises range and from trusted Microsoft services. Which Bicep `networkAcls` settings meet the requirement?',
    code: `properties: {
  networkAcls: {
    defaultAction: ______
    bypass: ______
    ipRules: [
      { value: '203.0.113.0/24' }
    ]
  }
}`,
    options: [
      '`defaultAction: \'Allow\'` and `bypass: \'AzureServices\'`',
      '`defaultAction: \'Deny\'` and `bypass: \'None\'`',
      '`defaultAction: \'Deny\'` and `bypass: \'AzureServices\'`',
      '`defaultAction: \'Allow\'` and `bypass: \'None\'`',
    ],
    answers: [2],
    explanation: '`defaultAction: \'Deny\'` turns on the firewall so only listed IP ranges and VNets get through, and `bypass: \'AzureServices\'` lets trusted Microsoft services in. With `Allow`, the IP rules have no effect.',
    link: 'https://learn.microsoft.com/en-us/azure/key-vault/general/network-security',
  },

  // ---------------------------------------------------------------------------
  // Azure App Configuration
  // ---------------------------------------------------------------------------
  {
    id: 'appcfg-labels', skill: 'appconfig', topic: 'Keys & labels',
    q: 'You use one App Configuration store for Development and Production. `Search:Endpoint` must have a different value in each environment, and app code must read the same key name everywhere. What should you do?',
    options: [
      'Create keys `Search:Endpoint:Dev` and `Search:Endpoint:Prod` and pick one in code',
      'Use one key with labels `Development` and `Production` and filter by label at load',
      'Store both values in one JSON key-value and parse the environment entry in code',
      'Use tags `env=dev` and `env=prod` on two key-values named `Search:Endpoint`',
    ],
    answers: [1],
    explanation: 'The key plus label is the unique identity of a key-value, so labels create environment-specific variants of one key. Two key-values can\'t share the same key and label, so tags alone can\'t distinguish them.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-key-value#label-keys',
  },
  {
    id: 'appcfg-kvref', skill: 'appconfig', topic: 'Key Vault references',
    q: 'App Configuration contains a Key Vault reference for `Db:Password`. A Python app loads it with the App Configuration provider. Which access is required?',
    options: [
      'App Configuration\'s identity needs Secrets User; the app needs Data Reader',
      'The app\'s identity needs only App Configuration Data Reader on the store',
      'The app\'s identity needs Data Reader on the store and Secrets User on the vault',
      'The app\'s identity needs only Key Vault Secrets User on the vault',
    ],
    answers: [2],
    explanation: 'App Configuration stores only the secret URI. The provider in the app reads the reference from App Configuration and then calls Key Vault with the app\'s own credential, so the app needs both permissions.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/use-key-vault-references-dotnet-core',
  },
  {
    id: 'appcfg-sentinel', skill: 'appconfig', topic: 'Dynamic refresh',
    q: 'You often update several related key-values together. Running apps must reload configuration once, and only after all the updates are complete. What should you do?',
    options: [
      'Restart the app after updating all of the related keys',
      'Set `refresh_interval` to 1 second and watch every key',
      'Store all related settings together in one JSON key-value',
      'Watch a sentinel key with `refresh_on` and update it last',
    ],
    answers: [3],
    explanation: 'When a watched sentinel key changes, the provider reloads all configuration. Updating it last gives one consistent reload instead of partial updates.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/enable-dynamic-configuration-python',
  },
  {
    id: 'appcfg-role', skill: 'appconfig', topic: 'Access control',
    q: 'A container app authenticates to App Configuration with its managed identity and must only read key-values. Which role should you assign on the store?',
    options: ['App Configuration Data Reader', 'Reader', 'App Configuration Contributor', 'App Configuration Data Owner'],
    answers: [0],
    explanation: 'App Configuration Data Reader grants read access to key-values through Microsoft Entra ID. The control-plane Reader role doesn\'t grant data access, and Data Owner adds write and delete.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-enable-rbac',
  },
  {
    id: 'appconfig-label-override', skill: 'appconfig', topic: 'Python provider',
    q: 'The store contains `Color` = `blue` (no label) and `Color` = `red` (label `Production`). What does `config["Color"]` return?',
    code: `from azure.appconfiguration.provider import load, SettingSelector
from azure.identity import DefaultAzureCredential

config = load(
  endpoint="https://appcs-shop.azconfig.io",
  credential=DefaultAzureCredential(),
  selects=[
    SettingSelector(key_filter="*", label_filter="\\0"),
    SettingSelector(key_filter="*", label_filter="Production"),
  ],
)
print(config["Color"])`,
    options: ['`blue`', '`red`', 'A list containing both values', 'A `KeyError`, because the key is ambiguous'],
    answers: [1],
    explanation: 'Selectors are applied in order, and when the same key appears in several selectors the later selector wins. `"\\0"` selects key-values without a label, which act as defaults that `Production` overrides.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-trim-prefix', skill: 'appconfig', topic: 'Python provider',
    q: 'The store contains `OrderApi:Db:Host`. You want app code to read the value as `config["Db:Host"]`. Which argument completes the code?',
    code: `config = load(
  endpoint=endpoint,
  credential=credential,
  selects=[SettingSelector(key_filter="OrderApi:*")],
  ______,
)
host = config["Db:Host"]`,
    options: ['`key_filter="Db:*"`', '`label_filter="OrderApi"`', '`trim_prefixes=["OrderApi:"]`', '`configuration_mapper="OrderApi:"`'],
    answers: [2],
    explanation: '`trim_prefixes` removes the listed prefixes from loaded keys. The selector limits loading to the app\'s keys, and `configuration_mapper` is a callback that modifies settings, not a prefix string.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-json', skill: 'appconfig', topic: 'Content types',
    q: 'You want the Python provider to return `Settings` as a Python dictionary so that `config["Settings"]["FontSize"]` returns the number `24`. How should you store the key-value?',
    options: [
      '`az appconfig kv set -n appcs-ui --key Settings --value \'{"FontSize": 24}\' --content-type application/json`',
      '`az appconfig kv set -n appcs-ui --key Settings --value \'{"FontSize": 24}\' --label json`',
      '`az appconfig kv set -n appcs-ui --key Settings:FontSize --value 24 --content-type text/plain`',
      '`az appconfig kv set -n appcs-ui --key Settings --value \'{"FontSize": 24}\' --tags type=json`',
    ],
    answers: [0],
    explanation: 'Values with a JSON content type such as `application/json` are deserialized into Python objects by the provider. Without it the value is returned as a plain string, whatever the label or tags.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-refresh-call', skill: 'appconfig', topic: 'Dynamic refresh',
    q: 'A Flask app loads configuration as shown. You update `Message` and then `Sentinel` in the store, but the app never shows the new message, even after 10 minutes. What is missing?',
    code: `config = load(
  endpoint=endpoint,
  credential=DefaultAzureCredential(),
  refresh_on=[WatchKey("Sentinel")],
  refresh_interval=60,
)

@app.route("/")
def index():
  return config["Message"]`,
    options: [
      'The route must call `config.refresh()`',
      '`refresh_enabled=True` must be added, because `refresh_on` doesn\'t enable refresh',
      '`Message` must also be added to `refresh_on`',
      '`refresh_interval` must be lower than 30 seconds',
    ],
    answers: [0],
    explanation: 'Refresh is activity-driven: the provider checks the watched keys only when the app calls `refresh()` and the interval has elapsed. Setting `refresh_on` already turns refresh on.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-refresh-interval', skill: 'appconfig', topic: 'Dynamic refresh',
    q: 'An API calls `config.refresh()` at the start of every request, at about 200 requests per second. Refresh was enabled without setting `refresh_interval`. How often does the provider check the store for changes?',
    options: [
      'At most every 30 seconds; earlier `refresh()` calls do nothing',
      'On every request, which quickly exhausts the store\'s quota',
      'Once per hour, because that is the default `refresh_interval`',
      'Only on restart, because `refresh_on` wasn\'t configured',
    ],
    answers: [0],
    explanation: 'The default refresh interval is 30 seconds, and calling `refresh()` before it elapses does nothing, so calling it on every request is cheap. If a refresh fails, the app keeps using the cached configuration.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-ff-enabled', skill: 'appconfig', topic: 'Feature flags',
    q: 'The `Beta` feature flag is enabled in the App Configuration Feature manager, but this code always prints `False`. What should you change?',
    code: `from azure.appconfiguration.provider import load
from featuremanagement import FeatureManager

config = load(endpoint=endpoint, credential=credential)
feature_manager = FeatureManager(config)
print(feature_manager.is_enabled("Beta"))`,
    options: [
      'Grant the identity App Configuration Data Owner',
      'Add `feature_flag_enabled=True` to `load`',
      'Add `SettingSelector(key_filter=".appconfig.featureflag/*")` to `selects`',
      'Call `feature_manager.refresh()` before `is_enabled`',
    ],
    answers: [1],
    explanation: 'Feature flags are loaded only when `feature_flag_enabled=True`. They are then exposed under `feature_management`, where `FeatureManager` reads them. Reading flags needs only Data Reader, not Data Owner.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-ff-refresh', skill: 'appconfig', topic: 'Feature flags',
    q: 'A Python app loads feature flags with `feature_flag_enabled=True`. When you turn off a flag in the portal, the running app must stop using the feature without a restart. Which two actions should you take? (Choose two.)',
    options: [
      'Set `feature_flag_refresh_enabled=True` in `load`',
      'Create a snapshot of the feature flags',
      'Set `replica_discovery_enabled=False`',
      'Call `config.refresh()` periodically during app activity',
    ],
    answers: [0, 3],
    explanation: '`feature_flag_refresh_enabled=True` makes the provider monitor loaded flags, independently of key-value refresh. As with all refresh in the provider, changes are applied only when the app calls `refresh()`.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-time-window', skill: 'appconfig', topic: 'Feature filters',
    q: 'A holiday promotion banner must turn on automatically on December 1 and off on December 26 without redeployment or manual toggling. Which feature flag configuration should you use?',
    options: ['A custom filter that reads the server clock', 'A Targeting filter', 'A Time window filter', 'Two labels, `on` and `off`, switched by a scheduled job'],
    answers: [2],
    explanation: 'The built-in Time window filter enables a flag only between a start and an end time. Targeting controls which users or groups see a feature, not when.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/howto-feature-filters',
  },
  {
    id: 'appconfig-targeting', skill: 'appconfig', topic: 'Feature filters',
    q: 'You need to roll out a new checkout flow to the `beta-testers` group and to 10% of all other users, with the same user always getting the same result. Which built-in filter should you use?',
    options: ['Time window', 'Percentage', 'Random', 'Targeting'],
    answers: [3],
    explanation: 'The Targeting filter enables features for specific users and groups plus a default rollout percentage, consistently per user. Time window is time-based, and `Random` is only an example of a custom filter.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/howto-feature-filters',
  },
  {
    id: 'appconfig-custom-filter', skill: 'appconfig', topic: 'Feature filters',
    q: 'You added a custom filter named `Random` to the `Beta` flag in the portal and wrote the class below. At runtime, the `evaluate` method is never called. What is missing?',
    code: `import random
from featuremanagement import FeatureFilter

@FeatureFilter.alias("Random")
class RandomFilter(FeatureFilter):
  def evaluate(self, context, **kwargs):
    value = context.get("parameters", {}).get("Value", 0)
    return random.randint(0, 100) < value

feature_manager = FeatureManager(config)`,
    options: [
      'Rename the class to `Random` so the alias matches',
      '`FeatureManager(config, feature_filters=[RandomFilter()])`',
      'Mark `evaluate` as `async def evaluate(...)`',
      '`FeatureManager(config, targeting_context_accessor=RandomFilter)`',
    ],
    answers: [1],
    explanation: 'Custom filters must be registered with `FeatureManager` through `feature_filters`; the alias maps the filter name in the flag to the class. Without registration, the feature manager has no implementation for the `Random` filter name.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/howto-feature-filters-python',
  },
  {
    id: 'appconfig-kv-credential', skill: 'appconfig', topic: 'Key Vault references',
    q: 'The store contains a Key Vault reference, and the app\'s identity has Key Vault Secrets User. Loading fails when the provider tries to resolve the reference. How should you fix the code?',
    code: `from azure.appconfiguration.provider import load
from azure.identity import DefaultAzureCredential

credential = DefaultAzureCredential()
config = load(
  endpoint="https://appcs-orders.azconfig.io",
  credential=credential,
)`,
    options: [
      'Add `keyvault_credential=credential` to `load`',
      'Add `feature_flag_enabled=True` to `load`',
      'Replace `endpoint` with `connection_string`',
      'Grant App Configuration\'s managed identity access to the vault',
    ],
    answers: [0],
    explanation: 'The provider resolves Key Vault references only when you supply `keyvault_credential`, `keyvault_client_configs` or a `secret_resolver`. The `credential` argument is used only for App Configuration itself.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-secret-refresh', skill: 'appconfig', topic: 'Key Vault references',
    q: 'An App Configuration Key Vault reference points to a versionless secret URI. A rotation function adds new secret versions in Key Vault but never changes App Configuration. The app calls `refresh()` regularly but keeps the old secret. What should you add to `load`?',
    options: ['`refresh_on=[WatchKey("Db:Password")]`', '`replica_discovery_enabled=True`', '`secret_refresh_interval=3600`', '`startup_timeout=3600`'],
    answers: [2],
    explanation: '`secret_refresh_interval` makes the provider refetch secrets from Key Vault after the interval when `refresh()` is called, even when nothing changed in App Configuration. Watching the reference key doesn\'t help, because its value (the URI) never changes.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-snapshot-load', skill: 'appconfig', topic: 'Snapshots',
    q: 'You want release 2.3 to load exactly the configuration captured in the snapshot `release-2.3`. Which selector should you use?',
    code: `config = load(
  endpoint=endpoint,
  credential=credential,
  selects=[______],
)`,
    options: [
      '`SettingSelector(key_filter="*", label_filter="release-2.3")`',
      '`SettingSelector(snapshot_name="release-2.3", label_filter="\\0")`',
      '`SettingSelector(key_filter="release-2.3/*")`',
      '`SettingSelector(snapshot_name="release-2.3")`',
    ],
    answers: [3],
    explanation: 'A snapshot selector uses `snapshot_name` alone, because it can\'t be combined with key, label or tag filters. A label filter selects live key-values, which can still change, unlike the immutable snapshot.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/reference-python-provider',
  },
  {
    id: 'appconfig-snapshot-facts', skill: 'appconfig', topic: 'Snapshots',
    q: 'You plan to use App Configuration snapshots as last-known-good configuration for rollbacks. Which two statements are true? (Choose two.)',
    options: [
      'You can edit a key-value inside a snapshot after it is created',
      'Snapshots are immutable and can be archived and recovered, but not deleted',
      'An identity with only App Configuration Data Reader can create snapshots',
      'Creating a snapshot requires read access to key-values and write access to snapshots, such as App Configuration Data Owner',
    ],
    answers: [1, 3],
    explanation: 'Snapshots can\'t be edited or deleted; you can archive them, and archived snapshots expire after their retention period. Creating one needs key-value read plus snapshot write permissions, which Data Owner has and Data Reader doesn\'t.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-snapshots',
  },
  {
    id: 'appconfig-contributor-keys', skill: 'appconfig', topic: 'Access control',
    q: 'Operators have the App Configuration Contributor role so they can manage stores. A review finds that they can also read all key-values even though they have no data-plane role. Why?',
    options: [
      'App Configuration Contributor includes the Data Reader role',
      'Their old data role assignments take 15 minutes to be removed',
      'App Configuration Contributor can read the store\'s access keys',
      'Key-values without a label are readable by any control-plane role',
    ],
    answers: [2],
    explanation: 'App Configuration Contributor can list access keys, and an access key gives full data access. To prevent this, disable access-key authentication so only Microsoft Entra data roles grant access.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-enable-rbac',
  },
  {
    id: 'appconfig-disable-local-auth', skill: 'appconfig', topic: 'Access control',
    q: 'You deploy this Bicep change to an existing store. A legacy service still connects with `load(connection_string=...)`. What happens to the legacy service?',
    code: `resource store 'Microsoft.AppConfiguration/configurationStores@2023-03-01' = {
  name: 'appcs-orders'
  location: location
  sku: { name: 'standard' }
  properties: {
    disableLocalAuth: true
  }
}`,
    options: [
      'It keeps working until the access keys are regenerated',
      'It keeps working, but in read-only mode',
      'It works again if you set `disableLocalAuth` back to `false`, because the old keys are restored',
      'It starts failing, because access keys are deleted and only Microsoft Entra ID requests succeed',
    ],
    answers: [3],
    explanation: 'Disabling access-key authentication deletes all access keys, so clients using connection strings fail. Re-enabling it generates new keys, so the old connection string still fails.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/howto-disable-access-key-authentication',
  },
  {
    id: 'appconfig-replicas', skill: 'appconfig', topic: 'Geo-replication',
    q: 'An app in West Europe and North Europe uses an App Configuration store in the Developer tier. You need configuration reads to keep working during a regional outage of the store, without changing app code. What should you do?',
    options: [
      'Create a second store in North Europe and copy keys with `az appconfig kv import`',
      'Upgrade the store to Standard or Premium and add a replica in North Europe',
      'Add a replica in North Europe, and set `replica_discovery_enabled=True`',
      'Create a snapshot and load it from a local file during outages',
    ],
    answers: [1],
    explanation: 'Geo-replication isn\'t available in the Free or Developer tiers. Once a replica exists, providers discover replicas automatically and fail over, so no code change is needed.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/concept-geo-replication',
  },
  {
    id: 'appconfig-tiers', skill: 'appconfig', topic: 'Tiers & limits',
    q: 'A team\'s App Configuration store returns HTTP 429 every afternoon and starts working again after midnight UTC. Which tier is the store most likely using?',
    options: ['Free', 'Developer', 'Standard', 'Premium'],
    answers: [0],
    explanation: 'The Free tier allows 1,000 requests per day, and once that\'s exceeded requests return 429 until midnight UTC. Developer and Standard have hourly quotas, and Premium has no request quota.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/faq',
  },
  {
    id: 'appconfig-appservice-ref', skill: 'appconfig', topic: 'App Service references',
    q: 'An existing App Service app reads its feature color from the app setting `COLOR`. Without changing code, you want the value to come from the `Demo:Color` key with label `prod` in App Configuration. Which app setting value should you use?',
    options: [
      '`@Microsoft.AppConfiguration(Endpoint=https://appcs-demo.azconfig.io; Key=Demo:Color; Label=prod)`',
      '`@Microsoft.KeyVault(SecretUri=https://appcs-demo.azconfig.io/kv/Demo:Color?label=prod)`',
      '`@Microsoft.AppConfiguration(StoreName=appcs-demo; KeyName=Demo:Color; Label=prod)`',
      '`@AppConfiguration(Endpoint=https://appcs-demo.azconfig.io; Key=Demo:Color@prod)`',
    ],
    answers: [0],
    explanation: 'App Service and Functions resolve `@Microsoft.AppConfiguration(Endpoint=...; Key=...; Label=...)` references with the app\'s managed identity, which needs App Configuration Data Reader. `@Microsoft.KeyVault` references Key Vault secrets only.',
    link: 'https://learn.microsoft.com/en-us/azure/app-service/app-service-configuration-references',
  },
  {
    id: 'appconfig-set-keyvault', skill: 'appconfig', topic: 'Key Vault references',
    q: 'You need App Configuration key `Db:Password` to reference the latest version of a Key Vault secret, so that apps always resolve the current version. Which command should you run?',
    code: `az appconfig kv set-keyvault \\
  --name appcs-orders \\
  --key Db:Password \\
  --secret-identifier ______`,
    options: [
      '`https://kv-orders.vault.azure.net/secrets/db-password/3f2a9c1e7b6d4e0f`',
      '`https://kv-orders.vault.azure.net/secrets/db-password`',
      '`kv-orders/db-password:latest`',
      '`@Microsoft.KeyVault(VaultName=kv-orders;SecretName=db-password)`',
    ],
    answers: [1],
    explanation: 'Omitting the version from the secret identifier creates a reference to the latest version. Including a version pins the reference, and the `@Microsoft.KeyVault(...)` syntax is for App Service app settings.',
    link: 'https://learn.microsoft.com/en-us/cli/azure/appconfig/kv',
  },
  {
    id: 'appconfig-separate-stores', skill: 'appconfig', topic: 'Keys & labels',
    q: 'Developers must be able to edit Development configuration but must have no access at all to Production configuration. Which design should you use?',
    options: [
      'One store with `Development` and `Production` labels',
      'One store with key prefixes `Dev/` and `Prod/`',
      'A separate App Configuration store for each environment',
      'One store with tags `env=dev` and `env=prod`',
    ],
    answers: [2],
    explanation: 'Access control in App Configuration is applied per store, so security isolation between environments needs separate stores. Labels and prefixes organize settings but don\'t restrict who can read them.',
    link: 'https://learn.microsoft.com/en-us/azure/azure-app-configuration/faq',
  },
];
