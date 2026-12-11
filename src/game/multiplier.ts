const multiplierStages = [
  { streak: 0, multiplier: 1 },
  { streak: 5, multiplier: 2 },
  { streak: 10, multiplier: 3 },
  { streak: 20, multiplier: 4 },
] as const;

export function multiplierProgress(streak: number) {
  let stageIndex = 0;
  while (stageIndex + 1 < multiplierStages.length && streak >= multiplierStages[stageIndex + 1].streak) stageIndex += 1;
  const stage = multiplierStages[stageIndex];
  const next = multiplierStages[stageIndex + 1];
  const total = next ? next.streak - stage.streak : stage.streak - multiplierStages[stageIndex - 1].streak;
  return { multiplier: stage.multiplier, filled: next ? streak - stage.streak : total, total, nextMultiplier: next?.multiplier ?? null };
}
