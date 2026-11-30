import { View, lgui, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ResultDialogUI } from 'lgui/ui';
import type { BattleResult } from '../common/GameDataModel';
import { ItemSlotView } from '../common/ItemSlotView';
import { battleModel, isVictory } from './BattleModel';
import { battleController } from './BattleController';

/** 结算（Z05–Z09）。显示的数据读 battleModel.result（打开前由 battleController 写入，和 params.result 是同一份）。 */
export class ResultView extends View<ResultDialogUI> {
  static component = 'Battle/ResultDialog';
  static layer = 'modal' as const;
  static params: { result: BattleResult | null } = { result: null };

  bind: Bind<ResultDialogUI> = {
    titleImage: { icon: pick(battleModel, s => (s.result && isVictory(s.result) ? 'ui://Battle/titleVictory' : 'ui://Battle/titleDefeat')) },
    waveText: { text: pick(battleModel, s => lgui.t('result.reach', { wave: s.result?.wave ?? 0 })) },
    recordText: { visible: pick(battleModel, s => s.result?.newRecord === true), text: pick(battleModel, () => lgui.t('result.newRecord')) },
    items: { items: pick(battleModel, s => s.result?.rewards ?? []), item: ItemSlotView },
    backButton: { click: () => battleController.back() },
  };
  keys: Keys = { back: () => battleController.back() };
}
