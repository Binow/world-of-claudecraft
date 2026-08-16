import { describe, expect, it } from 'vitest';
import {
  SHATTERED_REACH_MOBS,
  SHATTERED_REACH_QUEST_ORDER,
  SHATTERED_REACH_ZONES,
} from '../src/sim/content/shattered_reach';
import { CAMPS, MOBS, NPCS, QUESTS, ZONES } from '../src/sim/data';

describe('Shattered Reach level 21 to 40 campaign', () => {
  it('provides continuous five-level zone bands through the new cap', () => {
    expect(SHATTERED_REACH_ZONES.map((zone) => zone.levelRange)).toEqual([
      [21, 25],
      [26, 30],
      [31, 35],
      [36, 40],
    ]);
    for (const zone of SHATTERED_REACH_ZONES) expect(ZONES).toContain(zone);
  });

  it('registers every combat template with an off-stream world camp', () => {
    for (const mob of Object.values(SHATTERED_REACH_MOBS)) {
      expect(MOBS[mob.id]).toBe(mob);
      const camps = CAMPS.filter((camp) => camp.mobId === mob.id);
      expect(camps.length).toBeGreaterThan(0);
      expect(camps.every((camp) => camp.offStream)).toBe(true);
    }
  });

  it('links one campaign from the coast through the level 40 finale', () => {
    SHATTERED_REACH_QUEST_ORDER.forEach((questId, index) => {
      const quest = QUESTS[questId];
      expect(quest).toBeDefined();
      expect(NPCS[quest.giverNpcId]?.questIds).toContain(questId);
      if (index === 0) expect(quest.requiresQuest).toBeUndefined();
      else expect(quest.requiresQuest).toBe(SHATTERED_REACH_QUEST_ORDER[index - 1]);
    });

    const finale = QUESTS.q_sr_crown_beyond_time;
    expect(finale.minLevel).toBe(40);
    expect(finale.objectives).toContainEqual(
      expect.objectContaining({ type: 'kill', targetMobId: 'aevum_crown_beyond', count: 1 }),
    );
  });
});
