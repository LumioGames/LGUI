import { PartView, pick, lgui } from 'lgui';
import type { Bind } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { rewardModel } from './RewardModel';

/**
 * 获得物品的弹窗框（Common/PopupFrame）。画面上的标题是标题字图片 titleImage，这个框本身藏着；
 * 只把标题文字写进框里的 title 文字（headless 不会把 Label 的 title 同步进子控件 title，测试按 frame.title 读）。
 */
export class RewardFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    title: { text: pick(rewardModel, () => lgui.t('reward.title')) },
  };
}
