import { PartView } from 'lgui';
import type { Bind } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { questController } from './QuestController';

/** 任务弹窗的框（Common/PopupFrame）：关闭按钮（W03）。 */
export class QuestFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    closeButton: { click: () => questController.close() },
  };
}
