// 通用（大厅 Demo Task 15）：tests.json 里 file 为 common 的 G-01–G-05。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { LobbyView } from '../src/modules/lobby/LobbyView';
import { ActivityView } from '../src/modules/activity/ActivityView';
import { ChapterView } from '../src/modules/chapter/ChapterView';
import { ChatView } from '../src/modules/chat/ChatView';
import { ProfileView } from '../src/modules/profile/ProfileView';
import { QuestView } from '../src/modules/quest/QuestView';
import { ChestView } from '../src/modules/reward/ChestView';
import { RewardView } from '../src/modules/reward/RewardView';
import { SettingsView } from '../src/modules/settings/SettingsView';
import { BuyView } from '../src/modules/shop/BuyView';
import { SignInView } from '../src/modules/signin/SignInView';

const L = 'Lobby/LobbyPanel';
const TOP = `${L}.topBar`;
const A = 'Activity/ActivityDialog';
const S = 'SignIn/SignInDialog';
let game: FakeGameService;
let chat: FakeChatService;

/** 启动时已经读档并打开大厅；传 again 时用同一个假服务实例重开 app（测存档）。 */
const start = async (o: FakeOptions = {}, again = false) => {
  if (!again) game = new FakeGameService(o);
  chat = new FakeChatService();
  const t = await lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });
  await t.advance(16);
  return t;
};
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

/** 打开通用活动弹窗的占位入口（elements.json 里 impl 为 stub、act 是「打开通用活动弹窗」）：编号、点哪里、入口名、有没有假红点。 */
const stubEntries: [id: string, path: string, name: string, fakeDot: boolean][] = [
  ['T05', `${TOP}.adFreeButton`, '免广告', false],
  ['T12', `${TOP}.friendButton`, '好友', true],
  ['L01', `${L}.leftList[0]`, '首充', false],
  ['L02', `${L}.leftList[1]`, '特权中心', false],
  ['L03', `${L}.leftList[2]`, '存钱罐', false],
  ['L04', `${L}.leftList[3]`, '广告特权', false],
  ['L05', `${L}.leftList[4]`, '基金', true],
  ['L06', `${L}.leftList[5]`, '特惠礼包', true],
  ['R01', `${L}.rightList[0]`, '远征战令', false],
  ['R02', `${L}.rightList[1]`, '宝石冲刺', true],
  ['R03', `${L}.rightList[2]`, '星辉秘宝', true],
  ['R04', `${L}.rightList[3]`, '限时召唤', true],
  ['R05', `${L}.rightList[4]`, '神射试炼', true],
  ['M03', `${L}.trainingButton`, '历练', true],
  ['M04', `${L}.arenaButton`, '竞技场', true],
  ['M05', `${L}.rankButton`, '排行榜', true],
  ['M06', `${L}.modeCarousel`, '无尽深渊', false],
  ['M08', `${L}.summonButton`, '召唤', true],
  ['M11', `${L}.dungeonButton`, '副本', true],
];
/** 带假红点的页签入口：按 elements.json 切到占位页，不开活动弹窗。 */
const stubTabs: [id: string, index: number, tab: string][] = [['D03', 0, 'shop'], ['D04', 1, 'hero'], ['D08', 5, 'guild']];

test('G-01 占位入口：每个打开通用活动弹窗、标题是入口名，关掉后假红点消失，重开 app 也不再出现', async () => {
  let t = await start();
  for (const [id, path, name, fakeDot] of stubEntries) {
    if (fakeDot) {
      assert.equal(lgui.redDot.get(`lobby.${id}`), true, `${id} 开始有假红点`);
      assert.equal(t.visible(`${path}.redDot`), true, `${id} 红点显示`);
    }
    await t.click(path);
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(ActivityView), true, `${id} 打开通用活动弹窗`);
    assert.equal(t.text(`${A}.frame`), name, `${id} 标题 = 入口名`);
    await t.click(`${A}.frame.closeButton`);
    await t.advance(16);
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(ActivityView), false, `${id} 关掉了`);
    if (fakeDot) {
      assert.equal(lgui.redDot.get(`lobby.${id}`), false, `${id} 点开过，假红点灭`);
      assert.equal(t.visible(`${path}.redDot`), false, `${id} 红点不显示`);
    }
  }
  // 页签占位入口（D03 等）：切到占位页，假红点灭
  for (const [id, index, tab] of stubTabs) {
    assert.equal(lgui.redDot.get(`lobby.tab.${tab}`), true, `${id} 开始有假红点`);
    await t.click(`${L}.tabList[${index}]`);
    await t.advance(16);
    await t.advance(16);
    assert.equal(t.page(`${L}.tab`), tab, `${id} 切到占位页`);
    assert.equal(t.visible(`${L}.tabPlaceholder`), true);
    assert.equal(lgui.ui.isOpen(ActivityView), false, `${id} 不开活动弹窗`);
    assert.equal(lgui.redDot.get(`lobby.tab.${tab}`), false, `${id} 假红点灭`);
    assert.equal(t.visible(`${L}.tabList[${index}].redDot`), false);
  }
  t.end();
  resetAll();

  t = await start({}, true);                                     // 同一个假服务实例重开 app
  for (const [id, path, , fakeDot] of stubEntries) {
    if (!fakeDot) continue;
    assert.equal(lgui.redDot.get(`lobby.${id}`), false, `重开后 ${id} 假红点不再出现`);
    assert.equal(t.visible(`${path}.redDot`), false, `重开后 ${id} 红点不显示`);
  }
  for (const [id, index, tab] of stubTabs) {
    assert.equal(lgui.redDot.get(`lobby.tab.${tab}`), false, `重开后 ${id} 假红点不再出现`);
    assert.equal(t.visible(`${L}.tabList[${index}].redDot`), false);
  }
  t.end();
});

