// 玩家信息（Profile/ProfileDialog）和通用活动弹窗（Activity/ActivityDialog）：用例 P-01、P-02（tests.json），
// 外加 Task 13 的验收：ActivityView 用 { id: 'L01' } 打开时标题是 L01 的名字。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { ProfileView } from '../src/modules/profile/ProfileView';
import { ActivityView } from '../src/modules/activity/ActivityView';

const P = 'Profile/ProfileDialog';
const A = 'Activity/ActivityDialog';
let game: FakeGameService;
const start = async () => {
  game = new FakeGameService();
  // 一定换成假服务：本地服务要等假时钟。启动时已经读档并打开大厅。
  return lgui.testing.start(app, { services: { game: () => game, chat: () => new FakeChatService() } });
};
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

// 用例原文是「点头像」：大厅 T06（Lobby/LobbyPanel.topBar.avatarButton）由 Task 4 做，合入前先直接打开弹窗。
test('P-01 玩家信息：名字、UID、「Lv.12  45%」、战力「16,320」（完整数字）', async () => {
  const t = await start();
  await t.open(ProfileView);
  await t.advance(16);
  assert.equal(t.text(`${P}.frame`), '玩家信息');
  assert.equal(t.text(`${P}.nameText`), '星火小骑士');
  assert.equal(t.text(`${P}.levelText`), '12');
  assert.equal(t.text(`${P}.uidText`), 'UID 10302581');
  assert.equal(t.value(`${P}.expBar`), 45);
  assert.equal(t.text(`${P}.expText`), 'Lv.12  45%');
  assert.equal(t.text(`${P}.powerText`), '16,320');
  t.end();
});

test('P-02 复制 UID：提示「已复制」', async () => {
  const t = await start();
  await t.open(ProfileView);
  await t.advance(16);
  await t.click(`${P}.copyButton`);
  await t.advance(16);
  assert.equal(t.text('Common/Toast.text'), '已复制');
  t.end();
});

test('ActivityView 用 { id: \'L01\' } 打开：标题是入口名「首充」，确定关闭', async () => {
  const t = await start();
  await t.open(ActivityView, { id: 'L01' });
  await t.advance(16);
  assert.equal(t.text(`${A}.frame`), '首充');
  assert.equal(t.text(`${A}.desc`), '活动暂未开放，敬请期待');
  assert.equal(t.text(`${A}.okButton`), '确定');
  await t.click(`${A}.okButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ActivityView), false);
  await t.open(ActivityView, { id: 'R02' });              // 再开别的入口，标题跟着换
  await t.advance(16);
  assert.equal(t.text(`${A}.frame`), '宝石冲刺');
  t.end();
});

// 右上角关闭（P03 / 弹窗通用）：Common/PopupFrame 是 Label 扩展，绑定表里写不了 frame.closeButton（LGUI-MVC-005），
// 等集成方给弹窗框定统一的关闭做法后才会绿。
test('弹窗右上角关闭按钮 frame.closeButton 关掉玩家信息和通用活动', async () => {
  const t = await start();
  await t.open(ProfileView);
  await t.advance(16);
  await t.click(`${P}.frame.closeButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ProfileView), false);
  await t.open(ActivityView, { id: 'L01' });
  await t.advance(16);
  await t.click(`${A}.frame.closeButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ActivityView), false);
  t.end();
});
