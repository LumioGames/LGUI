// 任务（大厅 Demo Task 10）：W-01–W-05。
// 从大厅点 T11 / M01、断言大厅任务条文字要等大厅（Task 4）合入；这里先直接打开 QuestView、调 questController.tapBar()。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui, Controller } from 'lgui';
import app from '../src/main';
import { FakeGameService, type FakeOptions } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { stageFocus } from '../src/modules/common/GameController';
import { playerModel } from '../src/modules/common/PlayerModel';
import { currentMain, questModel } from '../src/modules/common/QuestModel';
import { QuestView } from '../src/modules/quest/QuestView';
import { questController } from '../src/modules/quest/QuestController';
import { RewardView } from '../src/modules/reward/RewardView';

const Q = 'Quest/QuestDialog';
let game: FakeGameService;
const start = async (o: FakeOptions = {}) => {
  game = new FakeGameService(o);
  const chat = new FakeChatService();
  return lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });
};
/** 记下广播站的 stageFocus。 */
class StageFocusSpy extends Controller {
  targets: string[] = [];
  constructor() { super(); this.on(stageFocus, e => this.targets.push(e.target)); }
}
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('W-01 任务列表：打开是主线页，可领的排在最前', async () => {
  const t = await start({ quests: [{ id: 'kill50', progress: 50 }] });   // 主线：城墙加固 0/1、击败 50 个敌人 50/50
  await t.open(QuestView);
  await t.advance(16);
  assert.equal(t.page(`${Q}.tab`), 'main');
  assert.equal(t.items(`${Q}.list`), 2);
  assert.equal(t.text(`${Q}.list[0].title`), '击败 50 个敌人');
  assert.equal(t.page(`${Q}.list[0].actionButton.action`), 'claim');
  assert.equal(t.text(`${Q}.list[0].actionButton`), '领取');
  assert.equal(t.text(`${Q}.list[0].progressText`), '50/50');
  assert.equal(t.value(`${Q}.list[0].bar`), 100);
  assert.equal(t.text(`${Q}.list[0].rewardCount`), '×1000');
  assert.equal(t.text(`${Q}.list[1].title`), '城墙加固I');
  assert.equal(t.page(`${Q}.list[1].actionButton.action`), 'go');
  assert.equal(t.text(`${Q}.list[1].actionButton`), '前往');
  assert.equal(t.text(`${Q}.list[1].progressText`), '0/1');
  assert.equal(t.visible(`${Q}.mainTab.redDot`), true);
  assert.equal(t.visible(`${Q}.dailyTab.redDot`), true);                  // 每日「签到 1 次」默认已完成
  t.end();
});

test('W-02 领取任务：获得物品、任务变已完成、红点更新、主线换成下一个', async () => {
  const t = await start({ quests: [{ id: 'wall1', progress: 1 }] });     // 城墙加固 1/1 可领，奖励钻石 10
  await t.open(QuestView);
  await t.advance(16);
  assert.equal(currentMain(questModel.get().quests)?.id, 'wall1');
  assert.equal(t.page(`${Q}.list[0].actionButton.action`), 'claim');
  await t.click(`${Q}.list[0].actionButton`);
  await t.advance(16);
  await t.advance(16);
  assert.deepEqual(game.calls.filter(c => c.method === 'claimQuest').map(c => c.args), [['wall1']]);
  assert.equal(lgui.ui.isOpen(RewardView), true);
  assert.equal(playerModel.get().gems, 1446);
  lgui.ui.close(RewardView);
  await t.advance(16);
  assert.equal(t.text(`${Q}.list[0].title`), '击败 50 个敌人');               // 已完成的排到最后
  assert.equal(t.page(`${Q}.list[1].actionButton.action`), 'done');
  assert.equal(t.text(`${Q}.list[1].actionButton`), '已完成');
  assert.equal(t.enabled(`${Q}.list[1].actionButton`), false);
  assert.equal(t.visible(`${Q}.mainTab.redDot`), false);
  assert.equal(lgui.redDot.get('lobby.T11.main'), false);
  assert.equal(currentMain(questModel.get().quests)?.id, 'kill50');          // 大厅任务条换成下一个（M01 的文字由 Task 4 断言）
  t.end();
});

test('W-03 前往：关掉弹窗，让对应入口闪一下', async () => {
  const t = await start();
  const spy = new StageFocusSpy();
  await t.open(QuestView);
  await t.advance(16);
  assert.equal(t.text(`${Q}.list[0].title`), '城墙加固I');
  assert.equal(t.page(`${Q}.list[0].actionButton.action`), 'go');
  await t.click(`${Q}.list[0].actionButton`);
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(QuestView), false);
  assert.deepEqual(spy.targets, ['M09']);
  assert.equal(game.calls.some(c => c.method === 'claimQuest'), false);
  t.end();
});

test('W-04 每日页签：切到 daily，列表换成每日任务', async () => {
  const t = await start();
  await t.open(QuestView);
  await t.advance(16);
  await t.click(`${Q}.dailyTab`);
  await t.advance(16);
  assert.equal(t.page(`${Q}.tab`), 'daily');
  assert.equal(questModel.get().tab, 'daily');
  assert.equal(t.items(`${Q}.list`), 2);
  assert.equal(t.text(`${Q}.list[0].title`), '签到 1 次');
  assert.equal(t.page(`${Q}.list[0].actionButton.action`), 'claim');
  assert.equal(t.text(`${Q}.list[1].title`), '开始 3 局游戏');
  assert.equal(t.text(`${Q}.list[1].progressText`), '1/3');
  await t.click(`${Q}.mainTab`);
  await t.advance(16);
  assert.equal(t.page(`${Q}.tab`), 'main');
  assert.equal(t.text(`${Q}.list[0].title`), '城墙加固I');
  t.end();
});

test('W-05 任务条：主线完成时直接领奖，未完成时打开任务', async () => {
  // 主线完成：直接领奖，不打开任务弹窗
  let t = await start({ quests: [{ id: 'wall1', progress: 1 }] });
  await questController.tapBar();
  await t.advance(16);
  assert.deepEqual(game.calls.filter(c => c.method === 'claimQuest').map(c => c.args), [['wall1']]);
  assert.equal(lgui.ui.isOpen(RewardView), true);
  assert.equal(lgui.ui.isOpen(QuestView), false);
  assert.equal(playerModel.get().gems, 1446);
  assert.equal(currentMain(questModel.get().quests)?.id, 'kill50');
  t.end();

  // 主线未完成：打开任务弹窗
  resetAll();
  t = await start();
  await questController.tapBar();
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(QuestView), true);
  assert.equal(t.page(`${Q}.tab`), 'main');
  assert.equal(game.calls.some(c => c.method === 'claimQuest'), false);
  t.end();
});
