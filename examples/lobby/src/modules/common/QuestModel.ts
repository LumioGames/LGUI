import { config, type QuestState, type Reward } from './GameDataModel';
import { lgui } from 'lgui';

export interface Quest { id: string; kind: 'main' | 'daily'; progress: number; target: number; goto: string; rewards: Reward[]; claimed: boolean }
const build = (states: QuestState[]): Quest[] => config.quests.map(q => {
  const s = states.find(x => x.id === q.id);
  return { id: q.id, kind: q.kind, target: q.target, goto: q.goto, rewards: q.rewards, progress: s?.progress ?? q.progress, claimed: s?.claimed ?? false };
});
const initial = () => ({ tab: 'main' as 'main' | 'daily', quests: build([]) });

export const isClaimable = (q: Quest) => !q.claimed && q.progress >= q.target;
/** 列表顺序：可领的最前，已领的最后，其余按配表顺序。 */
export function sortQuests(list: Quest[]): Quest[] {
  const rank = (q: Quest) => (isClaimable(q) ? 0 : q.claimed ? 2 : 1);
  return [...list].sort((a, b) => rank(a) - rank(b));
}
/** 大厅任务条显示的主线任务：第一个没领的。 */
export function currentMain(list: Quest[]): Quest | null { return list.find(q => q.kind === 'main' && !q.claimed) ?? null; }

/** 任务：主线和每日。 */
export const questModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(states: QuestState[]) { set({ quests: build(states) }); },
  setTab(tab: 'main' | 'daily') { set({ tab }); },
  claimed(id: string) { set({ quests: get().quests.map(q => (q.id === id ? { ...q, claimed: true } : q)) }); },
}));
