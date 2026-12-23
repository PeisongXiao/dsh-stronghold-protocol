// Passive telemetry shared by the two simulation authorities. Count actual
// deployments, including summoned enemies, NOT the number on the wave card.
export function observeSpawns(battle) {
  if (!battle?.on) return null;
  const counts = new Map();
  const count = e => {
    const id = e?.defId;
    if (typeof id === 'string') counts.set(id, (counts.get(id) || 0) + 1);
  };
  try {
    for (const e of battle.enemies || []) count(e);
    battle.on('enemySpawn', e => count(e?.enemy), {priority:-2000,owner:'dsh-journal'});
    return counts;
  } catch { return null; }
}
