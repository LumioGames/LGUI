// 大厅当前章节：lobbyModel.chapterId 和 chapterModel 合起来的只读数据源，给舞台、宝箱、进度点的 pick 用。
// 两个 Model 任何一个变了都通知（换章节、领宝箱、刷新最高波数）。
import type { Readable } from 'lgui';
import { chapterModel, type Chapter } from '../common/ChapterModel';
import { lobbyModel } from '../common/LobbyModel';

export const lobbyStageModel: Readable<Chapter> = {
  get() {
    const id = lobbyModel.get().chapterId;
    const chapter = chapterModel.find(id);
    if (!chapter) throw new Error(`大厅当前章节 ${id} 不在 chapterModel 里`);
    return chapter;
  },
  subscribe(listener) {
    const offs = [lobbyModel.subscribe(listener), chapterModel.subscribe(listener)];
    return () => { for (const off of offs) off(); };
  },
};
