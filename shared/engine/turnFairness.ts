export type Turn = 'KID1' | 'KID2' | 'TEAM';

// Display names live here and nowhere else. Change them in this one place.
export const KID_NAMES: Record<'KID1' | 'KID2', string> = { KID1: 'Lee', KID2: 'Lew' };
export const BOTH_KIDS = `${KID_NAMES.KID1} and ${KID_NAMES.KID2}`;

export class TurnFairness {
  private turns: Turn[];
  private index = 0;

  constructor(sequence: Turn[] = ['KID1', 'KID2', 'TEAM']) {
    this.turns = sequence.length ? sequence : ['KID1', 'KID2', 'TEAM'];
  }

  next(): Turn {
    const turn = this.turns[this.index % this.turns.length];
    this.index += 1;
    return turn;
  }

  reset(sequence?: Turn[]) {
    if (sequence?.length) this.turns = sequence;
    this.index = 0;
  }
}
