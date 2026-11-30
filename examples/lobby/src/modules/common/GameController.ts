// 启动读档、把存档分发进各个 Model，以及按 Model 重算红点。各模块改完数据后调用 refreshRedDots()。
import { lgui, Controller } from 'lgui';
import { buyModel } from './BuyModel';
import { chapterModel } from './ChapterModel';
import { chatModel } from './ChatModel';
import { config, type ChatMessage, type Reward } from './GameDataModel';
import type { GameService } from './GameService';
import { lobbyModel } from './LobbyModel';
import { playerModel } from './PlayerModel';
import { isClaimable, questModel } from './QuestModel';
import { redDotModel } from './RedDotModel';
import { canClaimToday, signInModel } from './SignInModel';

// 广播站：跨模块的「发生了一件事」。要显示的数据放 Model，不放这里。
/** 获得物品弹窗关掉了：大厅播金币飞入、数字滚动。 */
export const rewardCollected = lgui.defineEvent<{ rewards: Reward[] }>('rewardCollected');
/** 任务「前往」：让大厅对应入口闪一下（target 是元素编号，如 M09、R06）。 */
export const stageFocus = lgui.defineEvent<{ target: string }>('stageFocus');
/** 世界频道有新消息进了 chatModel（别人推的或自己发的）：大厅聊天条播换行动效。 */
export const chatPushed = lgui.defineEvent<{ message: ChatMessage }>('chatPushed');

const game = lgui.service<GameService>('game');

/** 红点路径：lobby.<元素编号>；任务按页签分 lobby.T11.main / lobby.T11.daily；底部页签 lobby.tab.<页签>。 */
export const redDotPaths = {
  entry: (id: string) => `lobby.${id}`,
  quest: (kind: 'main' | 'daily') => `lobby.T11.${kind}`,
  tab: (tab: string) => `lobby.tab.${tab}`,
} as const;

export class GameController extends Controller {
  /** 读档。读不到就是启动失败，直接抛出去，不换成初始数据。 */
  async load(): Promise<void> {
    const s = await game.load();
    playerModel.load(s.player);
    lobbyModel.load({ chapterId: s.chapterId, seenDots: s.seenDots, chatLatest: s.chat[s.chat.length - 1] ?? null });
    chapterModel.load(s.chapters);
    signInModel.load(s.signIn);
    questModel.load(s.quests);
    buyModel.load(s.buy);
    chatModel.load(s.chat);
    this.refreshRedDots();
  }

  /** 世界频道来了一条消息（别人推的，或自己发送成功的）：进 chatModel、大厅聊天条换成它、广播 chatPushed。 */
  receiveChat(message: ChatMessage): void {
    chatModel.push(message);
    lobbyModel.setChatLatest(message);
    lgui.emit(chatPushed, { message });
  }

  /** 弹窗右上角的关闭按钮：和返回键一样关掉当前激活的界面。 */
  closeTop(): void { lgui.ui.back(); }

  /** 按当前数据点亮或熄灭全部红点（真规则 + 没点开过的假红点）。 */
  refreshRedDots(): void {
    const now = lgui.time.now();
    const seen = lobbyModel.get().seenDots;
    const lit: Record<string, boolean> = {};
    lit[redDotPaths.entry('R06')] = canClaimToday(signInModel.get(), now);
    for (const kind of ['main', 'daily'] as const) {
      lit[redDotPaths.quest(kind)] = questModel.get().quests.some(q => q.kind === kind && isClaimable(q));
    }
    const a = config.activities;
    for (const e of [...a.left, ...a.right, ...a.others]) {
      if (e.id !== 'R06') lit[redDotPaths.entry(e.id)] = e.fakeDot && !seen.includes(e.id);
    }
    for (const t of a.tabs) lit[redDotPaths.tab(t.tab)] = t.fakeDot && !seen.includes(t.id);
    for (const [path, on] of Object.entries(lit)) lgui.redDot.set(path, on);
    redDotModel.load(lit);
  }

}
export const gameController = new GameController();
