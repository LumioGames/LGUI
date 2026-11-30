import { PartView, pick } from 'lgui';
import type { Bind } from 'lgui';
import type { InputFieldUI } from 'lgui/ui';
import { chatModel } from '../common/ChatModel';
import { chatController } from './ChatController';

/** 世界频道的输入框（Common/InputField，实例 input）：显示 chatModel.draft，改字交给 Controller（超长截断）。 */
export class ChatInputView extends PartView<InputFieldUI> {
  static component = 'Common/InputField';

  bind: Bind<InputFieldUI> = {
    text: { text: pick(chatModel, s => s.draft), input: text => chatController.setDraft(text) },
  };
}
