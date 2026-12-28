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

/** Mimics the REST API: honours offset/limit and never returns more than one page. */
function stubApi(total: number) {
  const all = rows(total);
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const params = new URL(String(input)).searchParams;
    const offset = Number(params.get('offset') ?? 0);
    const limit = Math.min(Number(params.get('limit') ?? VOTES_PAGE_SIZE), VOTES_PAGE_SIZE);
    return new Response(JSON.stringify(all.slice(offset, offset + limit)), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('SupabaseAdapter.listVotes', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    [0, 1],
    [999, 1],
    [1000, 2],
    [1422, 2],
    [2500, 3],
  ])('loads all of the %i votes in %i request(s)', async (total, requests) => {
    const fetchMock = stubApi(total);
    const votes = await new SupabaseAdapter('https://example.test', 'key').listVotes('TEST-CODE');
    expect(votes).toHaveLength(total);
    expect(new Set(votes.map((vote) => vote.nameId)).size).toBe(total);
    expect(fetchMock).toHaveBeenCalledTimes(requests);
  });
});
