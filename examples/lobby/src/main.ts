import { lgui } from 'lgui';
import { LocalGameService } from './modules/common/LocalGameService';
import { LocalChatService } from './modules/common/ChatService';
import { gameController } from './modules/common/GameController';
import { LobbyView } from './modules/lobby/LobbyView';

export default lgui.app({
  backend: 'h5',
  services: { game: () => new LocalGameService(), chat: () => new LocalChatService() },
  async start() {
    await gameController.load();
    await lgui.ui.open(LobbyView);
  },
});
