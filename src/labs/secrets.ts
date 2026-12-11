import type { Lab, LabOutcome } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

export function simulateSecretAccess(identity: string, role: string): LabOutcome {
  if (role === 'reader') return {
    success: false, message: 'Key Vault Reader can see metadata, not the secret value.',
    explanation: 'A secret read requires a data-plane role that grants access to secret contents.',
  };
  if (identity !== 'managed' || role !== 'user') return {
    success: false, message: 'The application can read the secret, but this configuration does not meet the goal.',
    explanation: 'Use a managed identity and grant the least-privilege Key Vault Secrets User role for reading secrets.',
  };
  return {
    success: true, message: 'The managed identity can read the secret without a stored credential.',
    explanation: 'Key Vault Secrets User grants secret-value read access under the Azure RBAC permission model.',
  };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Secret access flow: app, identity, role, Key Vault">
      <div><span>01</span><strong>App</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Identity</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>Role</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Vault</strong></div>
    </div>
    <section class="lab-card lab-question"><p class="lab-step">SCENARIO</p><h2>Read a secret safely</h2>
      <p class="muted small">An Azure app needs to read a secret from a vault using Azure RBAC. It must not store a credential or manage secrets.</p>
    </section>
    <form class="lab-card" id="secret-form"><p class="lab-step">CONFIGURE ACCESS</p><h2>Choose identity and role</h2>
      <label for="secret-identity">Application authentication</label>
      <select id="secret-identity" name="identity"><option value="credential">Stored application credential</option><option value="managed">Managed identity</option></select>
      <label for="secret-role">Vault role</label>
      <select id="secret-role" name="role"><option value="reader">Key Vault Reader</option><option value="officer">Key Vault Secrets Officer</option><option value="user">Key Vault Secrets User</option></select>
      <button class="primary lab-button" type="submit">Try to read <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card"><p class="lab-step">ACCESS TRACE</p><h2>Inspect the result</h2>
      <div id="secret-output" aria-live="polite"><p class="muted small">Try the configuration to see the simulated result.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#secret-form', output: '#secret-output', changed: 'Settings changed. Try the read again.',
    run(data) {
      const outcome = simulateSecretAccess(String(data.get('identity')), String(data.get('role')));
      return { html: outcomeMarkup(outcome), success: outcome.success };
    },
  });
}

export const secretsLab: Lab = {
  id: 'secrets', domain: 'secure', title: 'Secure a secret',
  description: 'Choose a passwordless identity and least-privilege vault role.',
  goal: 'Read the secret without storing credentials or granting write access.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/key-vault/general/rbac-guide',
  render, mount,
};
