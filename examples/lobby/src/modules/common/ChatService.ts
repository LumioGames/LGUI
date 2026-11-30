// 世界频道推送。本地模拟：大厅每 6 秒调一次 tick()，推一条机器人消息；测试用 FakeChatService 手动 push。
import { config, type ChatMessage } from './GameDataModel';
import { lgui } from 'lgui';

/** 收到一条别人的消息。 */
export const chatMessage = lgui.defineEvent<{ message: ChatMessage }>('chatMessage');

export interface ChatService {
  /** 到点了：有新消息就广播 chatMessage。 */
  tick(): void;
}

export class LocalChatService implements ChatService {
  private next = 0;
  tick(): void {
    const bots = config.chat.bots;
    const line = bots[this.next % bots.length];
    this.next += 1;
    lgui.emit(chatMessage, { message: { ...line, self: false } });
  }
}

export class FakeChatService implements ChatService {
  tick(): void {}
  /** 测试里手动推一条。 */
  push(message: Omit<ChatMessage, 'self'>): void { lgui.emit(chatMessage, { message: { ...message, self: false } }); }
}
