// 模拟服务端的规则：LocalGameService（本地存档 + 延迟）和 FakeGameService（测试）共用。
import { config, type BattleResult, type ChatMessage, type GameState, type Reward } from './GameDataModel';
import { GameError } from './GameService';
import { applyRewards, buysForDay, canSignIn, chestState, dayIndex, regenStamina, setStamina, signInSlot } from './RulesModel';

/** 按配表生成新存档。 */
export function initialGameState(now: number): GameState {
  const init = config.initial;
  const today = dayIndex(now);
  return {
    player: { ...init.player, staminaNextAt: 0 },
    chapterId: init.chapterId,
    chapters: config.chapters.map(c => ({ id: c.id, bestWave: c.bestWave, unlocked: c.unlocked, claimedWaves: [] })),
    signIn: { count: init.signIn.count, lastDay: init.signIn.claimedYesterday ? today - 1 : null },
    quests: config.quests.map(q => ({ id: q.id, progress: q.progress, claimed: false })),
    buy: { staminaLeft: init.buy.staminaLeft, goldLeft: init.buy.goldLeft, day: today },
    seenDots: [...init.seenDots],
    chat: config.chat.world.map(m => ({ ...m, self: false })),
  };
}

export class GameCore {
  constructor(public state: GameState, private now: () => number) {}

  /** 跟着时间走的东西：体力回复、每日次数重置。 */
  private catchUp(): void {
    const now = this.now();
    this.state.player = regenStamina(this.state.player, now);
    this.state.buy = buysForDay(this.state.buy, now);
  }
  private give(rewards: Reward[]): Reward[] {
    this.state.player = applyRewards(this.state.player, rewards, this.now());
    return rewards;
  }
  private chapter(id: string) {
    const c = this.state.chapters.find(x => x.id === id);
    if (!c) throw new GameError('noSuchChapter');
    return c;
  }

  load(): GameState { this.catchUp(); return JSON.parse(JSON.stringify(this.state)) as GameState; }

  startBattle(chapterId: string): { stamina: number } {
    this.catchUp();
    this.chapter(chapterId);
    const p = this.state.player;
    if (p.stamina < config.battle.staminaCost) throw new GameError('notEnoughStamina');
    this.state.player = setStamina(p, p.stamina - config.battle.staminaCost, this.now());
    return { stamina: this.state.player.stamina };
  }

  finishBattle(chapterId: string, wave: number, rewards: Reward[]): BattleResult {
    const c = this.chapter(chapterId);
    const newRecord = wave > c.bestWave;
    if (newRecord) c.bestWave = wave;
    this.give(rewards);
    return { chapterId, wave, newRecord, rewards };
  }

  claimChest(chapterId: string, wave: number): Reward[] {
    const c = this.chapter(chapterId);
    const chest = config.chapters.find(x => x.id === chapterId)?.chests.find(x => x.wave === wave);
    if (!chest) throw new GameError('noSuchChest');
    if (chestState(c.bestWave, wave, c.claimedWaves) !== 'ready') throw new GameError('chestNotReady');
    c.claimedWaves.push(wave);
    return this.give(chest.rewards);
  }

  signIn(): Reward[] {
    const now = this.now();
    const s = this.state.signIn;
    if (!canSignIn(s, now)) throw new GameError('alreadySigned');
    const slot = signInSlot(s, now);
    this.state.signIn = { count: slot + 1, lastDay: dayIndex(now) };
    return this.give(config.signInDays[slot]);
  }

  buy(kind: 'stamina' | 'gold'): { gems: number; amount: number } {
    this.catchUp();
    const price = config.buy[kind];
    const leftKey = kind === 'stamina' ? 'staminaLeft' : 'goldLeft';
    if (this.state.buy[leftKey] <= 0) throw new GameError('noBuysLeft');
    const p = this.state.player;
    if (p.gems < price.gems) throw new GameError('notEnoughGems');
    this.state.buy[leftKey] -= 1;
    const paid = { ...p, gems: p.gems - price.gems };
    this.state.player = kind === 'stamina' ? setStamina(paid, paid.stamina + price.amount, this.now()) : { ...paid, gold: paid.gold + price.amount };
    return { gems: this.state.player.gems, amount: kind === 'stamina' ? this.state.player.stamina : this.state.player.gold };
  }

  claimQuest(id: string): Reward[] {
    const q = this.state.quests.find(x => x.id === id);
    const def = config.quests.find(x => x.id === id);
    if (!q || !def) throw new GameError('noSuchQuest');
    if (q.claimed || q.progress < def.target) throw new GameError('questNotDone');
    q.claimed = true;
    return this.give(def.rewards);
  }

  sendChat(text: string): ChatMessage {
    const t = text.trim();
    if (!t || [...t].length > config.chat.maxLength) throw new GameError('badChatText');
    const msg: ChatMessage = { from: this.state.player.name, server: config.chat.world[0].server, text: t, self: true };
    this.state.chat.push(msg);
    return msg;
  }

  markSeen(id: string): void { if (!this.state.seenDots.includes(id)) this.state.seenDots.push(id); }

  selectChapter(chapterId: string): void {
    if (!this.chapter(chapterId).unlocked) throw new GameError('chapterLocked');
    this.state.chapterId = chapterId;
  }
}
