// 和「服务端」打交道的接口。本 Demo 没有服务端：LocalGameService 在本地模拟，FakeGameService 给测试用。
import type { BattleResult, ChatMessage, GameState, Reward } from './GameDataModel';

export interface GameService {
  /** 读档；没有存档就给初始数据（config/initial-state.json）。 */
  load(): Promise<GameState>;
  /** 扣体力开战，返回扣完的体力。体力不够时失败（code: notEnoughStamina）。 */
  startBattle(chapterId: string): Promise<{ stamina: number }>;
  /** 结束战斗：到达波数、是否破纪录、奖励（已经发进存档）。 */
  finishBattle(chapterId: string): Promise<BattleResult>;
  /** 领宝箱（wave 是宝箱要求的波数）。没达成或已领时失败。 */
  claimChest(chapterId: string, wave: number): Promise<Reward[]>;
  /** 领今天的签到奖励。今天已签时失败（code: alreadySigned）。 */
  signIn(): Promise<Reward[]>;
  /** 用钻石买体力或金币，返回买完的钻石和体力（或金币）。钻石不够（notEnoughGems）、次数用完（noBuysLeft）时失败。 */
  buy(kind: 'stamina' | 'gold'): Promise<{ gems: number; amount: number }>;
  /** 领任务奖励。没完成或已领时失败。 */
  claimQuest(id: string): Promise<Reward[]>;
  /** 在世界频道发言（1–40 个字）。 */
  sendChat(text: string): Promise<ChatMessage>;
  /** 占位入口点开过，假红点以后不再出现。 */
  markSeen(id: string): Promise<void>;
  /** 换当前章节（只能换到已解锁的）。 */
  selectChapter(chapterId: string): Promise<void>;
}

/** 服务端拒绝时的错误；code 是固定的英文，界面用它取提示文字。 */
export class GameError extends Error {
  constructor(public code: string) { super(code); }
}

export { FakeGameService } from './FakeGameService';
export type { FakeOptions } from './FakeGameService';
