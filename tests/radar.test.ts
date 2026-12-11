import { describe, expect, it } from 'vitest';
import { radarPoints, radarSegments } from '../src/radar';

describe('accuracy radar', () => {
  it('plots zero accuracy at the center and leaves missing data unplotted', () => {
    const points = radarPoints([0, null, 1, null]);
    expect(points).toEqual([{ x: 180, y: 160 }, null, { x: 180, y: 260 }, null]);
    expect(radarSegments(points)).toEqual([]);
  });

  it('connects only neighboring measured areas without bridging missing data', () => {
    const points = radarPoints([1, 0.5, null, 0.25]);
    expect(radarSegments(points)).toEqual([
      [{ x: 180, y: 60 }, { x: 230, y: 160 }],
      [{ x: 155, y: 160 }, { x: 180, y: 60 }],
    ]);
  });
});
