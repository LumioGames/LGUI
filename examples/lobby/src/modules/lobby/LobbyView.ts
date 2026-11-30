import { View, pick, lgui } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { LobbyPanelUI } from 'lgui/ui';
import { chestOf, type Chapter } from '../common/ChapterModel';
import { chatMessage } from '../common/ChatService';
import { config, type EntryConfig, type TabConfig } from '../common/GameDataModel';
import { redDotPaths, rewardCollected, stageFocus } from '../common/GameController';
import { lobbyModel, type Tab } from '../common/LobbyModel';
import { playerModel } from '../common/PlayerModel';
import { currentMain, questModel } from '../common/QuestModel';
import { battleController } from '../battle/BattleController';
import { questController } from '../quest/QuestController';
import { ActivityEntryView } from './ActivityEntryView';
import { lobbyController, type LitDots } from './LobbyController';
import { lobbyFxModel, lobbyLoopsModel } from './LobbyFxModel';
import { lobbyStageModel } from './LobbyStageModel';
import { TabItemView } from './TabItemView';
import { TopBarView } from './TopBarView';

const a = config.activities;
/** 三个宝箱的图（关 / 开），按位置。 */
const chestArt = ['chestA', 'chestB', 'chestC'];

const entries = (list: EntryConfig[], lit: LitDots) => list.map(e => ({ ...e, dot: lit[redDotPaths.entry(e.id)] }));
const tabs = (lit: LitDots) => a.tabs.map(t => ({ ...t, dot: lit[redDotPaths.tab(t.tab)] }));
const chestTitle = (ch: Chapter, i: number) => {
  const wave = ch.chests[i].wave;
  return wave >= ch.totalWaves ? lgui.t('lobby.chestClear') : lgui.t('lobby.chestWave', { wave });
};
const chestIcon = (ch: Chapter, i: number) => `ui://Lobby/${chestArt[i]}${ch.chests[i].claimed ? 'Open' : ''}`;
/** 两个宝箱之间的进度点：前一个宝箱达成后点亮。 */
const lit = (ch: Chapter, i: number) => (ch.bestWave >= ch.chests[i].wave ? 'on' : 'off');
const questLine = (s: { quests: Parameters<typeof currentMain>[0] }) => {
  const q = currentMain(s.quests);
  return q ? lgui.t('quest.line', { title: lgui.t(`quest.${q.id}.title`), progress: q.progress, target: q.target }) : '';
};
const tabId = (tab: Tab) => {
  const t = a.tabs.find(x => x.tab === tab);
  if (!t) throw new Error(`页签 ${tab} 不在配表 activities.tabs 里`);
  return t.id;
};

/** 大厅（page，全屏）：顶栏、两侧活动栏、关卡舞台、宝箱、中部玩法、开始按钮、聊天条、页签栏。 */
export class LobbyView extends View<LobbyPanelUI> {
  static component = 'Lobby/LobbyPanel';
  static layer = 'page' as const;
  static fullScreen = true;
  static bothOrientations = true;
  /** 背景音乐（占位音，Common/bgm.mp3）。 */
  static music = 'ui://Common/bgm';

