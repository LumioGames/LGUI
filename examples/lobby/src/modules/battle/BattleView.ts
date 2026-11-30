import { View, lgui, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { BattlePanelUI } from 'lgui/ui';
import { config } from '../common/GameDataModel';
import { battleModel } from './BattleModel';
import { battleController } from './BattleController';

/** 战斗占位页（Z01–Z04）：每秒涨一波，durationMs 后或点跳过出结算。全屏，盖住大厅（大厅的定时器自动暂停）。 */
export class BattleView extends View<BattlePanelUI> {
  static component = 'Battle/BattlePanel';
  static layer = 'page' as const;
  static fullScreen = true;
  static bothOrientations = true;

  bind: Bind<BattlePanelUI> = {
    sceneLoader: { icon: pick(battleModel, s => s.scene) },
    waveBar: { progress: pick(battleModel, s => (s.totalWaves ? Math.round((s.wave / s.totalWaves) * 100) : 0)) },
    waveText: { text: pick(battleModel, s => lgui.t('battle.wave', { wave: s.wave, total: s.totalWaves })) },
    skipButton: { click: () => battleController.finish(), lockWhilePending: true },
  };
  keys: Keys = { back: 'none' };

  onOpen(): void {
    this.every(config.battle.waveTickMs, () => battleController.nextWave());
    this.after(config.battle.durationMs, () => { void battleController.finish(); });
  }
}
