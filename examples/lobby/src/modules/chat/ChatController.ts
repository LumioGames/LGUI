import { lgui, Controller } from 'lgui';
import { chatModel } from '../common/ChatModel';
import { gameController } from '../common/GameController';
import { config } from '../common/GameDataModel';
import type { GameService } from '../common/GameService';
import { ChatView } from './ChatView';

const game = lgui.service<GameService>('game');

/** 世界频道：切频道、改草稿（超过上限截断）、发送。收别人的消息在大厅（gameController.receiveChat），这里不另外收。 */
export class ChatController extends Controller {
  sendRequest = lgui.request((text: string) => game.sendChat(text));

  close() { lgui.ui.close(ChatView); }

  switchChannel(channel: 'world' | 'guild') { chatModel.setChannel(channel); }

  /** 输入框改了字：按字符（不是 UTF-16 码元）截到 config.chat.maxLength。 */
  setDraft(text: string) { chatModel.setDraft([...text].slice(0, config.chat.maxLength).join('')); }

  /** 发送草稿：空的（去掉首尾空白后）不发；成功后清空草稿，消息走 receiveChat 进列表和大厅聊天条。 */
  async send() {
    const text = chatModel.get().draft.trim();
    if (!text) return;
    const r = await this.sendRequest.run(text);
    if (!r.ok) return;
    chatModel.setDraft('');
    gameController.receiveChat(r.value);
  }
}
export const chatController = new ChatController();
