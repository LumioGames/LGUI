// 补丁 16：应用混合模式（#10b）。
// 上游 GObject.setup_beforeAdd 读出了 blendMode 字节（bm）却把赋值注释掉了，screen / add / multiply 叠加不生效。
// 这里在 setup_beforeAdd 之后补读 bm 并映射到 CSS mix-blend-mode（add → plus-lighter、multiply → multiply、screen → screen）。
import * as fgui from '../vendor/fairygui.module.js';
import {after} from './hook';

const PATCH = 16;

type FairyBuffer = {pos: number; seek(beginPos: number, blockIndex: number): boolean; skip(count: number): void; readS(): string | null; readBool(): boolean; readByte(): number};

// 对应 OpenFairyGUI BLEND_MODE_CODE：0=normal, 1=none, 2=add, 3=multiply, 4=screen, 5=erase
const BLEND_MODES: Readonly<Record<number, string>> = {
  2: 'plus-lighter',
  3: 'multiply',
  4: 'screen'
};

export function installBlendMode(): void {
  after<fgui.GObject>(PATCH, fgui.GObject.prototype, 'GObject', 'setup_beforeAdd', (self, args) => {
    const buffer = args[0] as FairyBuffer;
    const beginPos = args[1] as number;
    const saved = buffer.pos;
    if (buffer.seek(beginPos, 0)) {
      buffer.skip(5);
      buffer.readS();
      buffer.readS();
      buffer.skip(8); // x, y
      if (buffer.readBool()) buffer.skip(8); // size
      if (buffer.readBool()) buffer.skip(16); // min/max size
      if (buffer.readBool()) buffer.skip(8); // scale
      if (buffer.readBool()) buffer.skip(8); // skew
      if (buffer.readBool()) buffer.skip(9); // pivot + anchor
      buffer.skip(8); // alpha + rotation
      buffer.skip(3); // visible, touchable, grayed
      const bm = buffer.readByte();
      const mode = BLEND_MODES[bm];
      if (mode) self.element.style.mixBlendMode = mode;
    }
    buffer.pos = saved;
  });
}
