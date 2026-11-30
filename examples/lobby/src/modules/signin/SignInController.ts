// 签到：领今天的奖励（领取按钮、点可领的格子、点可领的大奖格都走 claim）。
import { lgui, Controller } from 'lgui';
import { gameController } from '../common/GameController';
import type { GameService } from '../common/GameService';
import { playerModel } from '../common/PlayerModel';
import { dayState, signInModel } from '../common/SignInModel';
import { rewardController } from '../reward/RewardController';
const game = lgui.service<GameService>('game');

export class SignInController extends Controller {
  claimRequest = lgui.request(() => game.signIn());

  /** 打开签到时按现在的时间重算红点（跨天以后才对得上）。 */
  opened(): void { gameController.refreshRedDots(); }

  /** 点了第 day 天（1–7）的格子：今天可领的那格才领取。 */
  async tapDay(day: number): Promise<void> {
    if (dayState(signInModel.get(), day - 1, lgui.time.now()) !== 'ready') return;
    await this.claim();
  }

  /** 领今天的签到奖励；失败由框架统一提示，格子不变。 */
  async claim(): Promise<void> {
    if (this.claimRequest.get().status === 'pending') return;
    const r = await this.claimRequest.run();
    if (!r.ok) return;
    const now = lgui.time.now();
    signInModel.claimed(now);
    playerModel.addRewards(r.value, now);
    gameController.refreshRedDots();
    await rewardController.show(r.value);
  }
}
export const signInController = new SignInController();
