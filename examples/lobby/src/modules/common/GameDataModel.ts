// 数据格式（客户端和模拟服务端共用）和配表入口。数值只在 config/ 里，这里只做类型标注和转发。
import initialState from '../../../config/initial-state.json';
import playerCfg from '../../../config/player.json';
import battleCfg from '../../../config/battle.json';
import buyCfg from '../../../config/buy.json';
import itemsCfg from '../../../config/items.json';
import chaptersCfg from '../../../config/chapters.json';
import signInCfg from '../../../config/sign-in.json';
import questsCfg from '../../../config/quests.json';
import activitiesCfg from '../../../config/activities.json';
import chatCfg from '../../../config/chat.json';

export type ItemId =
  | 'gems' | 'gold' | 'stamina' | 'exp'
  | 'goldPile' | 'gemPile' | 'expBook' | 'staminaPack' | 'heroShard' | 'runeStone' | 'summonTicket' | 'speedUp' | 'equipBox';
export type Quality = 'common' | 'rare' | 'epic' | 'legend';
export interface Reward { item: ItemId; count: number }

export interface PlayerState {
  uid: string; name: string; avatar: string; level: number; exp: number; power: number;
  gems: number; gold: number; stamina: number;
  /** 下一点体力回复的时间（毫秒）；体力不低于上限时是 0。 */
  staminaNextAt: number;
}
export interface ChapterState { id: string; bestWave: number; unlocked: boolean; claimedWaves: number[] }
export interface SignInState { count: number; lastDay: number | null }
export interface QuestState { id: string; progress: number; claimed: boolean }
export interface BuyState { staminaLeft: number; goldLeft: number; day: number }
export interface ChatMessage { from: string; server: number; text: string; self: boolean }

export interface GameState {
  player: PlayerState;
  chapterId: string;
  chapters: ChapterState[];
  signIn: SignInState;
  quests: QuestState[];
  buy: BuyState;
  seenDots: string[];
  chat: ChatMessage[];
}

export interface BattleResult {
  chapterId: string;
  wave: number;
  newRecord: boolean;
  rewards: Reward[];
}

export interface ChapterConfig {
  id: string; scene: string; boss: string; totalWaves: number; bestWave: number; unlocked: boolean; unlockAfter?: string;
  chests: { wave: number; rewards: Reward[] }[];
}
export interface QuestConfig { id: string; kind: 'main' | 'daily'; target: number; progress: number; goto: string; rewards: Reward[] }
export interface EntryConfig { id: string; icon: string; fakeDot: boolean }
export interface TabConfig { id: string; tab: string; fakeDot: boolean; upgrade: boolean }
export interface ChatLine { from: string; server: number; text: string }

export const config = {
  initial: initialState,
  player: playerCfg,
  battle: battleCfg as { staminaCost: number; durationMs: number; waveTickMs: number; minWave: number; maxWave: number; rewards: Reward[] },
  buy: buyCfg as Record<'stamina' | 'gold', { gems: number; amount: number; dailyLimit: number }>,
  items: itemsCfg as Record<ItemId, { icon: string; quality: Quality }>,
  chapters: chaptersCfg as ChapterConfig[],
  signInDays: signInCfg.days as Reward[][],
  quests: questsCfg as QuestConfig[],
  activities: activitiesCfg as { left: EntryConfig[]; right: EntryConfig[]; others: EntryConfig[]; tabs: TabConfig[]; carouselPages: number; carouselMs: number },
  chat: chatCfg as { tickMs: number; pushMs: number; maxLength: number; world: ChatLine[]; bots: ChatLine[] },
};
