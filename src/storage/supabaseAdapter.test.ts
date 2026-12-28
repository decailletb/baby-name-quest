import { afterEach, describe, expect, it, vi } from 'vitest';
import { SupabaseAdapter, VOTES_PAGE_SIZE } from './supabaseAdapter';

function rows(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    couple_code: 'TEST-CODE',
    profile_id: 'profile',
    name_id: `name-${String(index).padStart(5, '0')}`,
    value: 'skip',
    note: null,
    updated_at: '2026-01-01T00:00:00Z',
  }));
}

/** Mimics the REST API: honours the key cursor and never returns more than `cap` rows. */
function stubApi(total: number, cap = VOTES_PAGE_SIZE, onRequest?: (all: Row[]) => void) {
  const all = rows(total);
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const params = new URL(String(input)).searchParams;
    const after = /name_id\.gt\."([^"]+)"/.exec(params.get('or') ?? '')?.[1] ?? '';
    const limit = Math.min(Number(params.get('limit') ?? cap), cap);
    const page = all.filter((row) => row.name_id > after).slice(0, limit);
    onRequest?.(all);
    return new Response(JSON.stringify(page), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

type Row = ReturnType<typeof rows>[number];

const load = () => new SupabaseAdapter('https://example.test', 'key').listVotes('TEST-CODE');

describe('SupabaseAdapter.listVotes', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([0, 999, 1000, 1422, 2500])('loads all of the %i votes', async (total) => {
    stubApi(total);
    const votes = await load();
    expect(votes).toHaveLength(total);
    expect(new Set(votes.map((vote) => vote.nameId)).size).toBe(total);
  });

  it('copes with a server that returns smaller pages', async () => {
    stubApi(1422, 500);
    expect(await load()).toHaveLength(1422);
  });

  it('skips nothing when a vote is removed between two pages', async () => {
    let first = true;
    stubApi(1422, VOTES_PAGE_SIZE, (all) => {
      if (first) all.shift();
      first = false;
    });
    const ids = new Set((await load()).map((vote) => vote.nameId));
    expect(ids.has('name-01000')).toBe(true);
    expect(ids.size).toBe(1422);
  });
});
