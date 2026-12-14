import { GoalKey } from '../types';

/** Exact copy from UI.md §4. Keep neutral wording only. */
export const GOAL_COPY: Record<GoalKey, { title: string; subtitle: string; short: string }> = {
  amazon: { title: 'Get into Amazon', subtitle: 'Prep done today', short: 'Amazon' },
  leanBody: { title: '65 kg Lean Body', subtitle: 'On track today', short: 'Lean Body' },
  accent: { title: 'American Accent', subtitle: 'Practice done', short: 'Accent' },
  noDelivery: { title: 'No Food Delivery', subtitle: 'Zero orders today', short: 'No Delivery' },
  noJunk: { title: 'No Junk Food', subtitle: 'Clean eating today', short: 'No Junk' },
  noFap: { title: 'NoFap', subtitle: 'Stayed strong today', short: 'NoFap' },
};
