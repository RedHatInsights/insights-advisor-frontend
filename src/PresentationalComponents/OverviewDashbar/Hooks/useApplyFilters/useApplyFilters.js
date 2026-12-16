import { useCallback } from 'react';
import {
  INCIDENTS,
  IMPORTANT_RECOMMENDATIONS,
  CRITICAL_RECOMMENDATIONS,
  IMPORTANT_TAG,
  CRITICAL_TAG,
  SEVERITY_MAP,
  RECOMMENDATIONS_TAB,
} from '../../../../AppConstants';

/**
 * Ids of the RulesTable filters the overview cards drive.
 *
 * `bastilian-tabletools` keys its active filter state by `stringToId(label)`,
 * *not* by the filter's `id`/`urlParam`. The "Incidents" filter therefore lives
 * under `incidents` (not `incident`) and "Total risk" under `total-risk`
 * (not `total_risk`).
 *
 * `src/PresentationalComponents/RulesTable/filterIds.test.js` derives these ids
 * from the real filter config so they cannot silently drift.
 */
export const INCIDENT_FILTER_ID = 'incidents';
export const TOTAL_RISK_FILTER_ID = 'total-risk';

/**
 * Maps an overview card name to the RulesTable filters it should apply.
 * Values are stringified because the filter items use string values.
 */
export const CARD_FILTERS = {
  [INCIDENTS]: { [INCIDENT_FILTER_ID]: ['true'] },
  [CRITICAL_RECOMMENDATIONS]: {
    [TOTAL_RISK_FILTER_ID]: [String(SEVERITY_MAP[CRITICAL_TAG])],
  },
  [IMPORTANT_RECOMMENDATIONS]: {
    [TOTAL_RISK_FILTER_ID]: [String(SEVERITY_MAP[IMPORTANT_TAG])],
  },
};

/**
 * Turns a click on an overview card into a RulesTable filter request.
 *
 * The dashbar renders outside the RulesTable's `TableStateProvider`, so it
 * cannot call tabletools' `setFilter` itself. It hands the requested filters to
 * its parent (`List`/`ListIop`), which forwards them to the table.
 *
 * @param {(tab: string) => void} changeTab - Switches to the recommendations tab
 * @param {(filters: Record<string, Array<string>>) => void} [onApplyFilters] - Receives the filters the clicked card requests
 * @returns {{ onClickFilterByName: (title: string) => void }} Card click handler
 */
function useApplyFilters(changeTab, onApplyFilters) {
  // Applies the card's filters on top of the table's own defaults, which is
  // done by the table itself (it owns what "default" means).
  const onClickFilterByName = useCallback(
    (title) => {
      const cardFilters = CARD_FILTERS[title];

      if (!cardFilters) {
        return;
      }

      onApplyFilters?.(cardFilters);

      // `ListIop` passes a non-function `changeTab` since it has no tabs.
      if (typeof changeTab === 'function') {
        changeTab(RECOMMENDATIONS_TAB);
      }
    },
    [changeTab, onApplyFilters],
  );

  return { onClickFilterByName };
}

export default useApplyFilters;
