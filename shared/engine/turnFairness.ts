export type Turn = 'LEIF' | 'LOUIE' | 'TEAM';

export class TurnFairness {
  private turns: Turn[];
  private index = 0;

  constructor(sequence: Turn[] = ['LEIF', 'LOUIE', 'TEAM']) {
    this.turns = sequence.length ? sequence : ['LEIF', 'LOUIE', 'TEAM'];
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
