import { ItemView, lgui } from 'lgui';
import type { ItemBind } from 'lgui';
import type { QuestItemUI } from 'lgui/ui';
import { config } from '../common/GameDataModel';
import { isClaimable, type Quest } from '../common/QuestModel';

/** 任务项按钮的三态：已领 done、可领 claim、没完成 go。 */
const actionOf = (q: Quest): 'go' | 'claim' | 'done' => (q.claimed ? 'done' : isClaimable(q) ? 'claim' : 'go');

/** 任务项（W06）：任务名、进度、奖励、操作按钮（W07）。点按钮由列表的 select 交给 Controller。 */
export class QuestItemView extends ItemView<QuestItemUI, Quest> {
  static component = 'Quest/QuestItem';

  bind: ItemBind<QuestItemUI, Quest> = {
    title: { text: q => lgui.t(`quest.${q.id}.title`) },
    bar: { progress: q => Math.min(100, (q.progress / q.target) * 100) },
    progressText: { text: q => lgui.t('quest.progress', { progress: Math.min(q.progress, q.target), target: q.target }) },
    rewardIcon: { icon: q => config.items[q.rewards[0].item].icon },
    rewardCount: { text: q => lgui.t('item.count', { count: q.rewards[0].count }) },
    actionButton: { text: q => lgui.t(`quest.${actionOf(q)}`), enabled: q => !q.claimed },
    'actionButton.action': { page: q => actionOf(q) },
  };
}
