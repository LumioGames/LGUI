import { PartView, pick, lgui } from 'lgui';
import type { Bind } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { chestPreview } from './RewardModel';
import { chestController } from './ChestController';

/** 宝箱预览的弹窗框（Common/PopupFrame）：动态标题（X02）和关闭按钮（X03）。 */
export class ChestFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    title: { text: pick(chestPreview, p => (p.last ? lgui.t('chest.clear') : lgui.t('chest.wave', { wave: p.wave }))) },
    closeButton: { click: () => chestController.closePreview() },
  };
}
