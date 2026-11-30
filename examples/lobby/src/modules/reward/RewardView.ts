import { View, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { RewardDialogUI } from 'lgui/ui';
import type { Reward } from '../common/GameDataModel';
import { ItemSlotView } from '../common/ItemSlotView';
import type { WithFrame } from '../common/PopupFrameView';
import { rewardModel } from './RewardModel';
import { rewardController } from './RewardController';
import { RewardFrameView } from './RewardFrameView';

/** 获得物品（X07–X11）：modal，所有领奖都弹它。几份奖励排队用 rewardController.show。 */
export class RewardView extends View<RewardDialogUI> {
  static component = 'Reward/RewardDialog';
  static layer = 'modal' as const;
  static params: { rewards: Reward[] } = { rewards: [] };

  bind: WithFrame<Bind<RewardDialogUI>> = {
    mask: { click: () => rewardController.close() },
    frame: { view: RewardFrameView },
    titleImage: { icon: 'ui://Reward/titleReward' },
    items: { items: pick(rewardModel, s => s.showing), item: ItemSlotView },
  };
  keys: Keys = { back: 'close' };

  onOpen(params: { rewards: Reward[] }): void { rewardController.opened(params.rewards); }
  onClose(): void { rewardController.closed(); }
}
