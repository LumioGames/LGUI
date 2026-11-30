// 购买弹窗（BuyView）的数据：当前买哪种、下一点体力还剩几秒；和玩家、次数合成一个给界面读的数据源。
import { lgui } from 'lgui';
import { buyModel } from '../common/BuyModel';
import { config } from '../common/GameDataModel';
import { playerModel } from '../common/PlayerModel';

export type BuyKind = 'stamina' | 'gold';

const initial = () => ({ kind: 'stamina' as BuyKind, nextSeconds: 0 });

/** 购买弹窗正在买哪种，下一点体力还剩几秒（向上取整；体力满时是 0）。 */
export const shopModel = lgui.Model(initial(), set => ({
  reset() { set(initial()); },
  open(kind: BuyKind) { set({ kind }); },
  setNextSeconds(nextSeconds: number) { set({ nextSeconds }); },
}));

/** 下一点体力还剩几秒：体力满（staminaNextAt 是 0）时是 0。 */
export function nextSeconds(staminaNextAt: number, now: number): number {
  return staminaNextAt ? Math.max(0, Math.ceil((staminaNextAt - now) / 1000)) : 0;
}

/** 秒数写成「mm:ss」。 */
export function mmss(seconds: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** 这种今天还能买几次。 */
export function buysLeft(kind: BuyKind, s: { staminaLeft: number; goldLeft: number }): number {
  return kind === 'stamina' ? s.staminaLeft : s.goldLeft;
}

type BuyScreen = ReturnType<typeof shopModel.get> & {
  player: ReturnType<typeof playerModel.get>;
  left: number;
  offer: (typeof config.buy)[BuyKind];
};

/** 给购买弹窗读的合成数据源：正在买的种类 + 玩家 + 今日次数 + 这种的价格。任何一个变了都通知。 */
export const buyScreen = {
  get(): BuyScreen {
    const s = shopModel.get();
    return { ...s, player: playerModel.get(), left: buysLeft(s.kind, buyModel.get()), offer: config.buy[s.kind] };
  },
  subscribe(listener: () => void): () => void {
    const offs = [shopModel.subscribe(listener), playerModel.subscribe(listener), buyModel.subscribe(listener)];
    return () => { for (const off of offs) off(); };
  },
};
