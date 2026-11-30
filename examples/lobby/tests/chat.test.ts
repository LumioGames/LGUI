// 世界频道（Task 12）：发消息、空消息和字数上限、收推送、公会页签。用例见 tests.json 的 U-01–U-04。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/FakeGameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { chatModel } from '../src/modules/common/ChatModel';
import { lobbyModel } from '../src/modules/common/LobbyModel';
import { ChatView } from '../src/modules/chat/ChatView';

const L = 'Lobby/LobbyPanel';
const C = 'Chat/ChatSheet';
let game: FakeGameService;
let chat: FakeChatService;
const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  chat = new FakeChatService();
  return lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });   // 启动时已经读档并打开大厅
};
const openChat = async (t: Awaited<ReturnType<typeof start>>) => {
  await t.open(ChatView);
  await t.advance(16);
};
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('U-01 发消息：输入「来了」点发送，列表末尾是自己的消息，大厅最新一条换成它', async () => {
  const t = await start();
  await openChat(t);
  assert.equal(t.items(`${C}.list`), 3);                       // 初始世界频道 3 条
  await t.type(`${C}.input.text`, '来了');
  assert.equal(t.enabled(`${C}.sendButton`), true);
  await t.click(`${C}.sendButton`);
  assert.equal(t.enabled(`${C}.sendButton`), false);           // 请求中锁住
  await t.advance(50);
  assert.deepEqual(game.calls.filter(c => c.method === 'sendChat').map(c => c.args), [['来了']]);
  assert.equal(t.items(`${C}.list`), 4);
  assert.equal(t.page(`${C}.list[3].side`), 'self');
  assert.equal(t.text(`${C}.list[3].text`), '来了');
  assert.equal(t.text(`${C}.list[3].nameText`), '星火小骑士(249服)');
  assert.equal(t.page(`${C}.list[0].side`), 'other');
  assert.equal(t.text(`${C}.input.text`), '');                 // 发完清空
  assert.equal(t.enabled(`${C}.sendButton`), false);
  assert.equal(lobbyModel.get().chatLatest?.text, '来了');     // 大厅聊天条读的数据
  t.end();
});

test('U-01 发消息（从大厅进）：点聊天条打开，发完大厅聊天条显示它——要等 Task 4 大厅合入', async () => {
  const t = await start();
  await t.click(`${L}.chatBar`);                              // D01
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChatView), true);
  await t.type(`${C}.input.text`, '来了');
  await t.click(`${C}.sendButton`);
  await t.advance(50);
  assert.equal(t.text(`${C}.list[3].text`), '来了');
  await t.click(`${C}.closeButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChatView), false);
  assert.equal(t.text(`${L}.chatBar.text`), '[世界]星火小骑士(249服):来了');
  t.end();
});

test('U-02 空消息不能发：不输入时发送不可用，只有空格也不可用，输入 41 个字只保留 40 个', async () => {
  const t = await start();
  await openChat(t);
  assert.equal(t.enabled(`${C}.sendButton`), false);
  await t.type(`${C}.input.text`, '   ');
  assert.equal(t.enabled(`${C}.sendButton`), false);
  await t.type(`${C}.input.text`, '');
  const long = '一二三四五六七八九十'.repeat(4) + '多';            // 41 个字
  await t.type(`${C}.input.text`, long);
  assert.equal(chatModel.get().draft, long.slice(0, 40));
  assert.equal([...t.text(`${C}.input.text`)].length, 40);       // 输入框显示回 Model 的值
  assert.equal(t.text(`${C}.input.text`), long.slice(0, 40));
  assert.equal(t.enabled(`${C}.sendButton`), true);
  t.end();
});

test('U-03 收到推送：ChatService 推一条，列表 +1——转发在大厅（Task 4），合入后才会绿', async () => {
  const t = await start();
  await openChat(t);
  assert.equal(t.items(`${C}.list`), 3);
  chat.push({ from: '青禾', server: 251, text: '今天的深渊好难' });
  await t.advance(16);
  assert.equal(t.items(`${C}.list`), 4);
  assert.equal(t.page(`${C}.list[3].side`), 'other');
  assert.equal(t.text(`${C}.list[3].text`), '今天的深渊好难');
  t.end();
});

test('U-04 公会页签：点公会显示「还没加入公会」，点回世界看到消息', async () => {
  const t = await start();
  await openChat(t);
  assert.equal(t.page(`${C}.channel`), 'world');
  assert.equal(t.visible(`${C}.guildEmpty`), false);
  await t.click(`${C}.guildTab`);
  await t.advance(16);
  assert.equal(t.page(`${C}.channel`), 'guild');
  assert.equal(t.visible(`${C}.guildEmpty`), true);
  assert.equal(t.text(`${C}.guildEmpty`), '还没加入公会');
  assert.equal(t.items(`${C}.list`), 0);
  await t.click(`${C}.worldTab`);
  await t.advance(16);
  assert.equal(t.page(`${C}.channel`), 'world');
  assert.equal(t.visible(`${C}.guildEmpty`), false);
  assert.equal(t.items(`${C}.list`), 3);
  t.end();
});
