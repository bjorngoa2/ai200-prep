import type { Lab } from './types';
import { outcomeMarkup } from './types';
import { replayMotion, stopMotion } from './motion';

type Plan = 'Basic' | 'Premium';
type CachedPlan = Plan | null;

export function updateCache(invalidate: boolean): { source: Plan; cache: CachedPlan } {
  return { source: 'Premium', cache: invalidate ? null : 'Basic' };
}

export function readCache(source: Plan, cache: CachedPlan): { value: Plan; cache: Plan; hit: boolean } {
  return cache === null ? { value: source, cache: source, hit: false } : { value: cache, cache, hit: true };
}

function render(): string {
  return `
    <div class="lab-flow" aria-label="Cache-aside flow: source, cache, application, user">
      <div><span>01</span><strong>Source</strong></div><b aria-hidden="true">→</b>
      <div><span>02</span><strong>Cache</strong></div><b aria-hidden="true">→</b>
      <div><span>03</span><strong>App</strong></div><b aria-hidden="true">→</b>
      <div><span>04</span><strong>User</strong></div>
    </div>
    <section class="lab-card lab-question"><p class="lab-step">SCENARIO</p><h2>A customer changes plans</h2>
      <p class="muted small">The source and cache both start at Basic. Change the source to Premium, then read the plan before the cache entry expires.</p>
    </section>
    <section class="lab-card"><p class="lab-step">CHOOSE A CACHE POLICY</p><h2>Update and read</h2>
      <label for="cache-policy">When the source changes</label>
      <select id="cache-policy"><option value="keep">Leave the cached value unchanged</option><option value="invalidate">Invalidate the cached entry</option></select>
      <div class="lab-cache-values" data-motion-area aria-label="Current values" aria-live="polite">
        <div><span>Source</span><strong id="cache-source">Basic</strong></div>
        <div><span>Cache</span><strong id="cache-value">Basic</strong></div>
        <div><span>App</span><strong id="cache-app">—</strong></div>
      </div>
      <button class="lab-replay" id="cache-replay" type="button" hidden>↻ Replay value changes</button>
      <button class="primary lab-button" id="cache-update" type="button">Update source to Premium <span aria-hidden="true">→</span></button>
      <button class="secondary lab-button" id="cache-read" type="button" disabled>Read the plan <span aria-hidden="true">→</span></button>
      <button class="secondary lab-button" id="cache-reset" type="button">Reset simulation</button>
      <div id="cache-output" aria-live="polite"></div>
    </section>`;
}

function mount(root: HTMLElement, complete: () => void): void {
  const policy = root.querySelector<HTMLSelectElement>('#cache-policy')!;
  const sourceValue = root.querySelector<HTMLElement>('#cache-source')!;
  const cacheValue = root.querySelector<HTMLElement>('#cache-value')!;
  const appValue = root.querySelector<HTMLElement>('#cache-app')!;
  const values = root.querySelector<HTMLElement>('.lab-cache-values')!;
  const replay = root.querySelector<HTMLButtonElement>('#cache-replay')!;
  const update = root.querySelector<HTMLButtonElement>('#cache-update')!;
  const read = root.querySelector<HTMLButtonElement>('#cache-read')!;
  const output = root.querySelector<HTMLElement>('#cache-output')!;
  let source: Plan = 'Basic';
  let cache: CachedPlan = 'Basic';
  let app: Plan | null = null;
  function display(animateChanges = true): void {
    const items: [HTMLElement, string][] = [[sourceValue, source], [cacheValue, cache ?? 'Empty'], [appValue, app ?? '—']];
    for (const [element, value] of items) {
      element.parentElement!.toggleAttribute('data-motion-step', animateChanges && element.textContent !== value);
      element.textContent = value;
    }
    if (animateChanges) {
      replay.hidden = false;
      replayMotion(values);
    }
  }
  replay.addEventListener('click', () => replayMotion(values));
  update.addEventListener('click', () => {
    ({ source, cache } = updateCache(policy.value === 'invalidate'));
    display();
    policy.disabled = true;
    update.disabled = true;
    read.disabled = false;
    output.innerHTML = '<p class="lab-help">The source changed. Now read through the cache.</p>';
  });
  read.addEventListener('click', () => {
    const result = readCache(source, cache);
    cache = result.cache;
    app = result.value;
    display();
    const success = result.value === source;
    output.innerHTML = outcomeMarkup({
      success, message: `The app returned ${result.value} (${result.hit ? 'cache hit' : 'cache miss; loaded from the source'}).`,
      explanation: success ? 'Invalidation caused a miss, so cache-aside reloaded the current value.' : 'The old cache entry was still present. Reset and invalidate it when the source changes.',
    });
    if (success) complete();
  });
  root.querySelector('#cache-reset')!.addEventListener('click', () => {
    source = 'Basic'; cache = 'Basic'; app = null;
    stopMotion(values);
    display(false);
    replay.hidden = true;
    policy.disabled = false;
    update.disabled = false;
    read.disabled = true;
    output.innerHTML = '';
  });
}

export const cacheLab: Lab = {
  id: 'cache', domain: 'data', title: 'Fix a stale cache',
  description: 'Update data, observe a cache hit, and try invalidation.',
  goal: 'Return the updated plan before the cached entry expires.',
  learnUrl: 'https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside',
  hasMotion: true, render, mount,
};
