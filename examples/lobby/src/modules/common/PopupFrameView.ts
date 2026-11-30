import { PartView } from 'lgui';
import type { Bind, ComponentBinding } from 'lgui';
import type { PopupFrameUI } from 'lgui/ui';
import { gameController } from './GameController';

/**
 * 通用弹窗框（Common/PopupFrame）的部件：右上角关闭按钮关掉当前激活的弹窗（和返回键一样）。
 * 弹窗里写 `frame: { view: PopupFrameView }`；标题固定的写在 ui/ 实例的 <Label title>，动态标题在同一项里加 `text`。
 * 框架缺口（LGUI 0.3.0）：PopupFrame 是 Label 扩展，生成的绑定类型里 Label 不收 view，导出的跨包子组件也不展开成 frame.closeButton，
 * 所以弹窗的绑定表类型用 WithFrame<Bind<…UI>>；运行时和 lgui check 的规范检查都认 view。
 */
export class PopupFrameView extends PartView<PopupFrameUI> {
  static component = 'Common/PopupFrame';

  bind: Bind<PopupFrameUI> = {
    closeButton: { click: () => gameController.closeTop() },
  };
}

/** 弹窗绑定表的类型：frame 当普通子组件（可以挂 view，也可以绑 text 当标题）。 */
export type WithFrame<B> = Omit<B, 'frame'> & { frame?: ComponentBinding & { text?: unknown } };