test('G-02 关闭和返回键：每个弹窗点关闭能关、按 Escape 能关；大厅按 Escape 不会关', async () => {
  const t = await start();
  const check = async (id: string, view: { name: string }, open: () => Promise<unknown>, closePath: string) => {
    await open();
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(view as typeof LobbyView), true, `${id} ${view.name} 打开`);
    await t.click(closePath);
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(view as typeof LobbyView), false, `${id} 点关闭后关掉`);
    await open();
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(view as typeof LobbyView), true, `${id} 再打开`);
    await t.key('Escape');
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(view as typeof LobbyView), false, `${id} 按 Escape 关掉`);
  };
  await check('Q03', SignInView, () => t.open(SignInView), `${S}.frame.closeButton`);
  await check('X03', ChestView, () => t.open(ChestView, { wave: 6 }), 'Reward/ChestDialog.frame.closeButton');
  await check('K03', ChapterView, () => t.open(ChapterView), 'Chapter/ChapterDialog.frame.closeButton');
  await check('Y03', BuyView, () => t.open(BuyView, { kind: 'stamina' }), 'Shop/BuyDialog.frame.closeButton');
  await check('W03', QuestView, () => t.open(QuestView), 'Quest/QuestDialog.frame.closeButton');
  await check('V03', SettingsView, () => t.open(SettingsView), 'Settings/SettingsDialog.frame.closeButton');
  await check('U03', ChatView, () => t.open(ChatView), 'Chat/ChatSheet.closeButton');
  await check('P03', ProfileView, () => t.open(ProfileView), 'Profile/ProfileDialog.frame.closeButton');
  await check('O05', ActivityView, () => t.open(ActivityView, { id: 'L01' }), `${A}.okButton`);
  // 大厅（page 栈最底下的主界面，keys.back 是 none）按 Escape 不会关
  await t.key('Escape');
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(LobbyView), true);
  assert.equal(t.snapshot().active, 'LobbyView');
  t.end();
});

test('G-03 声音：大厅放背景音乐，点按钮放 click，领奖放 reward', async () => {
  const t = await start({ signInDay: 4 });
  assert.equal(t.music(), 'ui://Common/bgm');                  // LobbyView 的 static music
  await t.open(SignInView);
  await t.advance(16);
  const before = t.sounds().length;
  await t.click(`${S}.claimButton`);                             // 点按钮
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(RewardView), true);                // 领奖：弹获得物品
  assert.deepEqual(t.sounds().slice(before).map(s => s.url), ['ui://Common/click', 'ui://Common/reward']);
  assert.equal(t.music(), 'ui://Common/bgm');                    // 弹窗不换背景音乐
  t.end();
});

/** 获得物品标题图（X09，装载器）现在的地址。headless 没有读装载器地址的 t.xxx，从 View 的 ui 读（只读）。 */
const titleImageUrl = () => (lgui.ui.get(RewardView) as unknown as { ui: { titleImage: { url: string } } }).ui.titleImage.url;

test('G-04 换语言重建：签到和获得物品开着时切 en，界面还在、文字是英文、标题图换成 @en', async () => {
  const t = await start({ signInDay: 4 });
  await t.open(SignInView);
  await t.advance(16);
  await t.click(`${S}.claimButton`);
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(RewardView), true);
  assert.equal(titleImageUrl(), 'ui://Reward/titleReward');
  await t.setLanguage('en');
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(SignInView), true, '签到界面还在');
  assert.equal(lgui.ui.isOpen(RewardView), true, '获得物品还在');
  assert.equal(titleImageUrl(), 'ui://Reward/titleReward@en');
  assert.equal(t.text('Reward/RewardDialog.hint'), 'Tap anywhere to continue');
  await t.click('Reward/RewardDialog.mask');
  await t.advance(16);
  assert.equal(t.text(`${S}.frame`), 'Daily Check-in');
  assert.equal(t.text(`${S}.total`), 'Checked in 4/7 days');
  assert.equal(t.text(`${S}.claimButton`), 'Come back tomorrow');
  t.end();
});

test('G-05 刘海：安全区上 47 下 34，顶栏、聊天条在安全区内（lgui.ui.find 量位置）', async () => {
  const t = await start();
  await t.setScreen(390, 844);
  await t.setSafeArea({ top: 47, right: 0, bottom: 34, left: 0 });
  const panel = lgui.ui.find(L);
  const safe = lgui.ui.find(`${L}.safe`);
  assert.ok(panel && safe, '找得到大厅和安全区 safe');
  assert.ok(safe.y > 0, `safe 已经让出刘海（${JSON.stringify(safe)}）`);
  assert.ok(safe.y + safe.height < panel.height, `safe 已经让出底部指示条（${JSON.stringify(safe)}）`);
  // headless 不算关联排布（读到受 relation 影响的控件报 LGUI-RT-260），真浏览器（lgui test --browser）下继续量具体位置。
  let topBar;
  try {
    topBar = lgui.ui.find(`${L}.topBar`);
  } catch (error) {
    if ((error as { code?: string }).code === 'LGUI-RT-260') {
      t.end();
      return;
    }
    throw error;
  }
  const inside = (path: string, rect = lgui.ui.find(path)) => {
    assert.ok(rect, `找得到 ${path}`);
    assert.ok(rect.y >= safe.y && rect.y + rect.height <= safe.y + safe.height, `${path} ${JSON.stringify(rect)} 在安全区 ${JSON.stringify(safe)} 内`);
  };
  inside(`${L}.topBar`, topBar);
  inside(`${TOP}.gemBar`);                                       // T02
  inside(`${L}.chatBar`);                                        // D01
  t.end();
});
