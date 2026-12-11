import { DOMAINS } from '../skills';
import { ragLab } from '../rag-lab';
import { containersLab } from './containers';
import { scalingLab } from './scaling';
import { cosmosLab } from './cosmos';
import { cacheLab } from './cache';
import { messagingLab } from './messaging';
import { monitoringLab } from './monitoring';
import { secretsLab } from './secrets';
import type { Lab } from './types';

export const LABS: readonly Lab[] = [
  containersLab, scalingLab, ragLab, cosmosLab, cacheLab, messagingLab, secretsLab, monitoringLab,
];

export function renderLabCatalog(completed: readonly string[], examInProgress: boolean, saved: boolean): string {
  const count = LABS.filter((lab) => completed.includes(lab.id)).length;
  return `
    <header class="lab-header">
      <button class="icon-button" data-action="home" aria-label="Back to home">✕</button>
      <span class="lab-badge">HANDS-ON LEARNING</span>
    </header>
    <main class="lab">
      <h1>Interactive labs</h1>
      <p class="lab-intro">Learn by experimenting. Change a system, run it, and follow what happens.</p>
      ${examInProgress ? '<p class="lab-alert">Your unfinished mock exam timer is still running.</p>' : ''}
      <p class="lab-note">Offline simulations with sample data. No Azure account, live resources or AI model needed.</p>
      <div class="lab-progress"><strong>${count} of ${LABS.length} challenges complete</strong><span>${saved ? 'Completion saved on this device' : 'Could not save completion; it is available only this session'} · separate from exam readiness</span></div>
      <h2>Choose a lab</h2>
      ${LABS.map((lab, index) => `
        <button class="lab-catalog-card" data-action="select-lab" data-lab="${lab.id}">
          <span class="lab-catalog-number">${String(index + 1).padStart(2, '0')}</span>
          <span class="lab-catalog-content">
            <span class="lab-step">${DOMAINS.find((domain) => domain.id === lab.domain)?.name ?? ''}</span>
            <strong>${lab.title}</strong><span class="muted small">${lab.description}</span>
            <span class="lab-catalog-status">${completed.includes(lab.id) ? '✓ Completed · try again' : 'Start challenge →'}</span>
          </span>
        </button>`).join('')}
    </main>`;
}

export function renderLabPage(lab: Lab, completed: boolean, examInProgress: boolean, motionEnabled: boolean): string {
  return `
    <header class="lab-header">
      <button class="icon-button" data-action="open-lab" aria-label="Back to interactive labs">←</button>
      <span class="lab-badge">INTERACTIVE LAB</span>
    </header>
    <main class="lab${motionEnabled ? '' : ' lab-motion-off'}">
      <h1>${lab.title}</h1>
      <p class="lab-intro">${lab.description}</p>
      ${lab.hasMotion ? `<div class="lab-motion-setting">
        <label><input id="lab-motion-toggle" type="checkbox" ${motionEnabled ? 'checked' : ''}> Animate explanations</label>
        <p class="lab-reduced-note">Animations are disabled by your device’s reduced-motion setting.</p>
      </div>` : ''}
      ${examInProgress ? '<p class="lab-alert">Your unfinished mock exam timer is still running.</p>' : ''}
      <div class="lab-mission"><span class="lab-step">YOUR CHALLENGE</span><strong>${lab.goal}</strong>
        <span id="lab-completion" role="status">${completed ? '✓ Completed' : 'Not completed yet'}</span></div>
      ${lab.render()}
      <p class="lab-footnote">A simplified offline simulation. No live Azure resources are changed; lab completion does not affect exam readiness. Lab settings reset when you leave.</p>
      <a class="small" href="${lab.learnUrl}" target="_blank" rel="noopener">Explore this topic on Microsoft Learn ↗</a>
      <p class="lab-footnote">External links require a connection.</p>
      <button class="secondary lab-button lab-back" data-action="open-lab">← All labs</button>
    </main>`;
}
