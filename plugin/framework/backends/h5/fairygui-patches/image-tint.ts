// 补丁 15：图片着色按 sRGB 色彩空间相乘（#9）。
// 上游 Image.updateFilters 生成的 SVG <filter id="color"> 没写 color-interpolation-filters="sRGB"，
// 浏览器默认按 linearRGB 做 feColorMatrix 乘法，着色普遍偏浅（如 #fdd23b 乘出来是 #fbe783），和 Unity 端不一致。
import * as fgui from '../vendor/fairygui.module.js';
import {after} from './hook';

const PATCH = 15;

export function installImageTint(): void {
  after<HTMLElement>(PATCH, fgui.Image.prototype, 'Image', 'updateFilters', image => {
    const filter = image.style.filter;
    if (!filter || filter.includes('color-interpolation-filters')) return;
    const next = filter.replace(/<filter\s+id=(\\?["'])color\1>/, '<filter id=$1color$1 color-interpolation-filters=$1sRGB$1>');
    if (next !== filter) image.style.filter = next;
  });
}
