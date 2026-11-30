import { config, type Reward, type SignInState } from './GameDataModel';
import { lgui } from 'lgui';
import { canSignIn, dayIndex, signInSlot } from './RulesModel';

export type DayState = 'claimed' | 'ready' | 'waiting';
const initial = () => ({ count: 0, lastClaimDay: null as number | null, days: config.signInDays.map(rewards => ({ rewards })) as { rewards: Reward[] }[] });
type State = ReturnType<typeof initial>;
const asState = (s: State): SignInState => ({ count: s.count, lastDay: s.lastClaimDay });

/** 今天能不能签（红点和按钮用）。 */
export function canClaimToday(s: State, now: number): boolean { return canSignIn(asState(s), now); }
/** 第 i 格（0–6）的状态。 */
export function dayState(s: State, i: number, now: number): DayState {
  const can = canSignIn(asState(s), now);
  const slot = signInSlot(asState(s), now);
  const claimedCount = can && slot === 0 ? 0 : s.count;
  if (i < claimedCount) return 'claimed';
  return can && i === slot ? 'ready' : 'waiting';
}

/** 签到：7 天奖励、已签天数、上次签到的日子。 */
export const signInModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(s: SignInState) { set({ count: s.count, lastClaimDay: s.lastDay }); },
  /** 服务端确认签到成功后记一笔。 */
  claimed(now: number) { const slot = signInSlot(asState(get()), now); set({ count: slot + 1, lastClaimDay: dayIndex(now) }); },
}));
