import { PartView, pick } from 'lgui';
import type { Bind } from 'lgui';
import type { CurrencyBarUI } from 'lgui/ui';
import { compact } from '../common/FormatModel';
import { playerModel } from '../common/PlayerModel';

/** 顶栏钻石栏（T02）。 */
export class GemBarView extends PartView<CurrencyBarUI> {
  static component = 'Common/CurrencyBar';

  bind: Bind<CurrencyBarUI> = {
    amount: { text: pick(playerModel, s => compact(s.gems)) },
  };
}
