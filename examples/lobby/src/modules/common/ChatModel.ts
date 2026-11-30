import { lgui } from 'lgui';
import type { ChatMessage } from './GameDataModel';

const initial = () => ({ world: [] as ChatMessage[], guild: [] as ChatMessage[], channel: 'world' as 'world' | 'guild', draft: '' });

/** 世界频道和公会频道的消息；draft 是输入框里的字。 */
export const chatModel = lgui.Model(initial(), (set, get) => ({
  reset() { set(initial()); },
  load(world: ChatMessage[]) { set({ world: [...world] }); },
  push(message: ChatMessage) { set({ world: [...get().world, message] }); },
  setChannel(channel: 'world' | 'guild') { set({ channel }); },
  setDraft(draft: string) { set({ draft }); },
}));
