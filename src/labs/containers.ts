import type { Lab, LabOutcome } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

interface DeploymentConfig {
  registryAccess: boolean;
  targetPort: number;
  healthyProbe: boolean;
}

export function simulateDeployment(config: DeploymentConfig): { stages: string[]; failedAt: number | null; outcome: LabOutcome } {
  if (!config.registryAccess) return {
    stages: ['Image pull failed', 'Not started', 'Not checked', 'Unavailable'],
    failedAt: 0,
    outcome: { success: false, message: 'The image cannot be pulled from the private registry.', explanation: 'Give the app identity permission to pull the image before checking probes or ingress.' },
  };
  if (!config.healthyProbe) return {
    stages: ['Image pulled', 'Container started', 'Probe failed', 'Unavailable'],
    failedAt: 2,
    outcome: { success: false, message: 'The revision starts but fails its readiness probe.', explanation: 'Point the readiness probe at an endpoint and port the app actually serves.' },
  };
  if (config.targetPort !== 8080) return {
    stages: ['Image pulled', 'Container started', 'Probe passed', 'Wrong target port'],
    failedAt: 3,
    outcome: { success: false, message: 'The revision is ready, but ingress cannot reach the application.', explanation: 'Set the ingress target port to 8080, the port the container listens on.' },
  };
  return {
    stages: ['Image pulled', 'Container started', 'Probe passed', 'Request served'],
    failedAt: null,
    outcome: { success: true, message: 'The request reaches the healthy revision.', explanation: 'Registry access, readiness and ingress must all work. Actual role assignments depend on the registry permission mode.' },
  };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Deployment flow: registry, container, readiness, ingress">
      <div><span>01</span><strong>Registry</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Container</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>Probe</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Ingress</strong></div>
    </div>
    <section class="lab-card lab-question">
      <p class="lab-step">SCENARIO</p><h2>A revision won’t serve traffic</h2>
      <p class="muted small">The private image is in Azure Container Registry. The app listens on port 8080 and exposes <code>/health</code> on that port.</p>
    </section>
    <form class="lab-card" id="deployment-form">
      <p class="lab-step">CONFIGURE THE REVISION</p><h2>Fix the deployment</h2>
      <label for="registry-access">Registry access</label>
      <select id="registry-access" name="registry">
        <option value="none">No image-pull permission</option><option value="managed">Managed identity with image-pull permission</option>
      </select>
      <label for="readiness-probe">Readiness probe</label>
      <select id="readiness-probe" name="probe">
        <option value="wrong">HTTP /health on port 80</option><option value="correct">HTTP /health on port 8080</option>
      </select>
      <label for="ingress-port">Ingress target port</label>
      <select id="ingress-port" name="port"><option value="80">80</option><option value="8080">8080</option></select>
      <button class="primary lab-button" type="submit">Deploy and test <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card">
      <p class="lab-step">DEPLOYMENT TRACE</p><h2>Follow the request</h2>
      <div id="deployment-output" aria-live="polite"><p class="muted small">Deploy to see the simulated trace.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#deployment-form', output: '#deployment-output', changed: 'Settings changed. Deploy again to update the trace.',
    run(data) {
      const result = simulateDeployment({
        registryAccess: data.get('registry') === 'managed',
        healthyProbe: data.get('probe') === 'correct',
        targetPort: Number(data.get('port')),
      });
      const labels = ['Registry', 'Container', 'Readiness', 'Ingress'];
      return {
        success: result.outcome.success,
        html: `<div data-motion-area><ol class="lab-trace deployment-trace">${result.stages.map((stage, index) => {
          const status = result.failedAt === null || index < result.failedAt ? 'done' : index === result.failedAt ? 'failed' : 'pending';
          const icon = status === 'done' ? '✓' : status === 'failed' ? '!' : '–';
          return `<li class="trace-${status}" ${status === 'pending' ? '' : 'data-motion-step'}><span><span aria-hidden="true">${icon}</span> ${labels[index]}</span><strong>${stage}</strong></li>`;
        }).join('')}</ol></div>
        <button class="lab-replay" type="button" data-replay-motion>↻ Replay trace animation</button>${outcomeMarkup(result.outcome)}`,
      };
    },
  });
}

export const containersLab: Lab = {
  id: 'containers', domain: 'containers', title: 'Get a container online',
  description: 'Trace a deployment from registry to healthy ingress.',
  goal: 'Get a request to the healthy revision.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/container-apps/health-probes',
  hasMotion: true, render, mount,
};
