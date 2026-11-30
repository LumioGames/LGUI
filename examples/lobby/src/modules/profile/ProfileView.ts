import { lgui, View, pick, format } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ProfileDialogUI } from 'lgui/ui';
import { PopupFrameView, type WithFrame } from '../common/PopupFrameView';
import { playerModel } from '../common/PlayerModel';
import { profileController } from './ProfileController';

const expPercent = (s: { exp: number; expMax: number }) => Math.floor((s.exp / s.expMax) * 100);

/** 玩家信息（P01–P08）：头像、等级、名字、UID 复制、经验、战力完整数字。 */
export class ProfileView extends View<ProfileDialogUI> {
  static component = 'Profile/ProfileDialog';
  static layer = 'popup' as const;

  bind: WithFrame<Bind<ProfileDialogUI>> = {
    frame: { view: PopupFrameView },
    avatar:     { icon: pick(playerModel, s => s.avatar) },
    levelText:  { text: pick(playerModel, s => String(s.level)) },
    nameText:   { text: pick(playerModel, s => s.name) },
    uidText:    { text: pick(playerModel, s => lgui.t('profile.uid', { uid: s.uid })) },
    copyButton: { click: () => profileController.copyUid() },
    expBar:     { progress: pick(playerModel, expPercent) },
    expText:    { text: pick(playerModel, s => lgui.t('profile.level', { level: s.level, percent: expPercent(s) })) },
    powerText:  { text: pick(playerModel, s => s.power, format.number) },
  };
  keys: Keys = { back: 'close' };
}
