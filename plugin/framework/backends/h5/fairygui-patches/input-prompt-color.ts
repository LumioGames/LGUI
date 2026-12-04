// 补丁 19：输入框提示字颜色（#20）。
// FairyGUI 规范（以及 Unity 端 GTextInput）支持在 prompt 里写 UBB [color=#rrggbb]（或 #aarrggbb）指定提示字颜色，
// 但上游 InputTextField.setPromptText 用 defaultParser.parse(value, true) 剥掉 UBB 标签后丢掉了颜色，网页上只能显示浏览器默认灰。
// 这里在 setPromptText 之后提取 [color=...]，通过 CSS 变量 --lgui-prompt-color 设到 ::placeholder 上，与 Unity 端一致。
import * as fgui from '../vendor/fairygui.module.js';
import {after, field} from './hook';

const PATCH = 19;
const COLOR_TAG = /\[color=(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{8})\]/i;

export const inputPromptFields = ['_input'] as const;

let styleInjected = false;
function ensureStyle(): void {
  if (styleInjected || typeof document === 'undefined') return;
  styleInjected = true;
  if (document.getElementById('lgui-prompt-color')) return;
  const style = document.createElement('style');
  style.id = 'lgui-prompt-color';
  style.textContent = 'input[data-lgui-prompt-color]::placeholder, textarea[data-lgui-prompt-color]::placeholder { color: var(--lgui-prompt-color); opacity: 1; }';
  document.head.appendChild(style);
}

function toCssColor(hex: string): string {
  const digits = hex.slice(1);
  if (digits.length === 8) {
    const a = parseInt(digits.slice(0, 2), 16) / 255;
    const r = parseInt(digits.slice(2, 4), 16);
    const g = parseInt(digits.slice(4, 6), 16);
    const b = parseInt(digits.slice(6, 8), 16);
    return `rgba(${r}, ${g}, ${b}, ${Number(a.toFixed(4))})`;
  }
  return hex;
}

export function installInputPromptColor(): void {
  const sample = new fgui.GTextInput();
  const inputProto = Object.getPrototypeOf(sample.element) as object;
  sample.dispose();
  after<HTMLElement>(PATCH, inputProto, 'InputTextField', 'setPromptText', (self, args) => {
    const input = field<HTMLInputElement | HTMLTextAreaElement>(self, '_input');
    const raw = String(args[0] ?? '');
    const m = COLOR_TAG.exec(raw);
    if (m) {
      ensureStyle();
      input.dataset.lguiPromptColor = '1';
      input.style.setProperty('--lgui-prompt-color', toCssColor(m[1]));
    } else if (input.dataset.lguiPromptColor) {
      delete input.dataset.lguiPromptColor;
      input.style.removeProperty('--lgui-prompt-color');
    }
  });
}
