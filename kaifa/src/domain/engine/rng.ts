export interface Rng {
  next(): number;
  nextInt(maxExclusive: number): number;
  pick<T>(items: T[]): T;
}

function mixSeed(seed: number): number {
  let state = seed >>> 0;
  state ^= state >>> 16;
  state = Math.imul(state, 0x7feb352d) >>> 0;
  state ^= state >>> 15;
  state = Math.imul(state, 0x846ca68b) >>> 0;
  state ^= state >>> 16;
  return state >>> 0;
}

export function createSeededRng(seed: number): Rng {
  let state = mixSeed(seed);

  function next(): number {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  }

  return {
    next,
    nextInt(maxExclusive: number): number {
      if (maxExclusive <= 0) {
        throw new Error("随机上限必须大于 0");
      }

      return Math.floor(next() * maxExclusive);
    },
    pick<T>(items: T[]): T {
      if (items.length === 0) {
        throw new Error("无法从空列表中随机选择");
      }

      return items[this.nextInt(items.length)];
    }
  };
}
