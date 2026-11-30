import { config, type PlayerState, type Reward } from './GameDataModel';
import { lgui } from 'lgui';
import { applyRewards, expMax, regenStamina, setStamina } from './RulesModel';

const initial = () => ({
  ...config.initial.player, staminaNextAt: 0,
  staminaMax: config.player.staminaMax, expMax: expMax(config.initial.player.level),
});
type State = ReturnType<typeof initial>;
const withMax = (p: PlayerState): State => ({ ...p, staminaMax: config.player.staminaMax, expMax: expMax(p.level) });
const strip = ({ staminaMax: _a, expMax: _b, ...p }: State): PlayerState => p;

/** 玩家：头像、等级经验、战力、三种货币。 */
export const playerModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(p: PlayerState) { set(withMax(p)); },
  /** 发奖（货币、经验，满了升级）。 */
  addRewards(rewards: Reward[], now: number) { set(withMax(applyRewards(strip(get()), rewards, now))); },
  /** 服务端给的新体力（开战扣体力、买体力）。 */
  setStamina(stamina: number, now: number) { set(withMax(setStamina(strip(get()), stamina, now))); },
  setGems(gems: number) { set({ gems }); },
  setGold(gold: number) { set({ gold }); },
  /** 到点回复体力；超过上限不回复。 */
  regen(now: number) { const p = strip(get()); const n = regenStamina(p, now); if (n !== p) set(withMax(n)); },
}));
