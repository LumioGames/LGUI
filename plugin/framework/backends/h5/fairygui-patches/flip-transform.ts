// 补丁 18：翻转图片的变换原点与变换顺序（#11）。
// 上游 UIElement.updateTransform 在 _flipX || _flipY 时把 transformOrigin 写成非法的 "%50 %50"（浏览器直接丢弃），
// 且把 scaleX(-1) 写在 rotate(...) 前面，导致翻转后的图片不再按 pivot 缩放/旋转且旋转方向反转。
// 改为保持合法的 transformOrigin = `${pivot.x * 100}% ${pivot.y * 100}%`，先在自身包围盒内原地翻转
// （translateX((1 - 2 * pivot.x) * 100%) scaleX(-1) / translateY((1 - 2 * pivot.y) * 100%) scaleY(-1)），
// 再绕 pivot 旋转和缩放，与 Unity 端一致。
import * as fgui from '../vendor/fairygui.module.js';
import {after, field} from './hook';

const PATCH = 18;

type FlipElement = fgui.UIElement & {
  _timerID: number;
  _scale: {x: number; y: number};
  _rot: number;
  _pivot: {x: number; y: number};
  _flipX?: boolean;
  _flipY?: boolean;
  updateTransform(): void;
};

export const flipFields = ['_timerID', '_scale', '_rot', '_pivot'] as const;
export const flipAssigned = [['flip', '_flipX'], ['flip', '_flipY']] as const;

const pending = new WeakMap<HTMLElement, number>();

function applyFlipTransform(el: FlipElement): void {
  const parts: string[] = [];
  if (el._scale.x !== 1) parts.push(`scaleX(${el._scale.x})`);
  if (el._scale.y !== 1) parts.push(`scaleY(${el._scale.y})`);
  if (el._rot !== 0) parts.push(`rotate(${el._rot}deg)`);
  if (el._flipX) {
    const dx = (1 - 2 * el._pivot.x) * 100;
    if (dx !== 0) parts.push(`translateX(${dx}%)`);
    parts.push('scaleX(-1)');
  }
  if (el._flipY) {
    const dy = (1 - 2 * el._pivot.y) * 100;
    if (dy !== 0) parts.push(`translateY(${dy}%)`);
    parts.push('scaleY(-1)');
  }
  el.style.transform = parts.length > 0 ? parts.join(' ') : 'none';
  el.style.transformOrigin = `${el._pivot.x * 100}% ${el._pivot.y * 100}%`;
}

export function installFlipTransform(): void {
  after<FlipElement>(PATCH, fgui.UIElement.prototype, 'UIElement', 'updateTransform', el => {
    if (!el._flipX && !el._flipY) {
      const id = pending.get(el);
      if (id !== undefined) { cancelAnimationFrame(id); pending.delete(el); }
      return;
    }
    const timer = field<number>(el, '_timerID');
    if (timer) { cancelAnimationFrame(timer); Reflect.set(el, '_timerID', 0); }
    if (pending.has(el)) return;
    pending.set(el, requestAnimationFrame(() => {
      pending.delete(el);
      if (el._flipX || el._flipY) applyFlipTransform(el);
    }));
  });

  after<FlipElement>(PATCH, fgui.UIElement.prototype, 'UIElement', 'setPivot', el => {
    if (el._flipX || el._flipY) el.updateTransform();
  });
}