  bind: Bind<LobbyPanelUI> = {
    tab: { page: pick(lobbyModel, s => s.tab) },
    topBar: { view: TopBarView },
    leftList: { items: pick(lobbyController.dots, d => entries(a.left, d.lit)), item: ActivityEntryView, key: (e: EntryConfig) => e.id, select: (id: string) => lobbyController.openEntry(id) },
    rightList: { items: pick(lobbyController.dots, d => entries(a.right, d.lit)), item: ActivityEntryView, key: (e: EntryConfig) => e.id, select: (id: string) => lobbyController.openEntry(id) },
    sceneLoader: { icon: pick(lobbyStageModel, ch => ch.scene) },
    bossImage: { icon: pick(lobbyStageModel, ch => ch.boss) },
    'chapterRibbon.title': { text: pick(lobbyStageModel, ch => lgui.t(`chapter.${ch.id}.title`)) },
    switchStageButton: { click: () => lobbyController.openChapter() },
    chest0: { text: pick(lobbyStageModel, ch => chestTitle(ch, 0)), icon: pick(lobbyStageModel, ch => chestIcon(ch, 0)), click: () => lobbyController.tapChest(0), lockWhilePending: true },
    chest1: { text: pick(lobbyStageModel, ch => chestTitle(ch, 1)), icon: pick(lobbyStageModel, ch => chestIcon(ch, 1)), click: () => lobbyController.tapChest(1), lockWhilePending: true },
    chest2: { text: pick(lobbyStageModel, ch => chestTitle(ch, 2)), icon: pick(lobbyStageModel, ch => chestIcon(ch, 2)), click: () => lobbyController.tapChest(2), lockWhilePending: true },
    'chest0.chestReady': { playing: pick(lobbyLoopsModel, s => s.chests[0]) },
    'chest1.chestReady': { playing: pick(lobbyLoopsModel, s => s.chests[1]) },
    'chest2.chestReady': { playing: pick(lobbyLoopsModel, s => s.chests[2]) },
    'chest0.state': { page: pick(lobbyStageModel, ch => chestOf(ch, ch.chests[0].wave)) },
    'chest1.state': { page: pick(lobbyStageModel, ch => chestOf(ch, ch.chests[1].wave)) },
    'chest2.state': { page: pick(lobbyStageModel, ch => chestOf(ch, ch.chests[2].wave)) },
    'dot0.lit': { page: pick(lobbyStageModel, ch => lit(ch, 0)) },
    'dot1.lit': { page: pick(lobbyStageModel, ch => lit(ch, 1)) },
    trainingButton: { redDot: redDotPaths.entry('M03'), click: () => lobbyController.openEntry('M03') },
    arenaButton: { redDot: redDotPaths.entry('M04'), click: () => lobbyController.openEntry('M04') },
    rankButton: { redDot: redDotPaths.entry('M05'), click: () => lobbyController.openEntry('M05') },
    modeCarousel: { click: () => lobbyController.openEntry('M06') },
    'modeCarousel.page': { page: pick(lobbyModel, s => `p${s.carouselPage}` as 'p0') },
    'modeCarousel.carousel': { play: pick(lobbyModel, s => s.carouselPage) },
    questBar: { click: () => questController.tapBar(), lockWhilePending: true },
    'questBar.title': { text: pick(questModel, questLine) },
    'questBar.count': { text: pick(questModel, s => String(currentMain(s.quests)?.rewards[0]?.count ?? '')) },
    summonButton: { redDot: redDotPaths.entry('M08'), click: () => lobbyController.openEntry('M08') },
    startButton: { click: () => battleController.start(), lockWhilePending: true },
    'startButton.cost': { text: pick(playerModel, () => `x${config.battle.staminaCost}`) },
    dungeonButton: { redDot: redDotPaths.entry('M11'), click: () => lobbyController.openEntry('M11') },
    startPulse: { playing: pick(lobbyLoopsModel, s => s.start) },
    focusStart: { play: pick(lobbyFxModel, s => s.focus.M09 ?? 0) },
    focusSignIn: { play: pick(lobbyFxModel, s => s.focus.R06 ?? 0) },
    'tabPlaceholder.tabName': { text: pick(lobbyModel, s => lgui.t(`entry.${tabId(s.tab)}`)) },
    chatBar: { click: () => lobbyController.openChat() },
    'chatBar.chatTicker': { play: pick(lobbyModel, s => s.chatLatest) },
    'chatBar.text': { text: pick(lobbyModel, s => (s.chatLatest ? lgui.t('chat.line', { from: s.chatLatest.from, server: s.chatLatest.server, text: s.chatLatest.text }) : '')) },
    tabList: { items: pick(lobbyController.dots, d => tabs(d.lit)), item: TabItemView, key: (t: TabConfig) => t.tab, selected: pick(lobbyModel, s => s.tab), select: (tab: Tab) => lobbyController.setTab(tab) },
  };
  keys: Keys = { back: 'none' };

  /** 体力回复倒计时现在对准的时间（0 是没在计时）。 */
  private staminaAt = 0;

  onOpen(): void {
    this.watchStamina();
    this.every(config.chat.tickMs, () => lobbyController.rotateChat());
    this.every(config.chat.pushMs, () => lobbyController.pullChat());
    this.every(a.carouselMs, () => lobbyController.nextCarouselPage());
    this.on(chatMessage, e => lobbyController.receiveChat(e.message));
    this.on(rewardCollected, e => lobbyController.coinsCollected(e.rewards));
    this.on(stageFocus, e => lobbyController.focus(e.target));
  }

  /** 被战斗这类全屏界面盖住：循环动效停下（h5 盖住时会把动效停掉，见 lobbyLoopsModel）。 */
  onCovered(): void { lobbyController.setCovered(true); }

  /** 重新露出来：循环动效按当前数据重新开始；盖住时体力会变（开战扣体力），按新的回复时间重新计时。 */
  onRevealed(): void {
    lobbyController.setCovered(false);
    this.watchStamina();
  }

  /** 体力回复：按下一点的回复时间倒计时，到点回复后接着计下一点；满了（时间是 0）就不计。 */
  private watchStamina(): void {
    const at = playerModel.get().staminaNextAt;
    if (!at || at === this.staminaAt) return;
    this.staminaAt = at;
    this.countdown(at, () => {}, () => {
      lobbyController.regenStamina();
      this.staminaAt = 0;
      this.watchStamina();
    });
  }
}
