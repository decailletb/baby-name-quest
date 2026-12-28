import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LocalStorageAdapter } from '../storage/localStorageAdapter';
import type { Vote } from '../storage';
import { SessionProvider, useSession } from './SessionContext';

const vote = (nameId: string): Vote => ({
  profileId: 'p1',
  nameId,
  value: 'like',
  note: null,
  updatedAt: '2026-01-01T00:00:00.000Z',
});

/** Adapter whose vote requests are answered by hand, in any order. */
class ManualAdapter extends LocalStorageAdapter {
  answers: Array<(votes: Vote[]) => void> = [];
  refresh: () => void = () => undefined;
  override listVotes() {
    return new Promise<Vote[]>((resolve) => this.answers.push(resolve));
  }
  override subscribe(_code: string, onChange: () => void) {
    this.refresh = onChange;
    return () => undefined;
  }
}

function Votes() {
  return (
    <p>
      {useSession()
        .votes.map((item) => item.nameId)
        .join(',') || 'none'}
    </p>
  );
}

describe('SessionProvider', () => {
  it('ignores a refresh that ends after a newer one', async () => {
    const adapter = new ManualAdapter();
    render(
      <SessionProvider adapter={adapter} initialSession={{ coupleCode: 'TEST', profileId: 'p1' }}>
        <Votes />
      </SessionProvider>,
    );
    act(() => adapter.refresh());
    expect(adapter.answers).toHaveLength(2);
    await act(async () => adapter.answers[1]([vote('emma'), vote('louis')]));
    expect(screen.getByText('emma,louis')).toBeInTheDocument();
    await act(async () => adapter.answers[0]([vote('emma')]));
    expect(screen.getByText('emma,louis')).toBeInTheDocument();
  });
});
