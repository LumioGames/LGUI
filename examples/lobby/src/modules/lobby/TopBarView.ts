import { PartView, pick, lgui } from 'lgui';
import type { Bind, ButtonBinding } from 'lgui';
import type { TopBarUI } from 'lgui/ui';
import { compact } from '../common/FormatModel';
import { redDotPaths } from '../common/GameController';
import { playerModel } from '../common/PlayerModel';
import { lobbyController } from './LobbyController';
import { lobbyFxModel } from './LobbyFxModel';
import { GemBarView } from './GemBarView';
import { GoldBarView } from './GoldBarView';
import { StaminaBarView } from './StaminaBarView';

const percent = (s: { exp: number; expMax: number }) => Math.floor((s.exp * 100) / s.expMax);

/** 大厅顶栏（T01–T13）。 */
export class TopBarView extends PartView<TopBarUI> {
  static component = 'Lobby/TopBar';

  bind: Bind<TopBarUI> = {
    uidText: { text: pick(playerModel, s => s.uid) },
    // Common/CurrencyBar 是按钮组件，数字在 amount 里（不是 title），只能交给部件 View 绑；
    // LGUI 0.3.0 的类型不允许按钮写 view（运行时支持），这里断言一下，见回报的框架缺口。
    gemBar: { view: GemBarView, click: () => lobbyController.setTab('shop') } as ButtonBinding,
    goldBar: { view: GoldBarView, click: () => lobbyController.openBuy('gold') } as ButtonBinding,
    staminaBar: { view: StaminaBarView, click: () => lobbyController.openBuy('stamina') } as ButtonBinding,
    adFreeButton: { click: () => lobbyController.openEntry('T05') },
    avatarButton: { icon: pick(playerModel, s => s.avatar), click: () => lobbyController.openProfile() },
    levelText: { text: pick(playerModel, s => String(s.level)) },
    nameText: { text: pick(playerModel, s => s.name) },
    expBar: { progress: pick(playerModel, percent) },
    'expBar.expText': { text: pick(playerModel, s => lgui.t('lobby.percent', { percent: percent(s) })) },
    powerText: { text: pick(playerModel, s => compact(s.power)) },
    questButton: { redDot: redDotPaths.entry('T11'), click: () => lobbyController.openQuest() },
    friendButton: { redDot: redDotPaths.entry('T12'), click: () => lobbyController.openEntry('T12') },
    menuButton: { redDot: redDotPaths.entry('T13'), click: () => lobbyController.openSettings() },
    coinFly: { play: pick(lobbyFxModel, s => s.gold) },
    gemFly: { play: pick(lobbyFxModel, s => s.gems) },
  };
}
