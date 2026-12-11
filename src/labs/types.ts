import type { DomainId } from '../types';

export interface Lab {
  id: string;
  domain: DomainId;
  title: string;
  description: string;
  goal: string;
  learnUrl: string;
  hasMotion?: boolean;
  render(): string;
  mount(root: HTMLElement, complete: () => void): void;
}

export interface LabOutcome {
  success: boolean;
  message: string;
  explanation: string;
}

export function outcomeMarkup(outcome: LabOutcome): string {
  return `<div class="lab-answer-box ${outcome.success ? 'grounded' : 'caution'}">
    <strong>${outcome.success ? 'Challenge complete' : 'Keep experimenting'}</strong>
    <p>${outcome.message}</p><p class="lab-answer-warning">${outcome.explanation}</p>
  </div>`;
}
