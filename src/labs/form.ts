import { mountReplay } from './motion';

interface FormSimulation {
  form: string;
  output: string;
  changed: string;
  run(data: FormData): { html: string; success: boolean };
}

export function mountFormSimulation(root: HTMLElement, complete: () => void, simulation: FormSimulation): void {
  const form = root.querySelector<HTMLFormElement>(simulation.form)!;
  const output = root.querySelector<HTMLElement>(simulation.output)!;
  form.addEventListener('change', () => { output.textContent = simulation.changed; output.className = 'muted small'; });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = simulation.run(new FormData(form));
    output.className = '';
    output.innerHTML = result.html;
    mountReplay(output);
    if (result.success) complete();
  });
}

