import { View, lgui, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { SignInDialogUI } from 'lgui/ui';
import { PopupFrameView, type WithFrame } from '../common/PopupFrameView';
import { ItemSlotView } from '../common/ItemSlotView';
import { canClaimToday, dayState, signInModel } from '../common/SignInModel';
import { SignCellView, type SignDay } from './SignCellView';
import { signInController } from './SignInController';
/** 签到福利（SignIn/SignInDialog，Q01–Q07）。日期按 lgui.time.now() 算，打开时重算一次。 */
export class SignInView extends View<SignInDialogUI> {
  static component = 'SignIn/SignInDialog';
  static layer = 'popup' as const;

  bind: WithFrame<Bind<SignInDialogUI>> = {
    frame: { view: PopupFrameView },
    total: { text: pick(signInModel, s => lgui.t('signIn.total', { count: s.days.filter((_, i) => dayState(s, i, lgui.time.now()) === 'claimed').length })) },
    days: {
      items: pick(signInModel, s => s.days.slice(0, 6).map((d, i): SignDay => ({ day: i + 1, rewards: d.rewards, state: dayState(s, i, lgui.time.now()) }))),
      item: SignCellView,
      key: (d: SignDay) => d.day,
      select: day => signInController.tapDay(day as number),
    },
    bigDay: { click: () => signInController.tapDay(7), lockWhilePending: true },
    'bigDay.state': { page: pick(signInModel, s => dayState(s, 6, lgui.time.now())) },
    'bigDay.title': { text: pick(signInModel, () => lgui.t('signIn.day', { day: 7 })) },
    'bigDay.items': { items: pick(signInModel, s => s.days[6].rewards), item: ItemSlotView },
    claimButton: {
      text: pick(signInModel, s => canClaimToday(s, lgui.time.now()) ? lgui.t('signIn.claim') : lgui.t('signIn.tomorrow')),
      enabled: pick(signInModel, s => canClaimToday(s, lgui.time.now())),
      click: () => signInController.claim(),
      lockWhilePending: true,
    },
  };
  keys: Keys = { back: 'close' };

  onOpen(): void { signInController.opened(); }
}
