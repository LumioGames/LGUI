import { PartView } from 'lgui';
import type { Bind } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { chapterController } from './ChapterController';

/** 切换关卡弹窗的框（Common/PopupFrame，跨包子组件只能用 PartView 绑）：关闭按钮 K03。 */
export class ChapterFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    closeButton: { click: () => chapterController.close() },
  };
}
