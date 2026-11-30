// 宝箱和获得物品（大厅 Demo Task 6）：tests.json 里 file 为 chest 的 C-01–C-04。
// 「大厅段」的用例从大厅点宝箱、读大厅的宝箱状态和金币文字，要等 Task 4（大厅）合入才会绿；
// 「本卡段」的用例直接调 chestController.tap（大厅宝箱的 click 绑的就是它），只测本卡的 Model 和界面。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui, Controller } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { chapterModel, chestOf } from '../src/modules/common/ChapterModel';
import { playerModel } from '../src/modules/common/PlayerModel';
import { rewardCollected } from '../src/modules/common/GameController';
import type { Reward } from '../src/modules/common/GameDataModel';
import { rewardModel } from '../src/modules/reward/RewardModel';
import { chestController } from '../src/modules/reward/ChestController';
import { ChestView } from '../src/modules/reward/ChestView';
import { RewardView } from '../src/modules/reward/RewardView';

const L = 'Lobby/LobbyPanel';
const X = 'Reward/ChestDialog';
const R = 'Reward/RewardDialog';

let game: FakeGameService;
const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  return lgui.testing.start(app, { services: { game: () => game, chat: () => new FakeChatService() } });
};
/** 第 1 章打到第 7 波：第 3、6 波宝箱可领，通关宝箱（第 20 波）未达成。金币 1000，方便看大厅数字变化。 */
const reached7: FakeOptions = { player: { gold: 1000 }, chapters: [{ id: 'ch1', bestWave: 7 }] };
const chest = (wave: number) => chestOf(chapterModel.find('ch1')!, wave);

/** 收听广播站 rewardCollected（测试里借 Controller 的 on）。 */
const collected: Reward[][] = [];
class Spy extends Controller { listen() { this.on(rewardCollected, e => collected.push(e.rewards)); } }
new Spy().listen();

beforeEach(() => { resetAll(); lobbyFxModel.reset(); rewardModel.reset(); collected.length = 0; });

// ---------- 大厅段（等 Task 4 合入） ----------

test('C-01 可领宝箱直接领：点大厅宝箱 1 打开获得物品，关闭后宝箱变已领、金币增加', async () => {
  const t = await start(reached7);
  assert.equal(t.page(`${L}.chest0.state`), 'ready');
  assert.equal(t.text(`${L}.topBar.goldBar.amount`), '1000');
  await t.click(`${L}.chest0`);
  await t.advance(16); await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);                    // 可领的不经过预览
  assert.equal(t.text(`${R}.frame.title`), '获得物品');
  assert.equal(t.items(`${R}.items`), 2);                             // 金币 ×500、经验书 ×2
  await t.click(`${R}.mask`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.equal(t.page(`${L}.chest0.state`), 'claimed');
  assert.equal(t.text(`${L}.topBar.goldBar.amount`), '1500');
  t.end();
});

test('C-02 未达成宝箱预览：点大厅宝箱 3 打开预览，条件文字、奖励 3 件，按钮「确定」点了关闭', async () => {
  const t = await start(reached7);
  assert.equal(t.page(`${L}.chest2.state`), 'locked');
  await t.click(`${L}.chest2`);
  await t.advance(16);
  assert.equal(t.text(`${X}.frame.title`), '通关宝箱');
  assert.equal(t.text(`${X}.condition`), '通关第 20 波可领取（当前最高 7 波）');
  assert.equal(t.items(`${X}.items`), 3);
  assert.equal(t.text(`${X}.claimButton`), '确定');
  await t.click(`${X}.claimButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);
  assert.equal(game.calls.some(c => c.method === 'claimChest'), false);
  t.end();
});

// ---------- 本卡段 ----------

test('C-01（本卡段）可领宝箱直接领：打开获得物品，关闭后宝箱已领、金币增加、广播 rewardCollected', async () => {
  const t = await start(reached7);
  assert.equal(chest(3), 'ready');
  await chestController.tap(3);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);                    // 可领的不经过预览
  assert.equal(t.text(`${R}.frame.title`), '获得物品');
  assert.equal(t.items(`${R}.items`), 2);
  assert.equal(t.text(`${R}.items[0].count`), '×500');
  assert.equal(t.text(`${R}.items[1].count`), '×2');
  assert.equal(chest(3), 'claimed');                                  // 领取成功就记进 Model
  assert.equal(playerModel.get().gold, 1500);
  assert.equal(collected.length, 0);                                  // 关闭前不广播
  await t.click(`${R}.mask`);                                         // 点任意处继续
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.deepEqual(collected, [[{ item: 'gold', count: 500 }, { item: 'expBook', count: 2 }]]);
  assert.deepEqual(game.calls.filter(c => c.method === 'claimChest').map(c => c.args), [['ch1', 3]]);
  t.end();
});

test('C-02（本卡段）未达成宝箱预览：条件文字、奖励 3 件，点道具格提示道具名，按钮「确定」点了关闭', async () => {
  const t = await start(reached7);
  assert.equal(chest(20), 'locked');
  await chestController.tap(20);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), true);
  assert.equal(t.text(`${X}.frame.title`), '通关宝箱');               // 最后一个宝箱
  assert.equal(t.text(`${X}.condition`), '通关第 20 波可领取（当前最高 7 波）');
  assert.equal(t.items(`${X}.items`), 3);                             // 钻石、召唤券、英雄碎片
  await t.click(`${X}.items[1]`);                                     // X04 点道具格 = 提示道具名
  await t.advance(16);
  assert.equal(t.text('Common/Toast.text'), '召唤券');
  assert.equal(t.text(`${X}.claimButton`), '确定');
  await t.click(`${X}.claimButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);
  assert.equal(game.calls.some(c => c.method === 'claimChest'), false);
  assert.equal(chest(20), 'locked');
  t.end();
});

