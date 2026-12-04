// 补丁 14：opaque = false 容器（如舞台根、层容器、HUD 组件）在 touchable = false 时，子孙控件也必须禁点（pointer-events: none）。
// 上游 UIElement.updateTouchableFlag() 有两处遗漏：
// 1. 只检查自身的 _touchable / _opaque / _touchDisabled，不检查祖先是否 _touchable === false；当父容器 _opaque === false 时，子控件会被设成 pointer-events: auto，导致被弹窗压住的 HUD 按钮依然能被点中。
// 2. 当 _opaque === false 的容器切换 touchable 时，它自身的 style.pointerEvents 始终是 'none'（前后相等），上游不会向 _children 递归刷新。
import * as fgui from '../vendor/fairygui.module.js';
import {accessor, after, field} from './hook';

export const touchableOpaqueFields = ['parent', '_touchable', '_opaque', '_children'] as const;
export const touchableOpaqueAssigned: readonly (readonly [string, string])[] = [['setNotInteractable', '_touchDisabled']];

function hasUntouchableAncestor(el: fgui.UIElement): boolean {
  for (let p = el.parent; p; p = p.parent) {
    if (!field<boolean>(p, '_touchable') || field<boolean>(p, '_touchDisabled')) return true;
  }
  return false;
}

function disableSubtree(el: fgui.UIElement): void {
  el.style.pointerEvents = 'none';
  const input: unknown = Reflect.get(el, 'htmlInput');
  if (input && typeof input === 'object' && 'disabled' in input) (input as HTMLInputElement).disabled = true;
  for (const child of field<readonly fgui.UIElement[]>(el, '_children')) {
    disableSubtree(child);
  }
}

function refreshSubtree(el: fgui.UIElement): void {
  const update = Reflect.get(el, 'updateTouchableFlag') as () => void;
  update.call(el);
  if (!field<boolean>(el, '_touchable') || field<boolean>(el, '_touchDisabled') || hasUntouchableAncestor(el)) {
    disableSubtree(el);
    return;
  }
  // 无论中间层本身是否 opaque=false（pointerEvents 一直是 'none'）还是 opaque=true，都继续往下刷新后代，
  // 避免 opaque=true 父层恢复 touchable 时在 opaque=false 子组件处中断导致内层按钮卡在 pointer-events: none（#13）。
  for (const child of field<readonly fgui.UIElement[]>(el, '_children')) {
    refreshSubtree(child);
  }
}

export function installTouchableOpaque(): void {
  after<fgui.UIElement>(14, fgui.UIElement.prototype, 'UIElement', 'updateTouchableFlag', self => {
    if (hasUntouchableAncestor(self)) disableSubtree(self);
  });

  accessor<fgui.UIElement>(14, fgui.UIElement.prototype, 'UIElement', 'touchable', {
    set(self) {
      if (!field<boolean>(self, '_touchable') || field<boolean>(self, '_touchDisabled') || hasUntouchableAncestor(self)) {
        disableSubtree(self);
        return;
      }
      for (const child of field<readonly fgui.UIElement[]>(self, '_children')) {
        refreshSubtree(child);
      }
    }
  });
}
