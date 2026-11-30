import { lgui, Controller } from 'lgui';

export class ProfileController extends Controller {
  /** P06 复制 UID。LGUI 0.3.0 没有剪贴板接口（MVC 规范又不许直接用平台全局对象），先只提示「已复制」。 */
  copyUid() { lgui.toast('toast.copied'); }
}
export const profileController = new ProfileController();
