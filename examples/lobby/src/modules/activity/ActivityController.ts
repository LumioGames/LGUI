import { lgui, Controller } from 'lgui';
import { activityModel } from './ActivityModel';
import { ActivityView } from './ActivityView';

export class ActivityController extends Controller {
  /** 弹窗打开时记下是哪个入口（标题、图标从配表里这一项取）。 */
  show(id: string) { activityModel.show(id); }
  /** O05 确定：关闭（右上角关闭按钮由 frame 的 PopupFrameView 处理）。 */
  close() { lgui.ui.close(ActivityView); }
}
export const activityController = new ActivityController();
