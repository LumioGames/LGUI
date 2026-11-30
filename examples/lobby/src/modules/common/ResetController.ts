// 测试的 beforeEach 调它：Model 在同一个测试文件里不会自己重置。
import { buyModel } from './BuyModel';
import { chapterModel } from './ChapterModel';
import { chatModel } from './ChatModel';
import { lobbyModel } from './LobbyModel';
import { playerModel } from './PlayerModel';
import { questModel } from './QuestModel';
import { redDotModel } from './RedDotModel';
import { signInModel } from './SignInModel';

export function resetAll(): void {
  playerModel.reset(); lobbyModel.reset(); chapterModel.reset(); signInModel.reset(); questModel.reset(); chatModel.reset(); buyModel.reset(); redDotModel.reset();
}
