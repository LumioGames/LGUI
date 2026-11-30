import { PartView, pick, lgui } from 'lgui';
import type { Bind } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { buyController } from './BuyController';
import { buyScreen } from './ShopModel';

/** 购买弹窗的框（Common/PopupFrame）：标题跟着种类换（Y02），关闭按钮（Y03）。 */
export class BuyFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    title: { text: pick(buyScreen, s => lgui.t(s.kind === 'stamina' ? 'buy.titleStamina' : 'buy.titleGold')) },
    closeButton: { click: () => buyController.close() },
  };
}
