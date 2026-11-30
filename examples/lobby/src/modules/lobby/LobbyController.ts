// 大厅的操作：切页签、打开各个入口、占位入口记「点开过」、定时器（体力回复、聊天条轮换、聊天推送、轮播翻页）、广播站。
import { lgui, Controller } from 'lgui';
import { chapterModel } from '../common/ChapterModel';
import { chatModel } from '../common/ChatModel';
import type { ChatService } from '../common/ChatService';
import { config, type ChatMessage, type Reward } from '../common/GameDataModel';
import { gameController, redDotPaths } from '../common/GameController';
import type { GameService } from '../common/GameService';
import { lobbyModel, type Tab } from '../common/LobbyModel';
import { playerModel } from '../common/PlayerModel';
import { questModel } from '../common/QuestModel';
import { redDotModel } from '../common/RedDotModel';
import { signInModel } from '../common/SignInModel';
import { chestController } from '../reward/ChestController';
import { ActivityView } from '../activity/ActivityView';
import { ChapterView } from '../chapter/ChapterView';
import { ChatView } from '../chat/ChatView';
import { ProfileView } from '../profile/ProfileView';
import { QuestView } from '../quest/QuestView';
import { SettingsView } from '../settings/SettingsView';
import { BuyView } from '../shop/BuyView';
import { SignInView } from '../signin/SignInView';
import { lobbyFxModel } from './LobbyFxModel';

const game = lgui.service<GameService>('game');
const chat = lgui.service<ChatService>('chat');

/** 红点路径 → 亮不亮。 */
export type LitDots = Record<string, boolean>;

export class LobbyController extends Controller {
  seenRequest = lgui.request((id: string) => game.markSeen(id));
  /** 列表子项的红点（只读数据源，给 pick 用）。 */
  /** 列表子项（左右活动栏、底部页签）的红点，见 common/RedDotModel。 */
  readonly dots = redDotModel;

  /** 切页签（D03–D08；T02 钻石栏切到商店）。带假红点的页签点开过就记下。 */
  setTab(tab: Tab): Promise<void> {
    lobbyModel.setTab(tab);
    const t = config.activities.tabs.find(x => x.tab === tab);
    return t?.fakeDot ? this.markSeen(t.id) : Promise.resolve();
  }

  /** 活动入口和占位入口：R06 打开签到，其余打开通用活动弹窗（标题 = 入口名），并记下点开过。 */
  async openEntry(id: string): Promise<void> {
    if (id === 'R06') { await lgui.ui.open(SignInView); return; }
    await lgui.ui.open(ActivityView, { id });
    await this.markSeen(id);
  }

  /** T13 菜单：打开设置，假红点点开过就灭。 */
  async openSettings(): Promise<void> {
    await lgui.ui.open(SettingsView);
    await this.markSeen('T13');
  }

  async openQuest(): Promise<void> { await lgui.ui.open(QuestView); }
  async openProfile(): Promise<void> { await lgui.ui.open(ProfileView); }
  async openBuy(kind: 'stamina' | 'gold'): Promise<void> { await lgui.ui.open(BuyView, { kind }); }
  async openChapter(): Promise<void> { await lgui.ui.open(ChapterView); }
  async openChat(): Promise<void> { await lgui.ui.open(ChatView); }

  /** 点第 i 个宝箱（C01–C03）：交给宝箱模块，按当前章节的宝箱波数。 */
  tapChest(i: number): Promise<void> {
    const id = lobbyModel.get().chapterId;
    const chest = chapterModel.find(id)?.chests[i];
    if (!chest) throw new Error(`章节 ${id} 没有第 ${i} 个宝箱`);
    return chestController.tap(chest.wave);
  }

  /** 占位入口点开过：服务端记下，成功后假红点熄灭。已经记过的不再发请求。 */
  async markSeen(id: string): Promise<void> {
    if (lobbyModel.get().seenDots.includes(id)) return;
    const r = await this.seenRequest.run(id);
    if (!r.ok) return;
    lobbyModel.markSeen(id);
    gameController.refreshRedDots();
  }

  /** 体力到点回复（超过上限不回复）。 */
  regenStamina(): void { playerModel.regen(lgui.time.now()); }

  /** 聊天条轮换：换成比现在显示的这条早一条的消息，到最早一条后回到最新一条。 */
  rotateChat(): void {
    const { world } = chatModel.get();
    if (!world.length) return;
    const shown = lobbyModel.get().chatLatest;
    const i = shown ? world.lastIndexOf(shown) : -1;
    lobbyModel.setChatLatest(world[(i <= 0 ? world.length : i) - 1]);
  }

  /** 到点让聊天服务推送（本地模拟服务推一条机器人消息）。 */
  pullChat(): void { chat.tick(); }

  /** 收到别人推来的一条消息：进 chatModel、聊天条马上显示它。 */
  receiveChat(message: ChatMessage): void { gameController.receiveChat(message); }

  nextCarouselPage(): void { lobbyModel.nextCarouselPage(); }

  /** 获得物品关掉了：金币 / 钻石飞到顶栏，货币栏跳一下。 */
  coinsCollected(rewards: Reward[]): void { lobbyFxModel.coinsCollected(rewards); }

  /** 任务「前往」：对应入口闪一下。 */
  focus(target: string): void { lobbyFxModel.focus(target); }

  /** 大厅被全屏界面盖住 / 重新露出来：循环动效跟着停、按当前数据重新开始。 */
  setCovered(covered: boolean): void { lobbyFxModel.setCovered(covered); }
}
export const lobbyController = new LobbyController();
