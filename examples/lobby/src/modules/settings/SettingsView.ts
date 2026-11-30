import { View, lgui, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { SettingsDialogUI } from 'lgui/ui';
import { PopupFrameView, type WithFrame } from '../common/PopupFrameView';
import { settingsController, settingsLanguages } from './SettingsController';

const sound = lgui.sound.settings;
const toPercent = (volume: number) => Math.round(volume * 100);
// 开关 Settings/SoundToggle 的控制器 state：on = 开（没静音），off = 关。
const toggleState = (muted: boolean) => (muted ? 'off' : 'on');

/** 设置弹窗（T13 打开）：音乐、音效的音量和静音（V04、V05），语言（V06），版本号（V07，ui/ 里的固定文字）。 */
export class SettingsView extends View<SettingsDialogUI> {
  static component = 'Settings/SettingsDialog';
  static layer = 'popup' as const;

  bind: WithFrame<Bind<SettingsDialogUI>> = {
    frame: { view: PopupFrameView },
    musicSlider: { value: pick(sound, s => toPercent(s.music.volume)), change: v => settingsController.setVolume('music', v) },
    sfxSlider: { value: pick(sound, s => toPercent(s.sfx.volume)), change: v => settingsController.setVolume('sfx', v) },
    musicToggle: { click: () => settingsController.toggleMuted('music') },
    'musicToggle.state': { page: pick(sound, s => toggleState(s.music.muted)) },
    sfxToggle: { click: () => settingsController.toggleMuted('sfx') },
    'sfxToggle.state': { page: pick(sound, s => toggleState(s.sfx.muted)) },
    // 换语言时界面重建、绑定重取，选中项按当前语言算。
    languageBox: {
      selected: pick(sound, () => settingsLanguages.indexOf(lgui.language() as (typeof settingsLanguages)[number])),
      select: i => settingsController.setLanguage(i),
    },
  };
  keys: Keys = { back: 'close' };
}
