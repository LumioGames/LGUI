// 测试用的假服务：没有延迟，结果固定，能指定初始条件和「下一次失败」，记录调用。
// 同一个实例在重新 start app 后还留着数据（测「存档」用）。
import { config, type BuyState, type ChapterState, type PlayerState, type QuestState, type Reward } from './GameDataModel';
import { lgui } from 'lgui';
import { GameCore, initialGameState } from './GameCoreService';
import { GameError, type GameService } from './GameService';
import { dayIndex } from './RulesModel';

export interface FakeOptions {
  /** 今天是签到第几天（1–7）：前面的天数都已签，今天还没签。 */
  signInDay?: number;
  player?: Partial<PlayerState>;
  chapterId?: string;
  chapters?: (Partial<ChapterState> & { id: string })[];
  quests?: (Partial<QuestState> & { id: string })[];
  buy?: Partial<BuyState>;
  seenDots?: string[];
  /** finishBattle 给的结果，默认第 7 波、金币 +500、经验 +30。 */
  battle?: { wave: number; rewards: Reward[] };
}

export class FakeGameService implements GameService {
  /** 调用记录：方法名和参数。 */
  calls: { method: string; args: unknown[] }[] = [];
  private core: GameCore | null = null;
  private failing: string | null = null;
  constructor(private options: FakeOptions = {}) {}

  /** 下一次调用（任意方法）失败。 */
  failNext(code = 'network'): void { this.failing = code; }

  private open(): GameCore {
    if (this.core) return this.core;
    const o = this.options;
    const now = lgui.time.now();
    const s = initialGameState(now);
    if (o.signInDay !== undefined) s.signIn = { count: o.signInDay - 1, lastDay: o.signInDay > 1 ? dayIndex(now) - 1 : null };
    if (o.player) s.player = { ...s.player, ...o.player };
    if (o.chapterId) s.chapterId = o.chapterId;
    for (const c of o.chapters ?? []) Object.assign(s.chapters.find(x => x.id === c.id) ?? {}, c);
    for (const q of o.quests ?? []) Object.assign(s.quests.find(x => x.id === q.id) ?? {}, q);
    if (o.buy) s.buy = { ...s.buy, ...o.buy };
    if (o.seenDots) s.seenDots = [...o.seenDots];
    this.core = new GameCore(s, () => lgui.time.now());
    return this.core;
  }
  private async call<T>(method: string, args: unknown[], fn: (core: GameCore) => T): Promise<T> {
    this.calls.push({ method, args });
    if (this.failing) { const code = this.failing; this.failing = null; throw new GameError(code); }
    return fn(this.open());
  }

  load() { return this.call('load', [], c => c.load()); }
  startBattle(chapterId: string) { return this.call('startBattle', [chapterId], c => c.startBattle(chapterId)); }
  finishBattle(chapterId: string) {
    const b = this.options.battle ?? { wave: 7, rewards: config.battle.rewards };
    return this.call('finishBattle', [chapterId], c => c.finishBattle(chapterId, b.wave, b.rewards));
  }
  claimChest(chapterId: string, wave: number) { return this.call('claimChest', [chapterId, wave], c => c.claimChest(chapterId, wave)); }
  signIn() { return this.call('signIn', [], c => c.signIn()); }
  buy(kind: 'stamina' | 'gold') { return this.call('buy', [kind], c => c.buy(kind)); }
  claimQuest(id: string) { return this.call('claimQuest', [id], c => c.claimQuest(id)); }
  sendChat(text: string) { return this.call('sendChat', [text], c => c.sendChat(text)); }
  markSeen(id: string) { return this.call('markSeen', [id], c => c.markSeen(id)); }
  selectChapter(chapterId: string) { return this.call('selectChapter', [chapterId], c => c.selectChapter(chapterId)); }
}
