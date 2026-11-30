// 大厅测试：L-01–L-07。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { playerModel } from '../src/modules/common/PlayerModel';

const L = 'Lobby/LobbyPanel';
const TOP = `${L}.topBar`;
const MIN = 60_000;
let game: FakeGameService;
let chat: FakeChatService;

/** 启动时已经读档并打开大厅。 */
const start = async (o: FakeOptions = {}, language?: string) => {
  game = new FakeGameService(o);
  chat = new FakeChatService();
  const t = await lgui.testing.start(app, { services: { game: () => game, chat: () => chat }, language });
  await t.advance(16);
  return t;
};
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('L-01 打开大厅显示初始数据', async () => {
  const t = await start();
  assert.equal(t.text(`${TOP}.gemBar.amount`), '1436');
  assert.equal(t.text(`${TOP}.goldBar.amount`), '1.6万');
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '783/30');
  assert.equal(t.text(`${TOP}.nameText`), '星火小骑士');
  assert.equal(t.text(`${TOP}.levelText`), '12');
  assert.equal(t.value(`${TOP}.expBar`), 45);
  assert.equal(t.text(`${TOP}.expBar.expText`), '45%');
  assert.equal(t.text(`${TOP}.powerText`), '1.6万');
  assert.equal(t.text(`${TOP}.uidText`), '10302581');
  assert.equal(t.text(`${L}.chapterRibbon.title`), '1.萤光林地');
  t.end();
});

test('L-02 数字缩写', async () => {
  for (const [n, zh] of [[9999, '9999'], [10000, '1万'], [16320, '1.6万'], [2350000, '235万']] as const) {
    const t = await start({ player: { gold: n, power: n } });
    assert.equal(t.text(`${TOP}.goldBar.amount`), zh, `金币 ${n}`);
    assert.equal(t.text(`${TOP}.powerText`), zh, `战力 ${n}`);
    t.end();
    resetAll();
  }
  for (const [n, en] of [[9999, '9999'], [16320, '16.3K'], [2350000, '2.3M']] as const) {
    const t = await start({ player: { gold: n, power: n } }, 'en');
    assert.equal(t.text(`${TOP}.goldBar.amount`), en, `gold ${n}`);
    assert.equal(t.text(`${TOP}.powerText`), en, `power ${n}`);
    t.end();
    resetAll();
  }
  // 运行中切语言，数字跟着换
  const t = await start({ player: { gold: 16320 } });
  assert.equal(t.text(`${TOP}.goldBar.amount`), '1.6万');
  await t.setLanguage('en');
  assert.equal(t.text(`${TOP}.goldBar.amount`), '16.3K');
  t.end();
});

test('L-03 初始红点', async () => {
  const t = await start();
  assert.equal(t.visible(`${TOP}.questButton.redDot`), true, '任务（真规则：有可领任务）');
  assert.equal(t.visible(`${L}.rightList[5].redDot`), true, '签到（真规则：今天没签）');
  assert.equal(t.visible(`${L}.leftList[4].redDot`), true, '基金（假红点）');
  assert.equal(t.visible(`${L}.leftList[5].redDot`), true, '特惠礼包（假红点）');
  assert.equal(t.visible(`${L}.rightList[1].redDot`), true, '宝石冲刺（假红点）');
  assert.equal(t.visible(`${L}.rightList[0].redDot`), false, '远征战令没有红点');
  assert.equal(t.visible(`${L}.leftList[0].redDot`), false, '首充没有红点');
  t.end();
});

test('L-04 页签切换', async () => {
  const t = await start();
  assert.equal(t.page(`${L}.tab`), 'battle');
  assert.equal(t.visible(`${L}.startButton`), true);
  assert.equal(t.visible(`${L}.tabPlaceholder`), false);

  await t.click(`${L}.tabList[0]`);                        // D03 商店
  await t.advance(16);
  assert.equal(t.page(`${L}.tab`), 'shop');
  assert.equal(t.visible(`${L}.startButton`), false, '中间内容隐藏');
  assert.equal(t.visible(`${L}.chest0`), false, '中间内容隐藏');
  assert.equal(t.visible(`${L}.tabPlaceholder`), true, '占位内容显示');
  assert.equal(t.visible(`${TOP}.goldBar`), true, '顶栏一直在');

  await t.click(`${L}.tabList[2]`);                        // D05 战斗
  await t.advance(16);
  assert.equal(t.page(`${L}.tab`), 'battle');
  assert.equal(t.visible(`${L}.startButton`), true);
  assert.equal(t.visible(`${L}.tabPlaceholder`), false);
  assert.equal(t.visible(`${TOP}.goldBar`), true);
  t.end();
});

test('L-05 世界频道轮换', async () => {
  const t = await start();
  assert.equal(t.text(`${L}.chatBar.text`), '[世界]阿柚(248服):组队求带首通');
  await t.advance(4000);
  assert.equal(t.text(`${L}.chatBar.text`), '[世界]小满(248服):今天的签到奖励不错', '换成下一条最新消息');
  chat.push({ from: '青禾', server: 251, text: '今天的深渊好难' });   // 别人推来一条：马上显示最新的
  await t.advance(16);
  assert.equal(t.text(`${L}.chatBar.text`), '[世界]青禾(251服):今天的深渊好难');
  t.end();
});

test('L-06 体力回复', async () => {
  let t = await start({ player: { stamina: 25 } });          // 不满：读档时开始计时，5 分钟后回 1 点
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '25/30');
  await t.advance(5 * MIN);
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '26/30');
  await t.advance(25 * MIN);
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '30/30');
  await t.advance(10 * MIN);
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '30/30', '到上限不再涨');
  t.end();
  resetAll();

  t = await start();                                          // 783/30：超过上限不回复
  await t.advance(30 * MIN);
  assert.equal(t.text(`${TOP}.staminaBar.amount`), '783/30');
  t.end();
});

test('L-07 存档', async () => {
  let t = await start();
  const r = await game.buy('gold');                           // 真实流程：花钻石兑换金币，存进（假）服务端
  assert.equal(r.amount, 26320);
  t.end();
  resetAll();

  t = await lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });   // 同一个服务实例重新启动
  await t.advance(16);
  assert.equal(playerModel.get().gold, 26320);
  assert.equal(t.text(`${TOP}.goldBar.amount`), '2.6万');
  assert.equal(t.text(`${TOP}.gemBar.amount`), '1336');
  t.end();
});
