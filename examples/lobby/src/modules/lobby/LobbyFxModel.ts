// 大厅动效的数据：触发计数（广播站来了事件，Controller 加一，界面上对应的动效 play 一次），
// 和大厅是不是被全屏界面盖着（循环动效盖住时停、露出来按当前数据重新开始）。
import { lgui } from 'lgui';
import type { Readable } from 'lgui';
import { chestOf } from '../common/ChapterModel';
import { config, type Reward } from '../common/GameDataModel';
import { playerModel } from '../common/PlayerModel';
import { lobbyStageModel } from './LobbyStageModel';

const initial = () => ({
  /** 领到金币的 rewardCollected 来了几次：金币飞到顶栏、金币栏跳一下（coinFly）。 */
  gold: 0,
  /** 领到钻石的 rewardCollected 来了几次：钻石飞到顶栏、钻石栏跳一下（gemFly）。 */
  gems: 0,
  /** stageFocus 每个目标（元素编号）来了几次：对应入口闪一下。 */
  focus: {} as Record<string, number>,
  /** 大厅正被全屏界面（战斗）盖着。 */
  covered: false,
});

export const lobbyFxModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  /** 获得物品关掉了：奖励里有金币 / 钻石的，对应的飞入动效各播一次。 */
  coinsCollected(rewards: Reward[]) {
    const { gold, gems } = get();
    set({ gold: gold + (rewards.some(r => r.item === 'gold') ? 1 : 0), gems: gems + (rewards.some(r => r.item === 'gems') ? 1 : 0) });
  },
  focus(target: string) { const f = get().focus; set({ focus: { ...f, [target]: (f[target] ?? 0) + 1 } }); },
  setCovered(covered: boolean) { set({ covered }); },
}));

/**
 * 大厅循环动效该不该放（给 playing 绑定）：宝箱可领闪光（chestReady，按位置）、开始按钮呼吸（startPulse，体力够开一局）。
 * 大厅被盖着时一律为假：h5 盖住时把动效直接停掉（不是暂停），绑定记着上一次的「真」不会再开始，
 * 所以盖住时先变假、露出来再按当前数据变真，动效重新开始（见 bug 墙「盖住时暂停动效」）。
 */
export const lobbyLoopsModel: Readable<{ chests: boolean[]; start: boolean }> = {
  get() {
    const shown = !lobbyFxModel.get().covered;
    const ch = lobbyStageModel.get();
    return {
      chests: ch.chests.map(c => shown && chestOf(ch, c.wave) === 'ready'),
      start: shown && playerModel.get().stamina >= config.battle.staminaCost,
    };
  },
  subscribe(listener) {
    const offs = [lobbyFxModel.subscribe(listener), lobbyStageModel.subscribe(listener), playerModel.subscribe(listener)];
    return () => { for (const off of offs) off(); };
  },
};
