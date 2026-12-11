import { animate } from 'motion/mini';

const KEY = 'ai200-prep:lab-motion:v1';
type MotionStorage = Pick<Storage, 'getItem' | 'setItem'>;
const running = new WeakMap<HTMLElement, ReturnType<typeof animate>[]>();

export function loadMotionPreference(storage: MotionStorage = localStorage): boolean {
  try {
    return storage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
}

export function saveMotionPreference(enabled: boolean, storage: MotionStorage = localStorage): void {
  try {
    storage.setItem(KEY, enabled ? 'on' : 'off');
  } catch {
    // The preference remains active for the current session.
  }
}

export function replayMotion(element: HTMLElement): void {
  stopMotion(element);
  if (element.closest('.lab-motion-off') || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const animations: ReturnType<typeof animate>[] = [];
  element.querySelectorAll<HTMLElement>('[data-motion-step]').forEach((step, index) => {
    animations.push(animate(step, { transform: ['translateY(4px)', 'translateY(0px)'], opacity: [0.65, 1] }, {
      duration: 0.35, delay: index * 0.12, ease: [0.22, 1, 0.36, 1],
    }));
  });
  element.querySelectorAll<SVGElement>('[data-motion-token]').forEach((token) => {
    const x = Number(token.dataset.fromX ?? 0);
    const y = Number(token.dataset.fromY ?? 0);
    const delay = Number(token.dataset.delay ?? 0);
    animations.push(animate(token, { transform: [`translate(${x}px, ${y}px)`, 'translate(0px, 0px)'], opacity: [0, 1] }, {
      duration: 0.65, delay, ease: [0.25, 0.1, 0.25, 1],
    }));
  });
  running.set(element, animations);
}

export function stopMotion(root: HTMLElement): void {
  const areas = root.matches('[data-motion-area]') ? [root] : [...root.querySelectorAll<HTMLElement>('[data-motion-area]')];
  for (const area of areas) {
    for (const animation of running.get(area) ?? []) animation.cancel();
    running.delete(area);
  }
}

export function mountReplay(root: HTMLElement): void {
  const area = root.querySelector<HTMLElement>('[data-motion-area]');
  const button = root.querySelector<HTMLButtonElement>('[data-replay-motion]');
  if (!area || !button) return;
  button.addEventListener('click', () => replayMotion(area));
  replayMotion(area);
}
