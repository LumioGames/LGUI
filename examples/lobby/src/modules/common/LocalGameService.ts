// 本地模拟服务：存档放在 lgui.platform.storage，每次请求等 150–400 毫秒，可以设失败率。
import { config, type GameState } from './GameDataModel';
import { lgui } from 'lgui';
import { GameCore, initialGameState } from './GameCoreService';
import { GameError, type GameService } from './GameService';

const SAVE_KEY = 'lobby.save';

export class LocalGameService implements GameService {
  private core: GameCore | null = null;
  constructor(private options: { failRate?: number; random?: () => number } = {}) {}

  private get random() { return this.options.random ?? Math.random; }
  private open(): GameCore {
    if (!this.core) {
      const saved = lgui.platform.storage.get(SAVE_KEY);
      const state = saved ? (JSON.parse(saved) as GameState) : initialGameState(lgui.time.now());
      this.core = new GameCore(state, () => lgui.time.now());
    }
    return this.core;
  }
  /** 模拟网络：延迟、按失败率失败；成功后存档。 */
  private async call<T>(fn: (core: GameCore) => T): Promise<T> {
    await lgui.time.wait(150 + Math.floor(this.random() * 250));
    if (this.random() < (this.options.failRate ?? 0)) throw new GameError('network');
    const core = this.open();
    const result = fn(core);
    lgui.platform.storage.set(SAVE_KEY, JSON.stringify(core.state));
    return result;
  }

  load() { return this.call(c => c.load()); }
  startBattle(chapterId: string) { return this.call(c => c.startBattle(chapterId)); }
  finishBattle(chapterId: string) {
    const { minWave, maxWave, rewards } = config.battle;
    const wave = minWave + Math.floor(this.random() * (maxWave - minWave + 1));
    return this.call(c => c.finishBattle(chapterId, wave, rewards));
  }
  claimChest(chapterId: string, wave: number) { return this.call(c => c.claimChest(chapterId, wave)); }
  signIn() { return this.call(c => c.signIn()); }
  buy(kind: 'stamina' | 'gold') { return this.call(c => c.buy(kind)); }
  claimQuest(id: string) { return this.call(c => c.claimQuest(id)); }
  sendChat(text: string) { return this.call(c => c.sendChat(text)); }
  markSeen(id: string) { return this.call(c => c.markSeen(id)); }
  selectChapter(chapterId: string) { return this.call(c => c.selectChapter(chapterId)); }
}
