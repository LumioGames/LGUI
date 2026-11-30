import { lgui, Controller } from 'lgui';

/** 下拉框 languageBox 的选项顺序（ui/ 里写的「简体中文」「English」），和 .lgui/project.json 的 languages 一致。 */
export const settingsLanguages = ['zh-CN', 'en'] as const;

/** 设置（V04–V06）：不建 Model，直接改 lgui.sound 的设置和当前语言，框架自动存档。 */
export class SettingsController extends Controller {
  /** 滑动条 0–100 → 声道音量 0–1。 */
  setVolume(channel: 'music' | 'sfx', value: number) { lgui.sound.setVolume(channel, value / 100); }

  /** 开关：选中 = 开 = 没静音，点一下取反。 */
  toggleMuted(channel: 'music' | 'sfx') { lgui.sound.setMuted(channel, !lgui.sound.settings.get()[channel].muted); }

  /** 下拉框选了第 index 项。 */
  async setLanguage(index: number) {
    const language = settingsLanguages[index];
    if (language !== lgui.language()) await lgui.setLanguage(language);
  }
}
export const settingsController = new SettingsController();
