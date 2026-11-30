// 宝箱预览看的是哪个宝箱、获得物品正在显示和排着队的奖励。
import { lgui } from 'lgui';
import type { Readable } from 'lgui';
import type { Reward } from '../common/GameDataModel';
import type { ChestState } from '../common/RulesModel';
import { chapterModel, chestOf } from '../common/ChapterModel';
import { lobbyModel } from '../common/LobbyModel';

const initial = () => ({
  /** 宝箱预览（ChestView）看的宝箱：要求的波数。 */
  previewWave: 0,
  /** 获得物品（RewardView）正在显示的奖励。 */
  showing: [] as Reward[],
  /** 还没轮到的奖励，一个关了再弹下一个。 */
  queue: [] as Reward[][],
  /** 获得物品正在显示（或正在打开）。 */
  busy: false,
});

export const rewardModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  preview(wave: number) { set({ previewWave: wave }); },
  enqueue(rewards: Reward[]) { set({ queue: [...get().queue, rewards] }); },
  /** 取出排在最前面的一份并标记正在显示；正在显示或没有排队的就返回 null。 */
  take(): Reward[] | null {
    const { busy, queue } = get();
    if (busy || queue.length === 0) return null;
    set({ queue: queue.slice(1), busy: true });
    return queue[0];
  },
  shown(rewards: Reward[]) { set({ showing: rewards, busy: true }); },
  done() { set({ busy: false }); },
}));

/** 宝箱预览显示的内容：当前章节里 previewWave 那个宝箱。 */
export interface ChestPreview {
  wave: number;
  /** 是不是这一章最后一个宝箱（标题写「通关宝箱」）。 */
  last: boolean;
  state: ChestState;
  rewards: Reward[];
  bestWave: number;
}

const readPreview = (): ChestPreview => {
  const { previewWave } = rewardModel.get();
  const chapterId = lobbyModel.get().chapterId;
  const chapter = chapterModel.find(chapterId);
  if (!chapter) throw new Error(`宝箱预览：找不到当前章节 ${chapterId}`);
  // 预览界面绑定完才在 onOpen 里拿到波数：这之前先是空的。
  if (previewWave === 0) return { wave: 0, last: false, state: 'locked', rewards: [], bestWave: chapter.bestWave };
  const index = chapter.chests.findIndex(c => c.wave === previewWave);
  if (index < 0) throw new Error(`宝箱预览：${chapterId} 没有第 ${previewWave} 波的宝箱`);
  return {
    wave: previewWave, last: index === chapter.chests.length - 1, state: chestOf(chapter, previewWave),
    rewards: chapter.chests[index].rewards, bestWave: chapter.bestWave,
  };
};

/** 宝箱预览的数据源（跟着 rewardModel、chapterModel、lobbyModel 变）。 */
export const chestPreview: Readable<ChestPreview> = {
  get: readPreview,
  subscribe(listener) {
    const offs = [rewardModel.subscribe(listener), chapterModel.subscribe(listener), lobbyModel.subscribe(listener)];
    return () => { for (const off of offs) off(); };
  },
};
