// 设置（大厅 Demo Task 11）：tests.json 里 file 为 settings 的 V-01–V-03。
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { lgui } from 'lgui';
import app from '../src/main';
import { FakeGameService } from '../src/modules/common/GameService';
import { FakeChatService } from '../src/modules/common/ChatService';
import { resetAll } from '../src/modules/common/ResetController';
import { lobbyFxModel } from '../src/modules/lobby/LobbyFxModel';
import { SettingsView } from '../src/modules/settings/SettingsView';

const S = 'Settings/SettingsDialog';
const start = async () => {
  const game = new FakeGameService();
  const chat = new FakeChatService();
  const t = await lgui.testing.start(app, { services: { game: () => game, chat: () => chat } });
  await t.open(SettingsView);
  await t.advance(16);
  return t;
};
beforeEach(() => { resetAll(); lobbyFxModel.reset(); });

test('V-01 音量：音乐拖到 30、音效拖到 0，lgui.sound 设置变化，重开设置仍是 30 / 0', async () => {
  const t = await start();
  assert.equal(t.value(`${S}.musicSlider`), 100);
  assert.equal(t.value(`${S}.sfxSlider`), 100);
  await t.setValue(`${S}.musicSlider`, 30);
  await t.setValue(`${S}.sfxSlider`, 0);
  await t.advance(16);
  assert.equal(lgui.sound.settings.get().music.volume, 0.3);
  assert.equal(lgui.sound.settings.get().sfx.volume, 0);
  await t.key('Escape');                                    // 关掉再开
  await t.advance(16);
  assert.equal(lgui.ui.isOpen(SettingsView), false);
  await t.open(SettingsView);
  await t.advance(16);
  assert.equal(t.value(`${S}.musicSlider`), 30);
  assert.equal(t.value(`${S}.sfxSlider`), 0);
  t.end();
});

test('V-02 静音：点音乐开关静音，再点恢复', async () => {
  const t = await start();
  assert.equal(t.page(`${S}.musicToggle.state`), 'on');
  await t.click(`${S}.musicToggle`);
  await t.advance(16);
  assert.equal(lgui.sound.settings.get().music.muted, true);
  assert.equal(lgui.sound.settings.get().sfx.muted, false);
  assert.equal(t.page(`${S}.musicToggle.state`), 'off');
  await t.click(`${S}.musicToggle`);
  await t.advance(16);
  assert.equal(lgui.sound.settings.get().music.muted, false);
  assert.equal(t.page(`${S}.musicToggle.state`), 'on');
  t.end();
});

// 原用例还要断言大厅开始按钮变「START」：大厅按钮由 Task 4 做、英文键由集成方补，合入后再加。
test('V-03 换语言：下拉框选 English，整个界面变英文', async () => {
  const t = await start();
  assert.equal(t.value(`${S}.languageBox`), 0);
  assert.equal(t.text(`${S}.languageBox`), '简体中文');
  assert.equal(t.text(`${S}.frame`), '设置');
  await t.choose(`${S}.languageBox`, 1);
  await t.advance(16);
  assert.equal(lgui.language(), 'en');
  assert.equal(t.value(`${S}.languageBox`), 1);
  assert.equal(t.text(`${S}.languageBox`), 'English');
  assert.equal(t.text(`${S}.frame`), 'Settings');
  t.end();
});
