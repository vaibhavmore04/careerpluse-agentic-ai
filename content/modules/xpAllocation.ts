import { BOSS_XP_WEIGHT, LEARNING_STAGES_META } from '../schemas/curriculum';

const moduleBudgets = [20, 25, 30, 35, 40, 50];
const categoryWeights = [...LEARNING_STAGES_META.filter(stage => stage.xpWeight > 0).map(stage => stage.xpWeight), BOSS_XP_WEIGHT];

export function moduleBudget(number: number) {
  return moduleBudgets[Math.floor((number - 1) / 5)] ?? 0;
}

// Largest remainder; ties favor the earlier category. The split always sums to the budget.
export function categoryBudgets(number: number) {
  const shares = categoryWeights.map((weight) => moduleBudget(number) * weight / 100);
  const budgets = shares.map(Math.floor);
  const remainder = moduleBudget(number) - budgets.reduce((sum, value) => sum + value, 0);
  const priority = shares.map((share, index) => ({ index, fraction: share - budgets[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  for (const { index } of priority.slice(0, remainder)) budgets[index]++;
  return budgets;
}

export function activityShare(budget: number, index: number, count: number) {
  return Math.round((index + 1) * budget / count) - Math.round(index * budget / count);
}
