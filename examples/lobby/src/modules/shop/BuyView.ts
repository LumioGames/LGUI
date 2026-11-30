import { View, pick, format, lgui } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { BuyDialogUI } from 'lgui/ui';
import { config } from '../common/GameDataModel';
import type { WithFrame } from '../common/PopupFrameView';
import { buyController } from './BuyController';
import { BuyFrameView } from './BuyFrameView';
import { buyScreen, mmss } from './ShopModel';

/** 体力 / 金币购买（Y01–Y08）：两种共用一个弹窗，靠 params.kind 区分。 */
export class BuyView extends View<BuyDialogUI> {
  static component = 'Shop/BuyDialog';
  static layer = 'popup' as const;
  static params: { kind: 'stamina' | 'gold' } = { kind: 'stamina' };

  // frame 交给部件 BuyFrameView 绑标题和关闭按钮（绑定表类型见 common/PopupFrameView 的 WithFrame）。
  bind: WithFrame<Bind<BuyDialogUI>> = {
    frame: { view: BuyFrameView },
    current: {
      text: pick(buyScreen, s => s.kind === 'stamina'
        ? lgui.t('lobby.stamina', { stamina: s.player.stamina, max: s.player.staminaMax })
        : format.number(s.player.gold)),
    },
    countdown: {
      visible: pick(buyScreen, s => s.kind === 'stamina'),
      text: pick(buyScreen, s => s.player.stamina >= s.player.staminaMax ? lgui.t('buy.full') : lgui.t('buy.next', { time: mmss(s.nextSeconds) })),
    },
    offerIcon: { icon: pick(buyScreen, s => config.items[s.kind].icon) },
    offerAmount: { text: pick(buyScreen, s => lgui.t('item.count', { count: s.offer.amount })) },
    priceText: { text: pick(buyScreen, s => s.offer.gems, format.number) },
    leftText: { text: pick(buyScreen, s => lgui.t('buy.left', { left: s.left, max: s.offer.dailyLimit })) },
    buyButton: { enabled: pick(buyScreen, s => s.left > 0), click: () => buyController.buy(), lockWhilePending: true },
  };
  keys: Keys = { back: 'close' };

  onOpen(params: { kind: 'stamina' | 'gold' }): void {
    buyController.open(params.kind);
    this.onUpdate(() => buyController.tick());
  }
}
