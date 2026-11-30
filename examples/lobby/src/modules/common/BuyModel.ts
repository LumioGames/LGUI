import { config, type BuyState } from './GameDataModel';
import { lgui } from 'lgui';
import { buysForDay } from './RulesModel';

/** 读档之前 day 是 0：读档（load）带来存档里的那一天。 */
const initial = (): BuyState => ({ staminaLeft: config.initial.buy.staminaLeft, goldLeft: config.initial.buy.goldLeft, day: 0 });

/** 体力、金币今日剩余购买次数，和这些次数是哪一天的（dayIndex）。 */
export const buyModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(s: BuyState) { set({ staminaLeft: s.staminaLeft, goldLeft: s.goldLeft, day: s.day }); },
  /** 按现在的时间结算：跨天回到每日上限（和模拟服务端同一份规则，见 RulesModel.buysForDay）。 */
  catchUp(now: number) {
    const next = buysForDay(get(), now);
    if (next !== get()) set(next);
  },
  spent(kind: 'stamina' | 'gold') {
    if (kind === 'stamina') set({ staminaLeft: get().staminaLeft - 1 });
    else set({ goldLeft: get().goldLeft - 1 });
  },
}));
