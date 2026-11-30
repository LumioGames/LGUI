// 切换关卡弹窗的列表数据：由 chapterModel（章节）和 lobbyModel.chapterId（当前章节）推出来，不另存一份。
import type { Readable } from 'lgui';
import { chapterModel, type Chapter } from '../common/ChapterModel';
import { lobbyModel } from '../common/LobbyModel';

export type ChapterCardState = 'current' | 'unlocked' | 'locked';
export interface ChapterCard {
  id: string; scene: string; bestWave: number; totalWaves: number; state: ChapterCardState;
  /** 锁定时：要先通关第几章（从 1 数）；没锁时是 null。 */
  unlockAfterNo: number | null;
}

function build(chapters: Chapter[], currentId: string): ChapterCard[] {
  return chapters.map(c => {
    const state: ChapterCardState = c.id === currentId ? 'current' : c.unlocked ? 'unlocked' : 'locked';
    let unlockAfterNo: number | null = null;
    if (state === 'locked') {
      const i = chapters.findIndex(x => x.id === c.unlockAfter);
      if (i < 0) throw new Error(`章节 ${c.id} 锁定，但 unlockAfter（${c.unlockAfter}）不是已有的章节，检查 config/chapters.json。`);
      unlockAfterNo = i + 1;
    }
    return { id: c.id, scene: c.scene, bestWave: c.bestWave, totalWaves: c.totalWaves, state, unlockAfterNo };
  });
}

let cache: { chapters: Chapter[]; currentId: string; cards: ChapterCard[] } | null = null;

/** 章节卡片列表。两个来源都没变时返回同一个数组，列表不会重画。 */
export const chapterListModel: Readable<ChapterCard[]> = {
  get() {
    const chapters = chapterModel.get().chapters;
    const currentId = lobbyModel.get().chapterId;
    if (!cache || cache.chapters !== chapters || cache.currentId !== currentId) cache = { chapters, currentId, cards: build(chapters, currentId) };
    return cache.cards;
  },
  subscribe(listener) {
    const offChapters = chapterModel.subscribe(listener);
    const offLobby = lobbyModel.subscribe(listener);
    return () => { offChapters(); offLobby(); };
  },
};
