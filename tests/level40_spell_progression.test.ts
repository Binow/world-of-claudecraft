import { describe, expect, it } from 'vitest';
import { ABILITIES, abilitiesKnownAt } from '../src/sim/content/classes';
import type { PlayerClass } from '../src/sim/types';

const CORE_PROGRESSIONS: ReadonlyArray<[PlayerClass, string]> = [
  ['warrior', 'heroic_strike'],
  ['mage', 'fireball'],
  ['rogue', 'sinister_strike'],
  ['paladin', 'holy_light'],
  ['hunter', 'arcane_shot'],
  ['priest', 'smite'],
  ['shaman', 'lightning_bolt'],
  ['warlock', 'shadow_bolt'],
  ['druid', 'wrath'],
];

const EXPANSION_RANK_LEVELS = [24, 28, 32, 36, 40];

describe('level 21 to 40 class spell progression', () => {
  it.each(CORE_PROGRESSIONS)(
    '%s has a core ability rank at each expansion milestone',
    (cls, id) => {
      const ranks = ABILITIES[id].ranks ?? [];
      expect(ranks.filter((rank) => rank.level > 20).map((rank) => rank.level)).toEqual(
        EXPANSION_RANK_LEVELS,
      );

      let previousRank =
        abilitiesKnownAt(cls, 20).find((ability) => ability.def.id === id)?.rank ?? 0;
      for (const level of EXPANSION_RANK_LEVELS) {
        const resolved = abilitiesKnownAt(cls, level).find((ability) => ability.def.id === id);
        expect(resolved, `${id} should be known at level ${level}`).toBeDefined();
        expect(resolved?.rank).toBeGreaterThan(previousRank);
        previousRank = resolved?.rank ?? previousRank;
      }
    },
  );

  it.each(CORE_PROGRESSIONS)('%s resolves its highest core rank at level 40', (cls, id) => {
    const resolved = abilitiesKnownAt(cls, 40).find((ability) => ability.def.id === id);
    const finalRank = ABILITIES[id].ranks?.at(-1);

    expect(resolved?.rank).toBe(finalRank?.rank);
    expect(resolved?.cost).toBe(finalRank?.cost);
    expect(resolved?.effects).toEqual(finalRank?.effects);
  });
});
