import { config, type ChapterState, type Reward } from './GameDataModel';
import { lgui } from 'lgui';
import { chestState, type ChestState } from './RulesModel';

export interface Chest { wave: number; rewards: Reward[]; claimed: boolean }
export interface Chapter {
  id: string; scene: string; boss: string; totalWaves: number; bestWave: number; unlocked: boolean;
  /** 解锁要先通关哪一章（锁定时提示用）。 */
  unlockAfter: string | null;
  chests: Chest[];
}
const build = (states: ChapterState[]): Chapter[] => config.chapters.map(c => {
  const s = states.find(x => x.id === c.id);
  const claimed = s?.claimedWaves ?? [];
  return {
    id: c.id, scene: c.scene, boss: c.boss, totalWaves: c.totalWaves, unlockAfter: c.unlockAfter ?? null,
    bestWave: s?.bestWave ?? c.bestWave, unlocked: s?.unlocked ?? c.unlocked,
    chests: c.chests.map(ch => ({ wave: ch.wave, rewards: ch.rewards, claimed: claimed.includes(ch.wave) })),
  };
});
const initial = () => ({ chapters: build([]) });

/** 宝箱在大厅显示的状态。 */
export function chestOf(ch: Chapter, wave: number): ChestState {
  return chestState(ch.bestWave, wave, ch.chests.filter(c => c.claimed).map(c => c.wave));
}

/** 章节：插画、最高波数、宝箱进度。 */
export const chapterModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(states: ChapterState[]) { set({ chapters: build(states) }); },
  find(id: string): Chapter | undefined { return get().chapters.find(c => c.id === id); },
  setBestWave(id: string, wave: number) {
    set({ chapters: get().chapters.map(c => (c.id === id && wave > c.bestWave ? { ...c, bestWave: wave } : c)) });
  },
  claimChest(id: string, wave: number) {
    set({ chapters: get().chapters.map(c => (c.id !== id ? c : { ...c, chests: c.chests.map(ch => (ch.wave === wave ? { ...ch, claimed: true } : ch)) })) });
  },
}));
