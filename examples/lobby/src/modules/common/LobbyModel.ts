import { config, type ChatMessage } from './GameDataModel';
import { lgui } from 'lgui';

export type Tab = 'shop' | 'hero' | 'battle' | 'equip' | 'castle' | 'guild';
const initial = () => ({
  tab: config.initial.tab as Tab,
  chapterId: config.initial.chapterId,
  chatLatest: null as ChatMessage | null,
  carouselPage: config.initial.carouselPage,
  /** 点开过的占位入口（元素编号），假红点不再出现。 */
  seenDots: [] as string[],
});

/** 大厅：当前页签、当前章节、聊天条、轮播页。 */
export const lobbyModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(s: { chapterId: string; seenDots: string[]; chatLatest: ChatMessage | null }) { set({ ...s, seenDots: [...s.seenDots] }); },
  setTab(tab: Tab) { set({ tab }); },
  setChapter(chapterId: string) { set({ chapterId }); },
  setChatLatest(chatLatest: ChatMessage | null) { set({ chatLatest }); },
  nextCarouselPage() { set({ carouselPage: (get().carouselPage + 1) % config.activities.carouselPages }); },
  markSeen(id: string) { if (!get().seenDots.includes(id)) set({ seenDots: [...get().seenDots, id] }); },
}));
