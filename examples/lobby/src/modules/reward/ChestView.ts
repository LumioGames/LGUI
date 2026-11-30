import { View, pick, lgui } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ChestDialogUI } from 'lgui/ui';
import type { Reward } from '../common/GameDataModel';
import { ItemSlotView } from '../common/ItemSlotView';
import type { WithFrame } from '../common/PopupFrameView';
import { chestPreview } from './RewardModel';
import { chestController } from './ChestController';
import { ChestFrameView } from './ChestFrameView';

/** 宝箱预览（X01–X06）：popup，未达成、已领的宝箱点开看奖励和条件。 */
export class ChestView extends View<ChestDialogUI> {
  static component = 'Reward/ChestDialog';
  static layer = 'popup' as const;
  static params: { wave: number } = { wave: 0 };

  // frame 交给部件 ChestFrameView 绑动态标题和关闭按钮（绑定表类型见 common/PopupFrameView 的 WithFrame）。
  bind: WithFrame<Bind<ChestDialogUI>> = {
    frame: { view: ChestFrameView },
    items: {
      items: pick(chestPreview, p => p.rewards), item: ItemSlotView, key: (r: Reward) => r.item,
      select: item => chestController.tapItem(item),
    },
    condition: { text: pick(chestPreview, p => lgui.t('chest.condition', { wave: p.wave, best: p.bestWave })) },
    claimButton: {
      text: pick(chestPreview, p => lgui.t(p.state === 'ready' ? 'chest.claim' : 'chest.ok')),
      click: () => chestController.confirm(), lockWhilePending: true,
    },
  };
  keys: Keys = { back: 'close' };

  onOpen(params: { wave: number }): void { chestController.preview(params.wave); }
}
