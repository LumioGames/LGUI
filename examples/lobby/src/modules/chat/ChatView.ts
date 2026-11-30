import { View, lgui, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ChatSheetUI } from 'lgui/ui';
import { chatModel } from '../common/ChatModel';
import { chatPushed } from '../common/GameController';
import { chatController } from './ChatController';
import { ChatInputView } from './ChatInputView';
import { ChatMessageView } from './ChatMessageView';

/** 世界频道（U01–U06）：底部弹出；世界 / 公会两个频道，输入框显示草稿、改字交给 Controller。 */
export class ChatView extends View<ChatSheetUI> {
  static component = 'Chat/ChatSheet';
  static layer = 'popup' as const;

  bind: Bind<ChatSheetUI> = {
    closeButton: { click: () => chatController.close() },
    channel: { page: pick(chatModel, s => s.channel) },
    worldTab: { click: () => chatController.switchChannel('world') },
    guildTab: { click: () => chatController.switchChannel('guild') },
    list: { items: pick(chatModel, s => (s.channel === 'world' ? s.world : s.guild)), item: ChatMessageView },
    guildEmpty: { visible: pick(chatModel, s => s.channel === 'guild' && s.guild.length === 0), text: pick(chatModel, () => lgui.t('chat.noGuild')) },
    input: { view: ChatInputView },
    sendButton: { enabled: pick(chatModel, s => s.draft.trim() !== ''), click: () => chatController.send(), lockWhilePending: true },
  };
  keys: Keys = { back: 'close' };

  /** 新消息自动滚到底（U04）：打开时和每来一条时。只调列表的方法，不改控件属性。 */
  onOpen() {
    this.scrollToEnd();
    this.on(chatPushed, () => this.scrollToEnd());
  }

  private scrollToEnd() {
    const n = this.ui.list.numItems;
    if (n > 0) this.ui.list.scrollToView(n - 1);
  }
}
