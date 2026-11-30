import { lgui } from 'lgui';
import { config, type EntryConfig } from '../common/GameDataModel';

/** 入口在配表 activities（left / right / others）里的那一项。找不到是调用方传错了编号，直接报错。 */
export function findEntry(id: string): EntryConfig {
  const { left, right, others } = config.activities;
  const entry = [...left, ...right, ...others].find(e => e.id === id);
  if (!entry) throw new Error(`activity: config/activities.json 的 left / right / others 里没有入口「${id}」`);
  return entry;
}

/** 通用活动弹窗现在显示的是哪个入口；null 是还没打开过。 */
export const activityModel = lgui.Model({ id: null as string | null }, set => ({
  show(id: string) { findEntry(id); set({ id }); },
  reset() { set({ id: null }); },
}));
