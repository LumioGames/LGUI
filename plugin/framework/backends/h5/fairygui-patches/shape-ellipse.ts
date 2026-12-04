// 补丁 17：椭圆图形用 border-radius: 50%（#10c）。
// 上游 Shape.drawEllipse 按第一次画时的 _contentRect 写死 `${width}px / ${height}px`，后续拉大或被关联改尺寸时变成方圆。
import * as fgui from '../vendor/fairygui.module.js';
import {after} from './hook';

const PATCH = 17;

export function installShapeEllipse(): void {
  const sample = new fgui.GGraph();
  const shapeProto = Object.getPrototypeOf(sample.element) as object;
  sample.dispose();
  after<HTMLElement>(PATCH, shapeProto, 'Shape', 'drawEllipse', shape => {
    shape.style.borderRadius = '50%';
  });
}
