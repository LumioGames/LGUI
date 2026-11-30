// 开始游戏和战斗（大厅 Demo Task 5）：B-01–B-07。
// 入口直接调 battleController.start()——大厅 M09 startButton 绑的就是它；大厅上的文字（体力「778/30」、宝箱发光等）
// 由大厅的绑定显示，这里断言大厅绑定读的 Model。大厅（Task 4）合入后可以把 tapStart 换成点 Lobby/LobbyPanel.startButton。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { playerModel } from '../src/modules/common/PlayerModel';
import { chapterModel, chestOf } from '../src/modules/common/ChapterModel';
import { battleController } from '../src/modules/battle/BattleController';
import { battleModel } from '../src/modules/battle/BattleModel';
import { BattleView } from '../src/modules/battle/BattleView';
import { ResultView } from '../src/modules/battle/ResultView';
import { BuyView } from '../src/modules/shop/BuyView';
import { lobbyFxModel, lobbyLoopsModel } from '../src/modules/lobby/LobbyFxModel';

const L = 'Lobby/LobbyPanel';
const B = 'Battle/BattlePanel';
const R = 'Battle/ResultDialog';
let game: FakeGameService;

const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  return lgui.testing.start(app, { services: { game: () => game, chat: () => new FakeChatService() } });
};
type T = Awaited<ReturnType<typeof start>>;
/** 点「开始游戏」（大厅 M09 绑的方法）：请求和打开界面都要等几帧。 */
const tapStart = async (t: T) => {
  const done = battleController.start();
  await t.advance(50);
  await done;
};
const calls = (method: string) => game.calls.filter(c => c.method === method).length;

beforeEach(() => { resetAll(); battleModel.reset(); lobbyFxModel.reset(); });

test('B-01 开始游戏扣体力进战斗', async () => {
  const t = await start();
  await tapStart(t);
  assert.equal(playerModel.get().stamina, 778);               // 大厅体力「778/30」
  assert.equal(playerModel.get().staminaMax, 30);
  assert.equal(lgui.ui.isOpen(BattleView), true);
  assert.equal(t.visible(L), false);                           // 大厅被全屏战斗页盖住：定时器、动效暂停
  assert.deepEqual(game.calls.find(c => c.method === 'startBattle')?.args, ['ch1']);
  t.end();
});

test('B-02 体力不足：提示、打开体力购买、不发请求', async () => {
  const t = await start({ player: { stamina: 3 } });
  await tapStart(t);
  assert.equal(t.text('Common/Toast.text'), '体力不足');
  assert.equal(lgui.ui.isOpen(BuyView), true);
  assert.equal(playerModel.get().stamina, 3);
  assert.equal(lgui.ui.isOpen(BattleView), false);
  assert.equal(calls('startBattle'), 0);
  t.end();
});

test('B-03 自动出结算 / 跳过', async () => {
  // 自动：每秒涨一波，3 秒后出结算
  let t = await start();
  await tapStart(t);
  assert.equal(t.text(`${B}.waveText`), '第 1/20 波');
  await t.advance(1000);
  assert.equal(t.text(`${B}.waveText`), '第 2/20 波');
  await t.advance(2000);
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(ResultView), true);
  assert.equal(calls('finishBattle'), 1);
  t.end();

  // 跳过：马上出结算，3 秒到了也不再结算一次
  resetAll(); battleModel.reset();
  t = await start();
  await tapStart(t);
  await t.click(`${B}.skipButton`);
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(ResultView), true);
  await t.advance(3000);
  assert.equal(calls('finishBattle'), 1);
  t.end();
});

test('B-04 结算显示波数和奖励，返回大厅后金币、经验变了', async () => {
  const t = await start({ battle: { wave: 7, rewards: [{ item: 'gold', count: 500 }, { item: 'exp', count: 30 }] } });
  await tapStart(t);
  await t.click(`${B}.skipButton`);
  await t.advance(50);
  assert.equal(t.text(`${R}.waveText`), '到达第 7 波');
  assert.equal(t.visible(`${R}.recordText`), true);            // 第一次打到第 7 波，破纪录
  assert.equal(t.text(`${R}.recordText`), '新纪录！');
  assert.equal(t.items(`${R}.items`), 2);
  assert.equal(t.text(`${R}.items[0].count`), '×500');
  assert.equal(t.text(`${R}.items[1].count`), '×30');
  await t.click(`${R}.backButton`);
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(ResultView), false);
  assert.equal(lgui.ui.isOpen(BattleView), false);
  assert.equal(t.visible(L), true);
  assert.equal(playerModel.get().gold, 16320 + 500);
  assert.equal(playerModel.get().exp, 45 + 30);
  assert.equal(playerModel.get().level, 12);
  t.end();
});

