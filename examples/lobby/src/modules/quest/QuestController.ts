import { lgui, Controller } from 'lgui';
import { gameController, stageFocus } from '../common/GameController';
import type { GameService } from '../common/GameService';
import { playerModel } from '../common/PlayerModel';
import { currentMain, isClaimable, questModel } from '../common/QuestModel';
import { rewardController } from '../reward/RewardController';
import { QuestView } from './QuestView';

const game = lgui.service<GameService>('game');

/** 任务（T11、M01、W01–W07）：切页签、领取、前往。 */
export class QuestController extends Controller {
  claimRequest = lgui.request((id: string) => game.claimQuest(id));

  setTab(tab: 'main' | 'daily'): void { questModel.setTab(tab); }

  close(): void { lgui.ui.close(QuestView); }

  /** 点任务项的按钮（W07）：可领就领，没完成就「前往」，已领不做事。 */
  async act(id: string): Promise<void> {
    const q = questModel.get().quests.find(x => x.id === id);
    if (!q) throw new Error(`没有这个任务：${id}`);
    if (q.claimed) return;
    if (isClaimable(q)) return this.claim(id);
    lgui.ui.close(QuestView);
    lgui.emit(stageFocus, { target: q.goto });
  }

  /** 领取：服务端发奖后，本地记一遍、刷新红点、弹获得物品。 */
  async claim(id: string): Promise<void> {
    if (this.claimRequest.get().status === 'pending') return;
    const r = await this.claimRequest.run(id);
    if (!r.ok) return;
    questModel.claimed(id);
    playerModel.addRewards(r.value, lgui.time.now());
    gameController.refreshRedDots();
    await rewardController.show(r.value);
  }

  /** 点大厅主线任务条（M01）：完成就领奖，否则打开任务。 */
  async tapBar(): Promise<void> {
    const q = currentMain(questModel.get().quests);
    if (q && isClaimable(q)) return this.claim(q.id);
    await lgui.ui.open(QuestView);
  }
}
export const questController = new QuestController();
