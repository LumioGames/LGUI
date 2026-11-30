import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { ChatMessageUI } from 'lgui/ui';
import type { ChatMessage } from '../common/GameDataModel';

/** 一条聊天消息（Chat/ChatMessage）：自己发的靠右、换浅绿气泡。 */
export class ChatMessageView extends ItemView<ChatMessageUI, ChatMessage> {
  static component = 'Chat/ChatMessage';

  bind: ItemBind<ChatMessageUI, ChatMessage> = {
    side: { page: m => (m.self ? 'self' : 'other') },
    nameText: { text: m => lgui.t('chat.name', { from: m.from, server: m.server }) },
    text: { text: m => m.text },
  };
}