test('B-05 打到第 7 波：第 3、6 波宝箱变可领，进度点 1、2 点亮', async () => {
  const t = await start({ battle: { wave: 7, rewards: [{ item: 'gold', count: 500 }, { item: 'exp', count: 30 }] } });
  await tapStart(t);
  await t.click(`${B}.skipButton`);
  await t.advance(50);
  await t.click(`${R}.backButton`);
  await t.advance(50);
  const ch = chapterModel.find('ch1');
  assert.ok(ch);
  assert.equal(ch.bestWave, 7);                                 // 进度点 C04、C05 按 bestWave ≥ 前一个宝箱的波数点亮
  assert.equal(chestOf(ch, 3), 'ready');
  assert.equal(chestOf(ch, 6), 'ready');
  assert.equal(chestOf(ch, 20), 'locked');
  assert.equal(t.page(`${L}.chest0.state`), 'ready');           // 界面：第 3、6 波宝箱可领，第 20 波没达成
  assert.equal(t.page(`${L}.chest1.state`), 'ready');
  assert.equal(t.page(`${L}.chest2.state`), 'locked');
  assert.equal(t.page(`${L}.dot0.lit`), 'on');                  // 进度点 1、2 点亮
  assert.equal(t.page(`${L}.dot1.lit`), 'on');
  t.end();
});

test('B-05b 打完一局回来：宝箱可领闪光、开始按钮呼吸按当前数据重新开始，战斗中停着', async () => {
  // h5 盖住大厅时把动效直接停掉（不是暂停），headless 不模拟这一点；这里断言循环动效 playing 绑定读的数据：
  // 盖住时为假、露出来按当前数据为真，绑定看到「假 → 真」才会重新 play。
  const t = await start({ battle: { wave: 7, rewards: [{ item: 'gold', count: 500 }] } });
  await t.advance(16);
  assert.deepEqual(lobbyLoopsModel.get(), { chests: [false, false, false], start: true });
  await tapStart(t);
  assert.equal(lobbyFxModel.get().covered, true);
  assert.equal(lobbyLoopsModel.get().start, false);              // 战斗中：大厅的循环动效都停着
  await t.click(`${B}.skipButton`);
  await t.advance(50);
  assert.deepEqual(lobbyLoopsModel.get().chests, [false, false, false]);
  await t.click(`${R}.backButton`);
  await t.advance(50);
  assert.equal(t.visible(L), true);
  assert.equal(lobbyFxModel.get().covered, false);
  assert.deepEqual(lobbyLoopsModel.get(), { chests: [true, true, false], start: true });
  t.end();
});

test('B-06 结算经验让等级 +1，经验条按新等级算', async () => {
  const t = await start({
    player: { level: 12, exp: 90 },
    battle: { wave: 7, rewards: [{ item: 'gold', count: 500 }, { item: 'exp', count: 30 }] },
  });
  await tapStart(t);
  await t.click(`${B}.skipButton`);
  await t.advance(50);
  await t.click(`${R}.backButton`);
  await t.advance(50);
  const p = playerModel.get();
  assert.equal(p.level, 13);
  assert.equal(p.exp, 20);
  assert.equal(p.expMax, 100);                                  // 经验条 20/100
  t.end();
});

test('B-07 开始请求失败：统一提示，体力不扣，不进战斗', async () => {
  const t = await start();
  game.failNext();
  await tapStart(t);
  assert.match(t.text('Common/Toast.text'), /^请求失败/);
  assert.equal(playerModel.get().stamina, 783);
  assert.equal(lgui.ui.isOpen(BattleView), false);
  t.end();
});
