import type { Lab } from './types';
import { outcomeMarkup } from './types';
import { mountFormSimulation } from './form';

export function simulateScaling(trigger: string, maximum: number): { replicas: number; remaining: number } {
  const replicas = trigger === 'queue' ? Math.min(3, Math.max(0, maximum)) : 0;
  return { replicas, remaining: 24 - replicas * 8 };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Scaling flow: queue, scaler, replicas, processing">
      <div><span>01</span><strong>Queue</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Scaler</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>Replicas</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>Work</strong></div>
    </div>
    <section class="lab-card lab-question">
      <p class="lab-step">SCENARIO</p><h2>A queue suddenly has 24 jobs</h2>
      <p class="muted small">The app starts at zero replicas. In this example, each replica can process 8 jobs in the next interval. Choose a rule that handles the burst.</p>
    </section>
    <form class="lab-card" id="scaling-form">
      <p class="lab-step">CONFIGURE SCALING</p><h2>Respond to the event</h2>
      <label for="scaling-trigger">Scale trigger</label>
      <select id="scaling-trigger" name="trigger"><option value="http">HTTP requests</option><option value="queue">Queue messages</option></select>
      <label for="scaling-max">Maximum replicas</label>
      <select id="scaling-max" name="maximum"><option value="1">1 replica</option><option value="3">3 replicas</option></select>
      <button class="primary lab-button" type="submit">Simulate burst <span aria-hidden="true">→</span></button>
    </form>
    <section class="lab-card"><p class="lab-step">SCALING TRACE</p><h2>Inspect the backlog</h2>
      <div id="scaling-output" aria-live="polite"><p class="muted small">Run the simulation to see replicas and remaining work.</p></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  mountFormSimulation(root, complete, {
    form: '#scaling-form', output: '#scaling-output', changed: 'Settings changed. Simulate the burst again.',
    run(data) {
      const result = simulateScaling(String(data.get('trigger')), Number(data.get('maximum')));
      const success = result.remaining === 0;
      return {
        success,
        html: `<ol class="lab-trace">
          <li><span>Waiting jobs</span><strong>24</strong></li><li><span>Active replicas</span><strong>${result.replicas}</strong></li>
          <li><span>Jobs left after interval</span><strong>${result.remaining}</strong></li></ol>
          ${outcomeMarkup({ success, message: success ? 'The replicas process all 24 jobs in this example.' : 'The backlog is not cleared in the interval.', explanation: 'A queue-based rule responds to queue activity; the maximum replica count limits capacity. Real scaling depends on the configured scaler, thresholds and timing.' })}`,
      };
    },
  });
}

export const scalingLab: Lab = {
  id: 'scaling', domain: 'containers', title: 'Scale a queue worker',
  description: 'Watch an event-driven worker scale to handle a burst.',
  goal: 'Clear the sample queue in one processing interval.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/container-apps/scale-app',
  render, mount,
};
