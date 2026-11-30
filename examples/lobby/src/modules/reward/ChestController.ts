import { lgui, Controller } from 'lgui';
import type { ItemId } from '../common/GameDataModel';
import type { GameService } from '../common/GameService';
import { chapterModel, chestOf } from '../common/ChapterModel';
import { lobbyModel } from '../common/LobbyModel';
import { playerModel } from '../common/PlayerModel';
import { gameController } from '../common/GameController';
import type { ChestState } from '../common/RulesModel';
import { rewardModel } from './RewardModel';
import { rewardController } from './RewardController';
import { ChestView } from './ChestView';

const game = lgui.service<GameService>('game');

/** 大厅宝箱（C01–C03）和宝箱预览（X01–X06）。 */
export class ChestController extends Controller {
  claimRequest = lgui.request((chapterId: string, wave: number) => game.claimChest(chapterId, wave));

  /** 点大厅宝箱（C01–C03）：可领就直接领，否则（未达成、已领）打开预览。 */
  async tap(wave: number): Promise<void> {
    if (this.stateOf(wave) === 'ready') await this.claim(wave);
    else await lgui.ui.open(ChestView, { wave });
  }

  /** 预览打开了：记下看的是哪个宝箱。 */
  preview(wave: number): void { rewardModel.preview(wave); }

  /** 预览的按钮（X06）：可领「领取」，否则「确定」关闭。 */
  async confirm(): Promise<void> {
    const wave = rewardModel.get().previewWave;
    if (this.stateOf(wave) === 'ready') await this.claim(wave);
    else lgui.ui.close(ChestView);
  }

  /** 关闭预览（X03）。 */
  closePreview(): void { lgui.ui.close(ChestView); }

  /** 点道具格（X04）：提示道具名。 */
  tapItem(item: ItemId): void { lgui.toast(`item.${item}`); }

  private stateOf(wave: number): ChestState {
    const chapterId = lobbyModel.get().chapterId;
    const chapter = chapterModel.find(chapterId);
    if (!chapter) throw new Error(`宝箱：找不到当前章节 ${chapterId}`);
    return chestOf(chapter, wave);
  }

  private async claim(wave: number): Promise<void> {
    const chapterId = lobbyModel.get().chapterId;
    const r = await this.claimRequest.run(chapterId, wave);
    if (!r.ok) return; // 失败框架统一提示
    chapterModel.claimChest(chapterId, wave);
    playerModel.addRewards(r.value, lgui.time.now());
    gameController.refreshRedDots();
    if (lgui.ui.isOpen(ChestView)) lgui.ui.close(ChestView); // 从预览领的：先关预览
    await rewardController.show(r.value);
  }
}
export const chestController = new ChestController();
