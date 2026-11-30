import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { ActivityEntryUI } from 'lgui/ui';
import type { EntryConfig } from '../common/GameDataModel';

/** 左右活动栏的一项（L01–L06、R01–R06）；dot 是这一项的红点亮不亮（见 LobbyDotsModel）。 */
export type ActivityEntryData = EntryConfig & { dot: boolean };

export class ActivityEntryView extends ItemView<ActivityEntryUI, ActivityEntryData> {
  static component = 'Lobby/ActivityEntry';

  bind: ItemBind<ActivityEntryUI, ActivityEntryData> = {
    icon: { icon: e => e.icon },
    title: { text: e => lgui.t(`entry.${e.id}`) },
    redDot: { visible: e => e.dot },
  };
}
