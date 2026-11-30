// 数字缩写。LGUI 0.3.0 的 format 还没有（见 bug 墙），框架补上后删掉这里改用 format.compact。
import { lgui } from 'lgui';

/** 一位小数、向下取整，去掉末尾的 .0。 */
function oneDecimal(v: number): string {
  const n = Math.floor(v * 10) / 10;
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** 不满 1 万直接显示、不加千分位；满 1 万：中文「1.6万」「235万」「1.2亿」，英文「16.3K」「2.3M」「1.2B」。 */
export function compact(n: number): string {
  const abs = Math.abs(n);
  if (abs < 10_000) return String(n);
  const sign = n < 0 ? '-' : '';
  if (lgui.language().startsWith('zh')) {
    return abs >= 1e8 ? `${sign}${oneDecimal(abs / 1e8)}亿` : `${sign}${oneDecimal(abs / 1e4)}万`;
  }
  if (abs >= 1e9) return `${sign}${oneDecimal(abs / 1e9)}B`;
  if (abs >= 1e6) return `${sign}${oneDecimal(abs / 1e6)}M`;
  return `${sign}${oneDecimal(abs / 1e3)}K`;
}
