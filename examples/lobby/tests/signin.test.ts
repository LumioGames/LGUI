// 签到（大厅 Demo Task 7）：tests.json 里 file 为 signin 的 S-01–S-05。
// 每个用例先测本卡自己的部分（t.open(SignInView)、Model、红点），再测跨卡的部分：
// 大厅 rightList[5]（Task 4）、Reward/RewardDialog 的内容和关闭（Task 6）。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { playerModel } from '../src/modules/common/PlayerModel';
import { signInModel } from '../src/modules/common/SignInModel';
import { SignInView } from '../src/modules/signin/SignInView';
import { RewardView } from '../src/modules/reward/RewardView';

const L = 'Lobby/LobbyPanel';
const S = 'SignIn/SignInDialog';
const DAY = 86_400_000;
let service: FakeGameService;
const start = async (o: FakeOptions = { signInDay: 4 }) => {          // 默认：前 3 天已签，今天第 4 天
  service = new FakeGameService(o);
  const chat = new FakeChatService();
  return lgui.testing.start(app, { services: { game: () => service, chat: () => chat } });   // 启动时已经读档并打开大厅
};
const signInCalls = () => service.calls.filter(c => c.method === 'signIn').length;
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('S-01 今天可签：R06 有红点、第 4 格可领、累计 3/7', async () => {
  const t = await start();
  assert.equal(lgui.redDot.get('lobby.R06'), true);
  await t.open(SignInView);
  await t.advance(16);
  assert.equal(t.text(`${S}.frame`), '签到福利');
  assert.equal(t.text(`${S}.total`), '累计签到 3/7 天');
  assert.equal(t.items(`${S}.days`), 6);
  for (const i of [0, 1, 2]) assert.equal(t.page(`${S}.days[${i}].state`), 'claimed', `第 ${i + 1} 天`);
  assert.equal(t.page(`${S}.days[3].state`), 'ready');
  assert.equal(t.page(`${S}.days[4].state`), 'waiting');
  assert.equal(t.page(`${S}.days[5].state`), 'waiting');
  assert.equal(t.page(`${S}.bigDay.state`), 'waiting');
  assert.equal(t.text(`${S}.days[3].title`), '第 4 天');
  assert.equal(t.text(`${S}.days[3].count`), '×3');                    // 第 4 天：经验书 ×3
  assert.equal(t.text(`${S}.claimButton`), '领取');
  assert.equal(t.enabled(`${S}.claimButton`), true);
  await t.key('Escape');                                             // Q03：返回键也关闭
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(SignInView), false);
  // 跨卡（Task 4）：大厅 R06 的红点，点 R06 打开签到
  assert.equal(t.visible(`${L}.rightList[5].redDot`), true);
  await t.click(`${L}.rightList[5]`);                                // R06 签到福利
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(SignInView), true);
  t.end();
});

test('S-02 领取签到：格子变已领、按钮置灰、关掉后红点消失', async () => {
  const t = await start();
  await t.open(SignInView);
  await t.advance(16);
  assert.equal(t.text(`${S}.total`), '累计签到 3/7 天');
  await t.click(`${S}.claimButton`);
  assert.equal(t.enabled(`${S}.claimButton`), false);                 // 请求中锁住
  await t.advance(50);
  assert.equal(signInCalls(), 1);
  assert.equal(lgui.ui.isOpen(RewardView), true);                      // 成功后弹获得物品
  assert.equal(signInModel.get().count, 4);
  assert.equal(lgui.redDot.get('lobby.R06'), false);
  assert.equal(t.page(`${S}.days[3].state`), 'claimed');
  assert.equal(t.text(`${S}.total`), '累计签到 4/7 天');
  assert.equal(t.text(`${S}.claimButton`), '明天再来');
  assert.equal(t.enabled(`${S}.claimButton`), false);
  // 跨卡（Task 6）：获得物品弹窗的内容，点任意处继续
  assert.equal(t.text('Reward/RewardDialog.frame.title'), '获得物品');
  await t.click('Reward/RewardDialog.mask');
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.equal(t.page(`${S}.days[3].state`), 'claimed');
  assert.equal(t.text(`${S}.claimButton`), '明天再来');
  await t.click(`${S}.frame.closeButton`);
  await t.advance(16);
  // 跨卡（Task 4）：大厅 R06 红点消失
  assert.equal(t.visible(`${L}.rightList[5].redDot`), false);
  t.end();
});

