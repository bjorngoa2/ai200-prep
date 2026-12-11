import { escapeHtml } from './html';
import type { DomainStat } from './study';
import type { DomainId } from './types';

export interface RadarPoint {
  x: number;
  y: number;
}

const CENTER = { x: 180, y: 160 };
const RADIUS = 100;

export function radarPoints(values: readonly (number | null)[]): (RadarPoint | null)[] {
  return values.map((value, index) => {
    if (value === null || !Number.isFinite(value)) return null;
    const distance = Math.min(1, Math.max(0, value)) * RADIUS;
    const angle = -Math.PI / 2 + index * 2 * Math.PI / values.length;
    return {
      x: Math.round((CENTER.x + Math.cos(angle) * distance) * 100) / 100,
      y: Math.round((CENTER.y + Math.sin(angle) * distance) * 100) / 100,
    };
  });
}

export function radarSegments(points: readonly (RadarPoint | null)[]): [RadarPoint, RadarPoint][] {
  return points.flatMap((point, index) => {
    const next = points[(index + 1) % points.length];
    return point && next ? [[point, next] as [RadarPoint, RadarPoint]] : [];
  });
}

export function renderAccuracyRadar(stats: DomainStat[]): string {
  const points = radarPoints(stats.map((stat) => stat.accuracy));
  const pointList = (items: readonly RadarPoint[]) => items.map((point) => `${point.x},${point.y}`).join(' ');
  const pct = (value: number) => `${Math.round(value * 100)}%`;
  const rings = [0.25, 0.5, 0.75, 1].map((level) =>
    `<polygon class="radar-grid" points="${pointList(radarPoints(stats.map(() => level)) as RadarPoint[])}"></polygon>`).join('');
  const axes = radarPoints(stats.map(() => 1)) as RadarPoint[];
  const shortName: Record<DomainId, string> = { containers: 'Containers', data: 'Azure data', connect: 'Connect', secure: 'Security' };
  const labels = [
    { x: 180, y: 28, anchor: 'middle' },
    { x: 291, y: 153, anchor: 'start' },
    { x: 180, y: 280, anchor: 'middle' },
    { x: 69, y: 153, anchor: 'end' },
  ];
  const complete = points.every((point) => point !== null);
  const shape = complete
    ? `<polygon class="radar-shape" points="${pointList(points as RadarPoint[])}"></polygon>`
    : radarSegments(points).map(([a, b]) =>
      `<line class="radar-segment" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"></line>`).join('');
  return `
    <section class="card radar" aria-labelledby="radar-title">
      <h2 id="radar-title">Accuracy by skill area</h2>
      <p class="muted small">Based on all answers, including repeats. A small sample may not reflect your knowledge.</p>
      <svg class="radar-chart" viewBox="0 0 360 320" aria-hidden="true" focusable="false">
        ${rings}
        ${axes.map((axis) => `<line class="radar-axis" x1="180" y1="160" x2="${axis.x}" y2="${axis.y}"></line>`).join('')}
        ${shape}
        ${points.map((point) => point ? `<circle class="radar-point" cx="${point.x}" cy="${point.y}" r="4"></circle>` : '').join('')}
        ${labels.map((label, index) => `<text class="radar-label" x="${label.x}" y="${label.y}" text-anchor="${label.anchor}">${shortName[stats[index].domain.id]}
          <tspan class="radar-value" x="${label.x}" dy="16">${stats[index].accuracy === null ? 'No data' : pct(stats[index].accuracy)}</tspan>
        </text>`).join('')}
      </svg>
      <p class="muted small radar-note">${complete ? 'The outer line represents 100% accuracy.' : 'Unanswered areas have no plotted point; the outer line represents 100%.'}</p>
      <table class="radar-table">
        <caption class="sr-only">Accuracy and practice by skill area</caption>
        <thead><tr><th scope="col">Skill area</th><th scope="col">Accuracy &amp; practice</th></tr></thead>
        <tbody>${stats.map((stat) => `<tr>
          <th scope="row">${escapeHtml(stat.domain.name)}</th>
          <td><strong>${stat.accuracy === null ? 'No data' : pct(stat.accuracy)}</strong>
            <span>${stat.seen}/${stat.total} questions seen · ${stat.attempts} attempt${stat.attempts === 1 ? '' : 's'}</span></td>
        </tr>`).join('')}</tbody>
      </table>
    </section>`;
}

