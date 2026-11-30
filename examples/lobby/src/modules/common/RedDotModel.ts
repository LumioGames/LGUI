import { lgui } from 'lgui';

/**
 * 红点的当前值（路径 → 亮不亮），由 gameController.refreshRedDots() 和 lgui.redDot 同步写。
 * 框架缺口（LGUI 0.3.0）：ItemView 的 redDot 只能写固定路径，列表子项（大厅左右活动栏、页签）要按这一项取值，
 * 就从这里 pick；lgui.redDot 本身不是 Model，变了界面收不到通知。
 */
export const redDotModel = lgui.Model({ lit: {} as Record<string, boolean> }, set => ({
  reset() { set({ lit: {} }); },
  load(lit: Record<string, boolean>) { set({ lit }); },
}));
