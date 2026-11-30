// 切换关卡 chapter（大厅 Demo Task 8）：tests.json 的 K-01–K-03。
// 「从大厅点 S04 打开」「大厅标题、宝箱跟着换」两条要等大厅（Task 4）合入才会绿；弹窗和 Model 部分用 t.open(ChapterView) 单独测。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { chapterModel } from '../src/modules/common/ChapterModel';
import { lobbyModel } from '../src/modules/common/LobbyModel';
import { ChapterView } from '../src/modules/chapter/ChapterView';

const L = 'Lobby/LobbyPanel';
const K = 'Chapter/ChapterDialog';
let game: FakeGameService;
const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  const chat = new FakeChatService();
  const t = await lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });
  await t.advance(16);
  return t;
};
const selectCalls = () => game.calls.filter(c => c.method === 'selectChapter');
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('K-01 章节列表（弹窗）：3 项，第 1 章当前、第 2 章已解锁、第 3 章锁定', async () => {
  const t = await start({ chapters: [{ id: 'ch1', bestWave: 12 }] });
  await t.open(ChapterView);
  await t.advance(16);
  assert.equal(t.text(`${K}.frame`), '切换关卡');      // headless 不把标签的 title 写进 title 子控件，读标签本身
  assert.equal(t.items(`${K}.list`), 3);
  assert.equal(t.page(`${K}.list[0].state`), 'current');
  assert.equal(t.page(`${K}.list[1].state`), 'unlocked');
  assert.equal(t.page(`${K}.list[2].state`), 'locked');
  assert.equal(t.text(`${K}.list[0].title`), '1.萤光林地');
  assert.equal(t.text(`${K}.list[1].title`), '2.赤岩峡谷');
  assert.equal(t.text(`${K}.list[2].title`), '3.寒霜要塞');
  assert.equal(t.text(`${K}.list[0].best`), '最高 12/20 波');
  assert.equal(t.visible(`${K}.list[0].currentTag`), true);
  assert.equal(t.text(`${K}.list[0].currentTag`), '当前');
  assert.equal(t.visible(`${K}.list[1].currentTag`), false);
  assert.equal(t.visible(`${K}.list[0].lockIcon`), false);
  assert.equal(t.visible(`${K}.list[2].lockIcon`), true);
  assert.equal(t.visible(`${K}.list[2].lockText`), true);
  assert.equal(t.text(`${K}.list[2].lockText`), '通关第 2 章解锁');
  assert.equal(t.visible(`${K}.list[2].best`), false);
  await t.click(`${K}.frame.closeButton`);            // K03 关闭
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChapterView), false);
  t.end();
});

test('K-01 章节列表：从大厅点切换关卡打开（等 Task 4 大厅合入）', async () => {
  const t = await start();
  await t.click(`${L}.switchStageButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChapterView), true);
  assert.equal(t.items(`${K}.list`), 3);
  assert.equal(t.page(`${K}.list[0].state`), 'current');
  t.end();
});

test('K-02 切章节（弹窗）：点当前章节直接关；点第 2 章换章节并关闭', async () => {
  const t = await start();
  await t.open(ChapterView);
  await t.advance(16);
  await t.click(`${K}.list[0]`);                       // 当前章节：直接关，不发请求
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChapterView), false);
  assert.equal(selectCalls().length, 0);

  await t.open(ChapterView);
  await t.advance(16);
  await t.click(`${K}.list[1]`);
  await t.advance(50);
  assert.deepEqual(selectCalls().map(c => c.args), [['ch2']]);
  assert.equal(lgui.ui.isOpen(ChapterView), false);
  assert.equal(lobbyModel.get().chapterId, 'ch2');
  assert.equal(chapterModel.find(lobbyModel.get().chapterId)?.scene, 'ui://Lobby/sceneCanyon');

  await t.open(ChapterView);                           // 再打开：第 2 章是当前
  await t.advance(16);
  assert.equal(t.page(`${K}.list[0].state`), 'unlocked');
  assert.equal(t.page(`${K}.list[1].state`), 'current');
  t.end();
});

test('K-02 切章节：失败时不切换、弹窗不关', async () => {
  const t = await start();
  await t.open(ChapterView);
  await t.advance(16);
  game.failNext('network');
  await t.click(`${K}.list[1]`);
  await t.advance(50);
  assert.equal(lobbyModel.get().chapterId, 'ch1');
  assert.equal(lgui.ui.isOpen(ChapterView), true);
  t.end();
});

test('K-02 切章节：大厅标题、宝箱跟着换（等 Task 4 大厅合入）', async () => {
  const t = await start({ chapters: [{ id: 'ch2', bestWave: 6 }] });
  assert.equal(t.text(`${L}.chapterRibbon.title`), '1.萤光林地');
  assert.equal(t.page(`${L}.chest0.state`), 'locked');
  await t.click(`${L}.switchStageButton`);
  await t.advance(16);
  await t.click(`${K}.list[1]`);
  await t.advance(50);
  assert.equal(lgui.ui.isOpen(ChapterView), false);
  assert.equal(t.text(`${L}.chapterRibbon.title`), '2.赤岩峡谷');
  assert.equal(t.page(`${L}.chest0.state`), 'ready');           // 第 2 章最高第 6 波：第 3、6 波宝箱可领
  assert.equal(t.page(`${L}.chest1.state`), 'ready');
  assert.equal(t.page(`${L}.chest2.state`), 'locked');
  t.end();
});

test('K-03 锁定章节：提示「通关第 2 章解锁」，不切换', async () => {
  const t = await start();
  await t.open(ChapterView);
  await t.advance(16);
  await t.click(`${K}.list[2]`);
  await t.advance(16);
  assert.equal(t.text('Common/Toast.text'), '通关第 2 章解锁');
  assert.equal(lgui.ui.isOpen(ChapterView), true);
  assert.equal(lobbyModel.get().chapterId, 'ch1');
  assert.equal(selectCalls().length, 0);
  t.end();
});
