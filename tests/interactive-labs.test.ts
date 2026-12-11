import { describe, expect, it } from 'vitest';
import { simulateDeployment } from '../src/labs/containers';
import { simulateMessaging } from '../src/labs/messaging';
import { simulateQuery } from '../src/labs/monitoring';
import { simulateScaling } from '../src/labs/scaling';
import { simulateRead } from '../src/labs/cosmos';
import { readCache, updateCache } from '../src/labs/cache';
import { simulateSecretAccess } from '../src/labs/secrets';
import { loadLabProgress, saveLabProgress } from '../src/labs/progress';
import { LABS } from '../src/labs';
import { loadMotionPreference, saveMotionPreference } from '../src/labs/motion';

describe('interactive lab simulations', () => {
  it('offers uniquely identified challenges in every exam skill area', () => {
    expect(new Set(LABS.map((lab) => lab.id)).size).toBe(LABS.length);
    expect(new Set(LABS.map((lab) => lab.domain))).toEqual(new Set(['containers', 'data', 'connect', 'secure']));
  });

  it('reveals deployment problems in order and succeeds only when all are fixed', () => {
    const config = { registryAccess: false, healthyProbe: false, targetPort: 80 };
    expect(simulateDeployment(config).stages[0]).toBe('Image pull failed');
    expect(simulateDeployment(config).failedAt).toBe(0);
    config.registryAccess = true;
    expect(simulateDeployment(config).stages[2]).toBe('Probe failed');
    expect(simulateDeployment(config).failedAt).toBe(2);
    config.healthyProbe = true;
    expect(simulateDeployment(config).stages[3]).toBe('Wrong target port');
    expect(simulateDeployment(config).failedAt).toBe(3);
    config.targetPort = 8080;
    expect(simulateDeployment(config).outcome.success).toBe(true);
    expect(simulateDeployment(config).failedAt).toBeNull();
  });

  it('requires fan-out and successful settlement for the messaging challenge', () => {
    expect(simulateMessaging('queue', 'complete').outcome.success).toBe(false);
    expect(simulateMessaging('topic', 'abandon').deliveries).toContain('Uncompleted messages can be redelivered');
    expect(simulateMessaging('topic', 'complete').outcome.success).toBe(true);
  });

  it('scales a queue worker only when the rule and replica limit allow the burst', () => {
    expect(simulateScaling('http', 3)).toEqual({ replicas: 0, remaining: 24 });
    expect(simulateScaling('queue', 1)).toEqual({ replicas: 1, remaining: 16 });
    expect(simulateScaling('queue', 3)).toEqual({ replicas: 3, remaining: 0 });
  });

  it('requires both the id-based operation and partition key for a point read', () => {
    expect(simulateRead('point', false).success).toBe(false);
    expect(simulateRead('query', true).success).toBe(false);
    expect(simulateRead('point', true).success).toBe(true);
  });

  it('shows stale cache hits and refreshes invalidated entries from the source', () => {
    const stale = updateCache(false);
    expect(readCache(stale.source, stale.cache)).toMatchObject({ value: 'Basic', hit: true });
    const invalidated = updateCache(true);
    expect(readCache(invalidated.source, invalidated.cache)).toMatchObject({ value: 'Premium', hit: false });
  });

  it('requires passwordless identity and least privilege for the vault challenge', () => {
    expect(simulateSecretAccess('managed', 'reader').success).toBe(false);
    expect(simulateSecretAccess('managed', 'officer').success).toBe(false);
    expect(simulateSecretAccess('credential', 'user').success).toBe(false);
    expect(simulateSecretAccess('managed', 'user').success).toBe(true);
  });

  it('filters sample requests before counting them by service', () => {
    const all = simulateQuery(false, false);
    expect(all.rows).toEqual([{ label: 'All services', count: 6 }]);
    expect(all.outcome.success).toBe(false);
    const errors = simulateQuery(true, true);
    expect(errors.rows).toEqual([{ label: 'api', count: 2 }, { label: 'checkout', count: 1 }]);
    expect(errors.query).toContain('where toint(ResultCode) >= 500');
    expect(errors.query).toContain('by AppRoleName');
    expect(errors.outcome.success).toBe(true);
  });
});

describe('lab motion preference', () => {
  it('defaults to enabled and remembers when the learner turns it off', () => {
    let value: string | null = null;
    const storage = {
      getItem: () => value,
      setItem: (_key: string, next: string) => { value = next; },
    };
    expect(loadMotionPreference(storage)).toBe(true);
    saveMotionPreference(false, storage);
    expect(loadMotionPreference(storage)).toBe(false);
    saveMotionPreference(true, storage);
    expect(loadMotionPreference(storage)).toBe(true);
  });
});

describe('lab progress', () => {
  it('persists unique completions and tolerates invalid stored data', () => {
    let value = 'not json';
    const storage = {
      getItem: () => value,
      setItem: (_key: string, next: string) => { value = next; },
    };
    expect(loadLabProgress(storage)).toEqual([]);
    expect(saveLabProgress(['rag', 'rag', 'containers'], storage)).toBe(true);
    expect(loadLabProgress(storage)).toEqual(['rag', 'containers']);
    value = '["rag",null,12]';
    expect(loadLabProgress(storage)).toEqual(['rag']);
  });

  it('handles unavailable storage without losing control of the lab', () => {
    const storage = {
      getItem: () => { throw new Error('blocked'); },
      setItem: () => { throw new Error('full'); },
    };
    expect(loadLabProgress(storage)).toEqual([]);
    expect(saveLabProgress(['rag'], storage)).toBe(false);
  });
});
