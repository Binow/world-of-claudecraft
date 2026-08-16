# Unresolved security findings

## SEC-2026-08-15-01: Recyclable characters mint items, materials, skill, and copper

Status: Unresolved

Severity: High

Affected surfaces: initial character equipment, vendor sales, character
creation, character deletion, and player trading.

### Impact

A newly created paladin or warrior receives free equipped starter items that
are neither soulbound nor blocked from player trade, mail, market listing,
vendor sale, or disenchanting. The most valuable item is
`eastbrook_buckler`, which sells for 130 copper and is also a valid common
disenchant victim that produces enchanting material and skill.

Accounts may delete an offline character and immediately create another. The
ten-character cap limits concurrent rows, not lifetime creations, and there is
no deletion or recreation cooldown. A player can therefore automate this loop:
create a paladin, transfer or liquidate its starter equipment, delete the mule,
and repeat. The loop has no gameplay input cost and indefinitely mints the item
itself, enchanting materials, enchanting skill, or 145 copper per cycle.

### Reproduction

1. Create a new paladin on an ordinary production-configured account.
2. Enter the world and walk to a vendor.
3. Unequip `training_mace`, `eastbrook_buckler`, and `recruit_tunic`.
4. Trade the items to a keeper character, or sell them for 145 copper and trade
   the currency.
5. On an Enchanting keeper, disenchant the buckler and confirm it grants
   material and skill.
6. Log out, delete the paladin through the character API, and create a new
   paladin.
7. Repeat the sale and transfer. The keeper's copper increases on every cycle.

The direct simulation reproduction in `tests/sim_quests_economy.test.ts` uses a
fresh paladin and the real unequip and vendor-sale paths, and observes the full
145-copper grant. `tests/professions_enchanting.test.ts` confirms the same free
buckler is a valid material and skill source.

### Required remediation

Make every free starter item soulbound and non-vendor-sellable, or give all
starter items a zero sell value. Add an account-level invariant that the total
liquidation value of a newly created character is zero. A creation cooldown or
lifetime creation throttle is useful abuse defense, but it must not be the only
economic boundary.
