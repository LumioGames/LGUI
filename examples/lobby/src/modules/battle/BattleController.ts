import { lgui, Controller } from 'lgui';
import { config } from '../common/GameDataModel';
import type { GameService } from '../common/GameService';
import { gameController } from '../common/GameController';
import { playerModel } from '../common/PlayerModel';
import { chapterModel } from '../common/ChapterModel';
import { lobbyModel } from '../common/LobbyModel';
import { BuyView } from '../shop/BuyView';
import { battleModel } from './BattleModel';
import { BattleView } from './BattleView';
import { ResultView } from './ResultView';

const game = lgui.service<GameService>('game');

/** 开始游戏（M09）→ 战斗页（Z01–Z04）→ 结算（Z05–Z09）→ 回大厅。 */
export class BattleController extends Controller {
  startRequest = lgui.request((chapterId: string) => game.startBattle(chapterId));
  finishRequest = lgui.request((chapterId: string) => game.finishBattle(chapterId));

  /** 开始游戏（大厅 M09）：体力不够提示并打开体力购买；够就扣体力、进战斗页。 */
  async start(): Promise<void> {
    if (playerModel.get().stamina < config.battle.staminaCost) {
      lgui.toast('toast.noStamina');
      await lgui.ui.open(BuyView, { kind: 'stamina' });
      return;
    }
    const chapterId = lobbyModel.get().chapterId;
    const r = await this.startRequest.run(chapterId);
    if (!r.ok || !r.value) return;                       // 失败框架统一提示；体力不扣、不进战斗
    playerModel.setStamina(r.value.stamina, lgui.time.now());
    const chapter = chapterModel.find(chapterId);
    if (!chapter) throw new Error(`没有章节 ${chapterId}`);
    battleModel.begin(chapterId, chapter.scene, chapter.totalWaves);
    await lgui.ui.open(BattleView);
  }

  /** 战斗页每过 waveTickMs 涨一波。 */
  nextWave(): void { battleModel.nextWave(); }

  /** 时间到或点跳过（Z04）：结算，记奖励、最高波数、红点，打开结算。只结算一次。 */
  async finish(): Promise<void> {
    const { phase, chapterId } = battleModel.get();
    if (phase !== 'fighting') return;
    battleModel.setPhase('finishing');
    const r = await this.finishRequest.run(chapterId);
    if (!r.ok || !r.value) { battleModel.setPhase('fighting'); return; }   // 失败框架统一提示，可以再点跳过
    const result = r.value;
    playerModel.addRewards(result.rewards, lgui.time.now());
    chapterModel.setBestWave(result.chapterId, result.wave);
    gameController.refreshRedDots();
    battleModel.finished(result);
    await lgui.ui.open(ResultView, { result });
  }

  /** 返回大厅（Z09）：关掉结算和战斗页。 */
  back(): void {
    lgui.ui.close(ResultView);
    lgui.ui.close(BattleView);
    battleModel.reset();
  }
}
export const battleController = new BattleController();
