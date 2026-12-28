import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkDetails, loadDetails } from './details.js';

describe('curated details', () => {
  it('loads the versioned table', () => {
    const table = loadDetails(path.join(process.cwd(), 'data', 'details.json'));
    expect(table.size).toBeGreaterThan(1900);
    expect(table.get('gabriel')?.traditions).toEqual(
      expect.arrayContaining(['chretienne', 'juive', 'musulmane']),
    );
  });

  it('rejects unknown or contradictory codes', () => {
    expect(() => checkDetails('x', { traditions: ['chrétienne'] })).toThrow(/unknown tradition/);
    expect(() => checkDetails('x', { themes: ['eau'] })).toThrow(/unknown theme/);
    expect(() => checkDetails('x', { traditions: ['aucune', 'juive'] })).toThrow(/excludes/);
  });
});