test('S-03 跨天：假时钟 +24 小时，重开签到，第 5 格可领、R06 红点又出现', async () => {
  const t = await start();
  await t.open(SignInView);
  await t.advance(16);
  await t.click(`${S}.claimButton`);
  await t.advance(50);
  assert.equal(lgui.redDot.get('lobby.R06'), false);
  lgui.ui.close(RewardView);                                           // 获得物品怎么关归 Task 6，这里直接关
  await t.advance(16);
  await t.key('Escape');
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(SignInView), false);
  // 假时钟 +24 小时：按帧走一整天太慢，用框架的时间偏移把 lgui.time.now() 往后拨一天（假服务端也用它）
  lgui.time.setServerOffset(DAY);
  await t.advance(16);
  await t.open(SignInView);
  await t.advance(16);
  assert.equal(lgui.redDot.get('lobby.R06'), true);
  assert.equal(t.page(`${S}.days[3].state`), 'claimed');
  assert.equal(t.page(`${S}.days[4].state`), 'ready');
  assert.equal(t.text(`${S}.claimButton`), '领取');
  assert.equal(t.enabled(`${S}.claimButton`), true);
  await t.key('Escape');
  await t.advance(16);
  // 跨卡（Task 4）：大厅 R06 红点又出现
  assert.equal(t.visible(`${L}.rightList[5].redDot`), true);
  t.end();
});

test('S-04 第 7 天大奖：已签 6 天，点大奖格领到大奖', async () => {
  const t = await start({ signInDay: 7 });
  await t.open(SignInView);
  await t.advance(16);
  assert.equal(t.text(`${S}.total`), '累计签到 6/7 天');
  for (let i = 0; i < 6; i++) assert.equal(t.page(`${S}.days[${i}].state`), 'claimed', `第 ${i + 1} 天`);
  assert.equal(t.page(`${S}.bigDay.state`), 'ready');
  assert.equal(t.text(`${S}.bigDay.title`), '第 7 天');
  assert.equal(t.items(`${S}.bigDay.items`), 3);                       // 召唤券、钻石、英雄碎片
  const gems = playerModel.get().gems;
  await t.click(`${S}.bigDay`);
  await t.advance(50);
  assert.equal(signInCalls(), 1);
  assert.equal(playerModel.get().gems, gems + 100);
  assert.equal(t.page(`${S}.bigDay.state`), 'claimed');
  assert.equal(t.text(`${S}.total`), '累计签到 7/7 天');
  assert.equal(t.text(`${S}.claimButton`), '明天再来');
  assert.equal(lgui.ui.isOpen(RewardView), true);
  // 跨卡（Task 6）：获得物品里是大奖的 3 样
  assert.equal(t.items('Reward/RewardDialog.items'), 3);
  t.end();
});

test('S-05 签到失败：统一提示，格子不变', async () => {
  const t = await start();
  await t.open(SignInView);
  await t.advance(16);
  service.failNext();
  await t.click(`${S}.claimButton`);
  await t.advance(50);
  assert.equal(signInCalls(), 1);
  assert.match(t.text('Common/Toast.text'), /请求失败/);               // 框架统一提示
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.equal(signInModel.get().count, 3);
  assert.equal(lgui.redDot.get('lobby.R06'), true);
  assert.equal(t.page(`${S}.days[3].state`), 'ready');
  assert.equal(t.text(`${S}.claimButton`), '领取');
  assert.equal(t.enabled(`${S}.claimButton`), true);
  t.end();
});
