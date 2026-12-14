import { mk, toMap } from '../lib/testUtils';
import { applySynced, enqueue, mergeRemote } from './merge';

describe('enqueue', () => {
  it('dedupes', () => expect(enqueue(['a'], 'a', 'b', 'b')).toEqual(['a', 'b']));
});

describe('applySynced', () => {
  it('marks synced and dequeues only when unchanged since sending', () => {
    const local = toMap([
      mk('2027-01-01', [], { updatedAt: 10, synced: false }),
      mk('2027-01-02', [], { updatedAt: 30, synced: false }), // edited after send (sent at 20)
    ]);
    const r = applySynced(local, ['2027-01-01', '2027-01-02'], [
      { date: '2027-01-01', updatedAt: 10 },
      { date: '2027-01-02', updatedAt: 20 },
    ]);
    expect(r.entries['2027-01-01'].synced).toBe(true);
    expect(r.entries['2027-01-02'].synced).toBe(false);
    expect(r.queue).toEqual(['2027-01-02']);
  });
});

describe('mergeRemote (newer updatedAt wins)', () => {
  it('takes remote when newer, keeps local when newer and pushes it', () => {
    const local = toMap([
      mk('2027-01-01', ['amazon'], { updatedAt: 5 }),
      mk('2027-01-02', ['amazon'], { updatedAt: 50, synced: false }),
      mk('2027-01-03', [], { updatedAt: 7, synced: false }), // only local
    ]);
    const remote = [
      { ...mk('2027-01-01', ['noFap'], { updatedAt: 9 }) },
      { ...mk('2027-01-02', ['noFap'], { updatedAt: 40 }) },
      { ...mk('2027-01-04', true, { updatedAt: 3 }) },
    ].map(({ synced, ...r }) => r);
    const { entries, push } = mergeRemote(local, remote);
    expect(entries['2027-01-01'].goals.noFap).toBe(true);
    expect(entries['2027-01-02'].goals.amazon).toBe(true);
    expect(entries['2027-01-04'].synced).toBe(true);
    expect(push.sort()).toEqual(['2027-01-02', '2027-01-03']);
  });
});
