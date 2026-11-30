import { View, pick } from 'lgui';
import type { Bind, Keys } from 'lgui';
import type { ChapterDialogUI } from 'lgui/ui';
import { chapterController } from './ChapterController';
import { ChapterCardView } from './ChapterCardView';
import { ChapterFrameView } from './ChapterFrameView';
import { chapterListModel, type ChapterCard } from './ChapterListModel';

/** 切换关卡（K01–K09）：章节列表，点已解锁的章节切过去。 */
export class ChapterView extends View<ChapterDialogUI> {
  static component = 'Chapter/ChapterDialog';
  static layer = 'popup' as const;

  bind: Bind<ChapterDialogUI> = {
    // 框架缺口：frame 是 Label 扩展，类型上 Label 的绑定没有 view（运行时支持）；跨包子组件的 closeButton 又只能经 PartView 绑。框架补上后去掉 as never。
    frame: { view: ChapterFrameView } as never,
    list: {
      items: pick(chapterListModel, s => s), item: ChapterCardView, key: (c: ChapterCard) => c.id,
      select: id => chapterController.select(id as string),
    },
  };
  keys: Keys = { back: 'close' };
}
