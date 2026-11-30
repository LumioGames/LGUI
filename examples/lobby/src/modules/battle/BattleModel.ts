import { lgui } from 'lgui';
import { config, type BattleResult } from '../common/GameDataModel';

/** idle：没在打；fighting：战斗页里涨波数；finishing：结算请求中；done：已出结算。 */
export type BattlePhase = 'idle' | 'fighting' | 'finishing' | 'done';

const initial = () => ({
  phase: 'idle' as BattlePhase,
  chapterId: '',
  /** 本章插画（Z01 复用 S02）。 */
  scene: '',
  /** 战斗页上显示的当前波数（Z02）。 */
  wave: 0,
  totalWaves: 0,
  result: null as BattleResult | null,
});

/**
 * 胜负（Z06）。设计包没给规则，暂定：到达波数 ≥ 本章第一个宝箱的波数算胜利。
 */
export function isVictory(result: BattleResult): boolean {
  const first = config.chapters.find(c => c.id === result.chapterId)?.chests[0];
  return first !== undefined && result.wave >= first.wave;
}

/** 战斗：进行中的波数、结算结果。 */
export const battleModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  /** 开战：从第 1 波开始。 */
  begin(chapterId: string, scene: string, totalWaves: number) { set({ ...initial(), phase: 'fighting', chapterId, scene, wave: 1, totalWaves }); },
  /** 涨一波，最多到本章总波数。 */
  nextWave() { const s = get(); if (s.phase === 'fighting' && s.wave < s.totalWaves) set({ wave: s.wave + 1 }); },
  setPhase(phase: BattlePhase) { set({ phase }); },
  finished(result: BattleResult) { set({ phase: 'done', result }); },
}));
