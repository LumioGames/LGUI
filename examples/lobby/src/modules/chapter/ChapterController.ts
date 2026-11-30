import { lgui, Controller } from 'lgui';
import type { GameService } from '../common/GameService';
import { lobbyModel } from '../common/LobbyModel';
import { chapterListModel } from './ChapterListModel';
import { ChapterView } from './ChapterView';

const game = lgui.service<GameService>('game');

export class ChapterController extends Controller {
  selectRequest = lgui.request((id: string) => game.selectChapter(id));

  /** 点了一张章节卡片：当前章节直接关；锁定的提示怎么解锁、不切换；已解锁的切过去并关闭。 */
  async select(id: string): Promise<void> {
    const card = chapterListModel.get().find(c => c.id === id);
    if (!card) throw new Error(`没有章节 ${id}`);
    if (card.state === 'current') { lgui.ui.close(ChapterView); return; }
    if (card.state === 'locked') { lgui.toast('chapter.locked', { n: card.unlockAfterNo! }); return; }   // 锁定的卡片一定有 unlockAfterNo（ChapterListModel 里没有就报错）
    const r = await this.selectRequest.run(id);
    if (!r.ok) return;                                    // 失败由框架统一提示，不切换
    lobbyModel.setChapter(id);
    lgui.ui.close(ChapterView);
  }

  close(): void { lgui.ui.close(ChapterView); }
}
export const chapterController = new ChapterController();
