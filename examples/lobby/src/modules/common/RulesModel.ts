// 纯规则：Model（客户端）和 GameCore（模拟服务端）都用这一份，结果才一致。
import { config, type BuyState, type PlayerState, type Reward } from './GameDataModel';

const DAY = 86_400_000;
/** 本机日期的天序号（跨天按本机 0 点算）。 */
export function dayIndex(ms: number): number {
  return Math.floor((ms - new Date(ms).getTimezoneOffset() * 60_000) / DAY);
}

/** 这一级升到下一级要多少经验（现在每级一样，见 config/player.json）。 */
export function expMax(_level: number): number { return config.player.expPerLevel; }

/** 加经验，满了升级（可以连升）。 */
export function addExp(p: { level: number; exp: number }, amount: number): { level: number; exp: number } {
  let { level, exp } = p;
  exp += amount;
  while (exp >= expMax(level)) { exp -= expMax(level); level += 1; }
  return { level, exp };
}

/** 发奖：货币和经验进玩家数据，其他道具只展示。 */
export function applyRewards(p: PlayerState, rewards: Reward[], now: number): PlayerState {
  let next = { ...p };
  for (const r of rewards) {
    if (r.item === 'gems') next.gems += r.count;
    else if (r.item === 'gold') next.gold += r.count;
    else if (r.item === 'stamina') next = setStamina(next, next.stamina + r.count, now);
    else if (r.item === 'exp') next = { ...next, ...addExp(next, r.count) };
  }
  return next;
}

/** 改体力并维护回复时间：从满变成不满时开始计时，回满时停。 */
export function setStamina(p: PlayerState, stamina: number, now: number): PlayerState {
  const max = config.player.staminaMax;
  let nextAt = p.staminaNextAt;
  if (stamina >= max) nextAt = 0;
  else if (!nextAt) nextAt = now + config.player.staminaRegenMs;
  return { ...p, stamina, staminaNextAt: nextAt };
}

/** 按时间回复体力；超过上限不回复。 */
export function regenStamina(p: PlayerState, now: number): PlayerState {
  const max = config.player.staminaMax;
  if (p.stamina >= max) return p.staminaNextAt ? { ...p, staminaNextAt: 0 } : p;
  let { stamina, staminaNextAt } = p;
  if (!staminaNextAt) return { ...p, staminaNextAt: now + config.player.staminaRegenMs };
  while (stamina < max && now >= staminaNextAt) { stamina += 1; staminaNextAt += config.player.staminaRegenMs; }
  if (stamina >= max) staminaNextAt = 0;
  return stamina === p.stamina && staminaNextAt === p.staminaNextAt ? p : { ...p, stamina, staminaNextAt };
}

/** 今天还能不能签到。 */
export function canSignIn(s: { count: number; lastDay: number | null }, now: number): boolean {
  const today = dayIndex(now);
  return s.lastDay !== today && (s.count < config.signInDays.length || s.lastDay === null || today > s.lastDay);
}
/** 今天要领的是第几格（从 0 起，签到表有几天就有几格）；全部领完、又到新的一天时从头开始。 */
export function signInSlot(s: { count: number; lastDay: number | null }, now: number): number {
  const days = config.signInDays.length;
  return s.count >= days && canSignIn(s, now) ? 0 : Math.min(s.count, days - 1);
}

/** 每日购买次数：跨天（本机 0 点）回到配表的每日上限，同一天原样返回。 */
export function buysForDay(s: BuyState, now: number): BuyState {
  const today = dayIndex(now);
  return s.day === today ? s : { staminaLeft: config.buy.stamina.dailyLimit, goldLeft: config.buy.gold.dailyLimit, day: today };
}

export type ChestState = 'locked' | 'ready' | 'claimed';
export function chestState(bestWave: number, wave: number, claimedWaves: number[]): ChestState {
  if (claimedWaves.includes(wave)) return 'claimed';
  return bestWave >= wave ? 'ready' : 'locked';
}
