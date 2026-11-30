import { View, pick } from 'lgui';
import type { Bind, ComponentBinding, Keys } from 'lgui';
import type { QuestDialogUI } from 'lgui/ui';
import { redDotPaths } from '../common/GameController';
import { questModel, sortQuests, type Quest } from '../common/QuestModel';
import { questController } from './QuestController';
import { QuestFrameView } from './QuestFrameView';
import { QuestItemView } from './QuestItemView';

/** 任务弹窗（W01–W07）：主线 / 每日两页，列表可领的在前、已领的在后。 */
export class QuestView extends View<QuestDialogUI> {
  static component = 'Quest/QuestDialog';
  static layer = 'popup' as const;

  // frame 是 Common/PopupFrame（Label 扩展）：生成的类型不让写 view / frame.closeButton，这里补上子组件的绑定类型（运行时 view 照常生效）。
  bind: Bind<QuestDialogUI> & { frame?: ComponentBinding } = {
    frame: { view: QuestFrameView },
    tab: { page: pick(questModel, s => s.tab) },
    mainTab: { click: () => questController.setTab('main'), redDot: redDotPaths.quest('main') },
    dailyTab: { click: () => questController.setTab('daily'), redDot: redDotPaths.quest('daily') },
    list: {
      items: pick(questModel, s => sortQuests(s.quests.filter(q => q.kind === s.tab))),
      item: QuestItemView,
      key: (q: Quest) => q.id,
      select: (id: string) => questController.act(id),
    },
  };
  keys: Keys = { back: 'close' };
}
