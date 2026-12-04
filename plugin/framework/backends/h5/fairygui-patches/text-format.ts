// 补丁 4 和 7：文字格式（TextField.applyFormat 之后补；GTextField.setup_beforeAdd 之后补读描边/阴影透明度）。
// 4 阴影：上游读进了 shadowColor、shadowOffset，但从来不用。偏移不为 0 时设置 text-shadow。
// 7 描边在字外：上游用 -webkit-text-stroke 画描边，描边骑在字形边缘、一半压进笔画，粗描边把笔画吃空。
//   加 paint-order: stroke fill（先画描边再画字），描边宽度用 2 × outline：露在字外的正好是 outline，和 Unity 端
//   （把字形往四周各偏移 outline 再画一遍）一致。
// 透明度（#10a）：上游 GTextField.setup_beforeAdd 用 buffer.readColor() 丢掉了描边色和阴影色的 alpha 字节，
//   这里用 buffer.readFullColor() 补回并按 rgba(...) 输出（若代码后续改成了别的 RGB，则自动按不透明处理）。
import * as fgui from '../vendor/fairygui.module.js';
import {after, field} from './hook';

export type TextFormat = {
  size: number; font: string | null; lineSpacing: number; letterSpacing: number; bold?: boolean; italic?: boolean;
  align?: string; verticalAlign?: string; outline: number; outlineColor: number; shadowOffset: {x: number; y: number}; shadowColor: number;
};

/** TextField 元素（fgui-text）上补丁用到的字段。 */
export type TextElement = HTMLElement & {_span: HTMLSpanElement; _textFormat: TextFormat; applyFormat(): void};

export const textFields = ['_span', '_textFormat'] as const;

type ColorAlpha = {outlineColor?: number; outlineAlpha?: number; shadowColor?: number; shadowAlpha?: number};
type TextBuffer = {pos: number; seek(beginPos: number, blockIndex: number): boolean; skip(count: number): void; readS(): string | null; readBool(): boolean; readFullColor(): {a: number}};
const colorAlphas = new WeakMap<TextFormat, ColorAlpha>();

function formatColor(rgb: number, savedRgb: number | undefined, alpha: number | undefined): string {
  if (alpha !== undefined && alpha < 1 && rgb === savedRgb) {
    return `rgba(${(rgb >> 16) & 0xff}, ${(rgb >> 8) & 0xff}, ${rgb & 0xff}, ${Number(alpha.toFixed(4))})`;
  }
  return fgui.convertToHtmlColor(rgb);
}

export function installTextShadow(): void {
  after<fgui.GTextField>(4, fgui.GTextField.prototype, 'GTextField', 'setup_beforeAdd', (self, args) => {
    if (!(self.element instanceof fgui.TextField)) return;
    const buffer = args[0] as TextBuffer;
    const beginPos = args[1] as number;
    const saved = buffer.pos;
    if (buffer.seek(beginPos, 5)) {
      buffer.readS();
      // size(2) + color(4) + align(1) + vAlign(1) + lineSpacing(2) + letterSpacing(2) + ubb(1) + autoSize(1) + underline(1) + italic(1) + bold(1) + singleLine(1)
      buffer.skip(18);
      const format = field<TextFormat>(self.element, '_textFormat');
      const entry: ColorAlpha = {};
      let hasAlpha = false;
      if (buffer.readBool()) {
        const c = buffer.readFullColor();
        buffer.skip(4);
        if (c.a < 1) { entry.outlineColor = format.outlineColor; entry.outlineAlpha = c.a; hasAlpha = true; }
      }
      if (buffer.readBool()) {
        const c = buffer.readFullColor();
        buffer.skip(8);
        if (c.a < 1) { entry.shadowColor = format.shadowColor; entry.shadowAlpha = c.a; hasAlpha = true; }
      }
      if (hasAlpha) {
        colorAlphas.set(format, entry);
        (self.element as unknown as TextElement).applyFormat();
      }
    }
    buffer.pos = saved;
  });

  after<TextElement>(4, fgui.TextField.prototype, 'TextField', 'applyFormat', text => {
    const span = field<HTMLSpanElement>(text, '_span');
    const format = field<TextFormat>(text, '_textFormat');
    if (format.shadowOffset.x !== 0 || format.shadowOffset.y !== 0) {
      const ca = colorAlphas.get(format);
      span.style.textShadow = `${format.shadowOffset.x}px ${format.shadowOffset.y}px 0 ${formatColor(format.shadowColor, ca?.shadowColor, ca?.shadowAlpha)}`;
    } else if (span.style.textShadow) span.style.textShadow = '';
  });
}

export function installTextStroke(): void {
  after<TextElement>(7, fgui.TextField.prototype, 'TextField', 'applyFormat', text => {
    const span = field<HTMLSpanElement>(text, '_span');
    const format = field<TextFormat>(text, '_textFormat');
    if (format.outline > 0) {
      const ca = colorAlphas.get(format);
      span.style.webkitTextStroke = `${format.outline * 2}px ${formatColor(format.outlineColor, ca?.outlineColor, ca?.outlineAlpha)}`;
      span.style.paintOrder = 'stroke fill';
    } else if (span.style.paintOrder) span.style.paintOrder = '';
  });
}