test('C-02（本卡段）已领宝箱也打开预览，按钮「确定」', async () => {
  const t = await start({ chapters: [{ id: 'ch1', bestWave: 7, claimedWaves: [3] }] });
  assert.equal(chest(3), 'claimed');
  await chestController.tap(3);
  await t.advance(16);
  assert.equal(t.text(`${X}.frame.title`), '第 3 波宝箱');
  assert.equal(t.text(`${X}.claimButton`), '确定');
  await t.click(`${X}.frame.closeButton`);                            // X03 关闭
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);
  t.end();
});

test('C-03 预览里领取：宝箱 2 可领时从预览领，先关预览再弹获得物品，关闭后宝箱已领、货币增加', async () => {
  const t = await start(reached7);
  await t.open(ChestView, { wave: 6 });
  await t.advance(16);
  assert.equal(t.text(`${X}.frame.title`), '第 6 波宝箱');
  assert.equal(t.text(`${X}.condition`), '通关第 6 波可领取（当前最高 7 波）');
  assert.equal(t.items(`${X}.items`), 2);
  assert.equal(t.text(`${X}.claimButton`), '领取');
  await t.click(`${X}.claimButton`);
  await t.advance(16); await t.advance(16);
  assert.equal(lgui.ui.isOpen(ChestView), false);
  assert.equal(t.text(`${R}.frame.title`), '获得物品');
  assert.equal(t.items(`${R}.items`), 2);                             // 钻石 ×50、金币 ×1000
  assert.equal(t.text(`${R}.items[0].count`), '×50');
  await t.click(`${R}.mask`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.equal(chest(6), 'claimed');
  assert.equal(playerModel.get().gems, 1436 + 50);
  assert.equal(playerModel.get().gold, 1000 + 1000);
  assert.equal(collected.length, 1);
  t.end();
});

test('C-04 获得物品排队：一次领两份奖励，一个关了才弹下一个', async () => {
  const t = await start(reached7);
  const both = Promise.all([chestController.tap(3), chestController.tap(6)]);
  await t.advance(16); await t.advance(16); await t.advance(16);
  await both;
  assert.equal(chest(3), 'claimed');
  assert.equal(chest(6), 'claimed');
  assert.equal(lgui.ui.list('modal').length, 1);                      // 同一时间只显示一个
  assert.equal(t.text(`${R}.items[0].count`), '×500');                // 第一份：第 3 波宝箱
  await t.click(`${R}.mask`);
  await t.advance(16); await t.advance(16);
  assert.equal(collected.length, 1);
  assert.equal(lgui.ui.isOpen(RewardView), true);                     // 第二份接着弹
  assert.equal(t.text(`${R}.items[0].count`), '×50');                 // 第 6 波宝箱
  await t.click(`${R}.mask`);
  await t.advance(16); await t.advance(16);
  assert.equal(lgui.ui.isOpen(RewardView), false);
  assert.deepEqual(collected, [
    [{ item: 'gold', count: 500 }, { item: 'expBook', count: 2 }],
    [{ item: 'gems', count: 50 }, { item: 'gold', count: 1000 }],
  ]);
  t.end();
});
