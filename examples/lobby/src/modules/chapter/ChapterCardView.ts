import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { ChapterCardUI } from 'lgui/ui';
import type { ChapterCard } from './ChapterListModel';

/** 章节卡片（Chapter/ChapterCard）：当前 / 已解锁 / 锁定三态、缩略插画、章节名、最高波数、解锁条件。 */
export class ChapterCardView extends ItemView<ChapterCardUI, ChapterCard> {
  static component = 'Chapter/ChapterCard';

  bind: ItemBind<ChapterCardUI, ChapterCard> = {
    state: { page: c => c.state },
    thumb: { icon: c => c.scene },
    title: { text: c => lgui.t(`chapter.${c.id}.title`) },
    best: { text: c => lgui.t('chapter.best', { wave: c.bestWave, total: c.totalWaves }) },
    lockText: { text: c => lgui.t('chapter.locked', { n: c.unlockAfterNo ?? 0 }) },
    currentTag: { text: () => lgui.t('chapter.current') },
  };
}
