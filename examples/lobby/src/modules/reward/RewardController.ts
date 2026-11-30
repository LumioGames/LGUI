import { lgui, Controller, LgRuntimeError } from 'lgui';
import type { Reward } from '../common/GameDataModel';
import { rewardCollected } from '../common/GameController';
import { rewardModel } from './RewardModel';
import { RewardView } from './RewardView';

/** 获得物品（X07–X11）：所有领奖都弹它，关掉时广播 rewardCollected。 */
export class RewardController extends Controller {
  /**
   * 弹获得物品；正在显示别的奖励就排队，一个关了再弹下一个。
   * 框架的 modal 队列只排不同的界面：同一个 RewardView 再 open 会合并成一次、丢掉这次的参数，所以同一种界面的排队放在这里。
   */
  show(rewards: Reward[]): Promise<void> {
    rewardModel.enqueue(rewards);
    return this.next();
  }

  /** 点暗底（任意处）继续。 */
  close(): void { lgui.ui.close(RewardView); }

  /** RewardView 打开了（不管是谁打开的）：记下正在显示的奖励，放领奖音。 */
  opened(rewards: Reward[]): void {
    rewardModel.shown(rewards);
    lgui.sound.play('ui://Common/reward');
  }

  /** RewardView 关掉了（不管怎么关的）：广播，再弹排着队的下一份。 */
  closed(): void {
    const { showing } = rewardModel.get();
    rewardModel.done();
    lgui.emit(rewardCollected, { rewards: showing });
    void this.next();
  }

  private async next(): Promise<void> {
    const rewards = rewardModel.take();
    if (!rewards) return;
    try {
      await lgui.ui.open(RewardView, { rewards });
    } catch (error) {
      // 还没显示就被关掉了（closeAll、popTo）：框架说明这是正常的先后顺序。和框架的 modal 队列一样，接着放下一份。
      if (!(error instanceof LgRuntimeError && error.code === 'LGUI-RT-081')) throw error;
      rewardModel.done();
      await this.next();
    }
  }
}
export const rewardController = new RewardController();
