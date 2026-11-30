// 大厅 Demo 的骨架冒烟测试（Task 1）：启动读档、每个界面都能打开和关闭。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService } from '../src/modules/common/GameService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { playerModel } from '../src/modules/common/PlayerModel';
import { LobbyView } from '../src/modules/lobby/LobbyView';
import { BattleView } from '../src/modules/battle/BattleView';
import { ResultView } from '../src/modules/battle/ResultView';
import { RewardView } from '../src/modules/reward/RewardView';
import { ChestView } from '../src/modules/reward/ChestView';
import { SignInView } from '../src/modules/signin/SignInView';
import { ChapterView } from '../src/modules/chapter/ChapterView';
import { BuyView } from '../src/modules/shop/BuyView';
import { QuestView } from '../src/modules/quest/QuestView';
import { SettingsView } from '../src/modules/settings/SettingsView';
import { ChatView } from '../src/modules/chat/ChatView';
import { ProfileView } from '../src/modules/profile/ProfileView';
import { ActivityView } from '../src/modules/activity/ActivityView';

beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('启动：读档后打开大厅，数据是初始状态', async () => {
  const t = await lgui.testing.start(app, { services: { game: () => new FakeGameService() } });
  assert.equal(lgui.ui.isOpen(LobbyView), true);
  assert.equal(playerModel.get().gems, 1436);
  assert.equal(playerModel.get().stamina, 783);
  assert.equal(lgui.redDot.get('lobby.R06'), true);
  t.end();
});

test('每个骨架界面都能打开和关闭', async () => {
  const t = await lgui.testing.start(app, { services: { game: () => new FakeGameService() } });
  const views = [BattleView, ResultView, RewardView, ChestView, SignInView, ChapterView, BuyView, QuestView, SettingsView, ChatView, ProfileView, ActivityView];
  for (const V of views) {
    await t.open(V as never, (V === ActivityView ? { id: 'L01' } : undefined) as never);
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(V), true, V.name);
    lgui.ui.close(V);
    await t.advance(16);
    assert.equal(lgui.ui.isOpen(V), false, V.name);
  }
  t.end();
});
