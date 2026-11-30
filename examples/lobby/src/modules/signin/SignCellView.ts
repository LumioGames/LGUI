import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { SignCellUI } from 'lgui/ui';
import { config, type Reward } from '../common/GameDataModel';
import type { DayState } from '../common/SignInModel';

/** 签到的一格：第几天（1–7）、奖励、三态。 */
export interface SignDay { day: number; rewards: Reward[]; state: DayState }

/** 第 1–6 天的格子（SignIn/SignCell，Q05）：每天一样奖励。 */
export class SignCellView extends ItemView<SignCellUI, SignDay> {
  static component = 'SignIn/SignCell';

  bind: ItemBind<SignCellUI, SignDay> = {
    state: { page: d => d.state },
    title: { text: d => lgui.t('signIn.day', { day: d.day }) },
    icon: { icon: d => config.items[d.rewards[0].item].icon },
    count: { text: d => lgui.t('item.count', { count: d.rewards[0].count }) },
  };
}
