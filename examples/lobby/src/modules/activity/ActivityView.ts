import { lgui, View, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ActivityDialogUI } from 'lgui/ui';
import { PopupFrameView, type WithFrame } from '../common/PopupFrameView';
import { activityModel, findEntry } from './ActivityModel';
import { activityController } from './ActivityController';

/** 通用活动弹窗（O01–O05）：所有占位入口点了都打开它，标题和图标取入口那一项。 */
export class ActivityView extends View<ActivityDialogUI> {
  static component = 'Activity/ActivityDialog';
  static layer = 'popup' as const;
  static params: { id: string } = { id: '' };

  // 绑定先于 onOpen：第一次打开时 id 还是 null，标题和图标先空着，onOpen 里记下 id 后马上刷新。
  bind: WithFrame<Bind<ActivityDialogUI>> = {
    frame:    { view: PopupFrameView, text: pick(activityModel, s => (s.id === null ? '' : lgui.t(`entry.${s.id}`))) },
    icon:     { icon: pick(activityModel, s => (s.id === null ? '' : findEntry(s.id).icon)) },
    desc:     { text: pick(activityModel, () => lgui.t('activity.desc')) },
    okButton: { click: () => activityController.close() },
  };
  keys: Keys = { back: 'close' };

  onOpen(params: { id: string }) { activityController.show(params.id); }
}
