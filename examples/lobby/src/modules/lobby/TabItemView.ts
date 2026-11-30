import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { TabItemUI } from 'lgui/ui';
import type { TabConfig } from '../common/GameDataModel';

/** 底部页签的一项（D03–D08）；dot 是页签红点亮不亮（见 LobbyDotsModel），upgrade 是升级箭头（配表）。 */
export type TabItemData = TabConfig & { dot: boolean };

/** 页签图标：tabShop、tabHero……（ui/ 里 Lobby 包的图片）。 */
const iconOf = (t: TabConfig) => `ui://Lobby/tab${t.tab[0].toUpperCase()}${t.tab.slice(1)}`;

export class TabItemView extends ItemView<TabItemUI, TabItemData> {
  static component = 'Lobby/TabItem';

  bind: ItemBind<TabItemUI, TabItemData> = {
    icon: { icon: t => iconOf(t) },
    title: { text: t => lgui.t(`entry.${t.id}`) },
    redDot: { visible: t => t.dot },
    upgrade: { visible: t => t.upgrade },
  };
}
