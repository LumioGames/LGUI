// 体力 / 金币购买（大厅 Demo Task 9）：tests.json 的 Y-01–Y-05。
// Y-01 / Y-04 原文是「从大厅点体力栏 / 金币栏打开」：大厅（Task 4）合入前先用 t.open(BuyView, { kind }) 打开，
// Task 4 合入后把打开那一步换成 t.click(`${L}.topBar.staminaBar`) / t.click(`${L}.topBar.goldBar`)。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeChatService } from '../src/modules/common/ChatService';
import { FakeGameService, type FakeOptions } from '../src/modules/common/FakeGameService';
import { playerModel } from '../src/modules/common/PlayerModel';
import { buyModel } from '../src/modules/common/BuyModel';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { BuyView } from '../src/modules/shop/BuyView';

const B = 'Shop/BuyDialog';
let game: FakeGameService;
const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  return lgui.testing.start(app, { services: { game: () => game, chat: () => new FakeChatService() } });
};
const buyCalls = () => game.calls.filter(c => c.method === 'buy').length;
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('Y-01 买体力：显示当前体力、倒计时、3/5；买后钻石 -50、体力 +60、次数 2/5', async () => {
  const t = await start({ player: { stamina: 20 } });
  await t.open(BuyView, { kind: 'stamina' });
  await t.advance(16);
  assert.equal(t.text(`${B}.frame.title`), '补充体力');
  assert.equal(t.text(`${B}.current`), '20/30');
  assert.equal(t.visible(`${B}.countdown`), true);
  assert.equal(t.text(`${B}.countdown`), '下一点体力 05:00');
  await t.advance(1000);
  assert.equal(t.text(`${B}.countdown`), '下一点体力 04:59');
  assert.equal(t.text(`${B}.offerAmount`), '×60');
  assert.equal(t.text(`${B}.priceText`), '50');
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 3/5 次');
  assert.equal(t.enabled(`${B}.buyButton`), true);

  await t.click(`${B}.buyButton`);
  await t.advance(50);
  assert.equal(buyCalls(), 1);
  assert.equal(playerModel.get().gems, 1436 - 50);
  assert.equal(playerModel.get().stamina, 20 + 60);
  assert.equal(buyModel.get().staminaLeft, 2);
  assert.equal(t.text(`${B}.current`), '80/30');
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 2/5 次');
  assert.equal(t.text(`${B}.countdown`), '体力已满');
  t.end();
});

test('Y-02 钻石不足：提示「钻石不足」，不发请求，数字不变', async () => {
  const t = await start({ player: { gems: 10, stamina: 20 } });
  await t.open(BuyView, { kind: 'stamina' });
  await t.advance(16);
  await t.click(`${B}.buyButton`);
  await t.advance(16);
  assert.equal(t.text('Common/Toast.text'), '钻石不足');
  assert.equal(buyCalls(), 0);
  assert.equal(playerModel.get().gems, 10);
  assert.equal(playerModel.get().stamina, 20);
  assert.equal(t.text(`${B}.current`), '20/30');
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 3/5 次');
  t.end();
});

test('Y-03 次数用完：购买按钮不可用', async () => {
  const t = await start({ buy: { staminaLeft: 0 } });
  await t.open(BuyView, { kind: 'stamina' });
  await t.advance(16);
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 0/5 次');
  assert.equal(t.enabled(`${B}.buyButton`), false);
  t.end();
});

test('Y-04 买金币：同一个弹窗；钻石 -100、金币 +10000；没有倒计时那行', async () => {
  const t = await start();
  await t.open(BuyView, { kind: 'gold' });
  await t.advance(16);
  assert.equal(t.text(`${B}.frame.title`), '兑换金币');
  assert.equal(t.text(`${B}.current`), '16,320');
  assert.equal(t.visible(`${B}.countdown`), false);
  assert.equal(t.text(`${B}.offerAmount`), '×10000');
  assert.equal(t.text(`${B}.priceText`), '100');
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 5/5 次');

  await t.click(`${B}.buyButton`);
  await t.advance(50);
  assert.equal(buyCalls(), 1);
  assert.equal(playerModel.get().gems, 1436 - 100);
  assert.equal(playerModel.get().gold, 16320 + 10000);
  assert.equal(buyModel.get().goldLeft, 4);
  assert.equal(t.text(`${B}.current`), '26,320');
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 4/5 次');
  t.end();
});

test('Y-05 体力满：倒计时那行是「体力已满」', async () => {
  const t = await start({ player: { stamina: 30 } });
  await t.open(BuyView, { kind: 'stamina' });
  await t.advance(16);
  assert.equal(t.text(`${B}.current`), '30/30');
  assert.equal(t.visible(`${B}.countdown`), true);
  assert.equal(t.text(`${B}.countdown`), '体力已满');
  t.end();
});

test('Y-06 跨天：次数用完后假时钟 +24 小时，今日次数回到 5/5，能买、服务端也认', async () => {
  const t = await start({ buy: { staminaLeft: 0 } });
  await t.open(BuyView, { kind: 'stamina' });
  await t.advance(16);
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 0/5 次');
  assert.equal(t.enabled(`${B}.buyButton`), false);
  // 按帧走一整天太慢：用框架的时间偏移把 lgui.time.now() 往后拨一天（假服务端也用它）
  lgui.time.setServerOffset(86_400_000);
  await t.advance(16);
  assert.equal(buyModel.get().staminaLeft, 5);
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 5/5 次');
  assert.equal(t.enabled(`${B}.buyButton`), true);
  await t.click(`${B}.buyButton`);
  await t.advance(50);
  assert.equal(buyCalls(), 1);
  assert.equal(playerModel.get().gems, 1436 - 50);
  assert.equal(t.text(`${B}.leftText`), '今日还可购买 4/5 次');
  t.end();
});
