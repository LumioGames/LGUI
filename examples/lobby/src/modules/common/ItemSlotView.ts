import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { ItemSlotUI } from 'lgui/ui';
import { config, type Reward } from './GameDataModel';

/** 道具格（Common/ItemSlot）：品质框、图标、数量。领奖、宝箱预览、结算的列表子项都用它。 */
export class ItemSlotView extends ItemView<ItemSlotUI, Reward> {
  static component = 'Common/ItemSlot';

  bind: ItemBind<ItemSlotUI, Reward> = {
    quality: { page: r => config.items[r.item].quality },
    icon: { icon: r => config.items[r.item].icon },
    count: { text: r => lgui.t('item.count', { count: r.count }) },
  };
}
