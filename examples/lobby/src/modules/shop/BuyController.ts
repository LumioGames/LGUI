// 体力 / 金币购买：打开时记下种类、按时间走体力倒计时、用钻石购买。
import { lgui, Controller } from 'lgui';
import { buyModel } from '../common/BuyModel';
import { config } from '../common/GameDataModel';
import type { GameService } from '../common/GameService';
import { playerModel } from '../common/PlayerModel';
import { BuyView } from './BuyView';
import { buysLeft, nextSeconds, shopModel, type BuyKind } from './ShopModel';

const game = lgui.service<GameService>('game');

export class BuyController extends Controller {
  buyRequest = lgui.request((kind: BuyKind) => game.buy(kind));

  /** 弹窗打开：记下买哪种，马上算一次倒计时。 */
  open(kind: BuyKind): void {
    shopModel.open(kind);
    this.tick();
  }

  /** 每帧：到点回复体力，跨天重置今日购买次数，更新「下一点体力」的剩余秒数（秒数变了才改）。 */
  tick(): void {
    const now = lgui.time.now();
    playerModel.regen(now);
    buyModel.catchUp(now);
    const seconds = nextSeconds(playerModel.get().staminaNextAt, now);
    if (seconds !== shopModel.get().nextSeconds) shopModel.setNextSeconds(seconds);
  }

  /** 购买：先按现在的时间结算次数（跨天重置）；次数用完、钻石不够先提示，不发请求；成功后按服务端给的数改钻石和体力 / 金币，次数减一。 */
  async buy(): Promise<void> {
    const kind = shopModel.get().kind;
    buyModel.catchUp(lgui.time.now());
    if (buysLeft(kind, buyModel.get()) <= 0) { lgui.toast('toast.noBuysLeft'); return; }
    if (playerModel.get().gems < config.buy[kind].gems) { lgui.toast('toast.noGems'); return; }
    const r = await this.buyRequest.run(kind);
    if (!r.ok) return;
    playerModel.setGems(r.value.gems);
    if (kind === 'stamina') playerModel.setStamina(r.value.amount, lgui.time.now());
    else playerModel.setGold(r.value.amount);
    buyModel.spent(kind);
    this.tick();
  }

  close(): void { lgui.ui.close(BuyView); }
}
export const buyController = new BuyController();
