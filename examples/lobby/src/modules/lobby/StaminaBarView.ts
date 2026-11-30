import { PartView, pick, lgui } from 'lgui';
import type { Bind } from 'lgui';
import type { CurrencyBarUI } from 'lgui/ui';
import { playerModel } from '../common/PlayerModel';

/** 顶栏体力栏（T04）：当前/上限。 */
export class StaminaBarView extends PartView<CurrencyBarUI> {
  static component = 'Common/CurrencyBar';

  bind: Bind<CurrencyBarUI> = {
    amount: { text: pick(playerModel, s => lgui.t('lobby.stamina', { stamina: s.stamina, max: s.staminaMax })) },
  };
}
