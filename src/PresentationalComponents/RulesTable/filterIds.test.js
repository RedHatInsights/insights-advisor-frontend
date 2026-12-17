/**
 * `bastilian-tabletools` keys its active-filter state by an id it derives from
 * each filter's *label*, not by the `id`/`urlParam` we put in the filter config.
 * Everything that drives the RulesTable from the outside (the table's own
 * default active filters, the Overview dashbar cards, the ansible workload
 * default, the empty state's "show disabled rules" toggle) has to use that same
 * id, or it silently filters nothing.
 *
 * These tests derive the real id set by driving the library the way the
 * toolbar does — `onFilterUpdate(<label>, value, values)` — and then assert the
 * ids we hardcode elsewhere are part of it.
 */
import { renderHook, act, waitFor } from '@testing-library/react';
import {
  TableStateProvider,
  useFilterConfig,
  useStateCallbacks,
} from 'bastilian-tabletools';

import rulesFilters, { rulesDefaultActiveFilters } from './Filters';
import {
  CARD_FILTERS,
  INCIDENT_FILTER_ID,
  TOTAL_RISK_FILTER_ID,
} from '../OverviewDashbar/Hooks/useApplyFilters/useApplyFilters';
import { filtersSerialiser } from '../../Utilities/tableSerializers';
import {
  CRITICAL_RECOMMENDATIONS,
  IMPORTANT_RECOMMENDATIONS,
  INCIDENTS,
} from '../../AppConstants';

const renderFilterConfig = async (activeFilters) => {
  const view = renderHook(
    () => ({
      filterConfig: useFilterConfig({
        filters: { filterConfig: rulesFilters, activeFilters },
      }),
      callbacks: useStateCallbacks(),
    }),
    { wrapper: TableStateProvider },
  );

  // The library resolves the filter config asynchronously before it exposes
  // any of the handlers.
  await waitFor(() =>
    expect(typeof view.result.current.filterConfig.onFilterUpdate).toBe(
      'function',
    ),
  );

  return view;
};

/**
 * Checks a filter the way the PrimaryToolbar does and returns the key the
 * library wrote it under. Only the filter's label is used as input, so the id
 * is genuinely derived rather than assumed.
 */
const idWrittenByToolbarFor = async (label, value) => {
  const { result } = await renderFilterConfig({});

  act(() => {
    result.current.filterConfig.onFilterUpdate(label, value, [value]);
  });

  const keys = Object.keys(result.current.filterConfig.activeFilters);
  expect(keys).toHaveLength(1);

  return keys[0];
};

const allToolbarIds = () =>
  Promise.all(
    rulesFilters.map((filter) =>
      idWrittenByToolbarFor(
        filter.label,
        filter.items?.[0]?.value ?? 'some-text',
      ),
    ),
  );

describe('RulesTable filter ids', () => {
  it('derives active filter ids from labels, not from id/urlParam', async () => {
    // The filter config calls these `incident`, `total_risk`, `rule_status`
    // and `impacting`. The table state does not.
    await expect(idWrittenByToolbarFor('Incidents', 'true')).resolves.toBe(
      'incidents',
    );
    await expect(idWrittenByToolbarFor('Total risk', '4')).resolves.toBe(
      'total-risk',
    );
    await expect(idWrittenByToolbarFor('Status', 'enabled')).resolves.toBe(
      'status',
    );
    await expect(
      idWrittenByToolbarFor('Systems impacted', 'true'),
    ).resolves.toBe('systems-impacted');
    await expect(idWrittenByToolbarFor('Workload', 'ansible')).resolves.toBe(
      'workload',
    );
  });

  it('uses ids the toolbar also uses for the table defaults', async () => {
    const toolbarIds = await allToolbarIds();

    expect(Object.keys(rulesDefaultActiveFilters())).toEqual([
      'status',
      'systems-impacted',
    ]);
    Object.keys(rulesDefaultActiveFilters()).forEach((filterId) =>
      expect(toolbarIds).toContain(filterId),
    );
  });

  it('uses ids the toolbar also uses for the overview card filters', async () => {
    const toolbarIds = await allToolbarIds();

    Object.values(CARD_FILTERS).forEach((cardFilters) =>
      Object.keys(cardFilters).forEach((filterId) =>
        expect(toolbarIds).toContain(filterId),
      ),
    );
  });

  it('uses an id the toolbar also uses for the ansible workload default', async () => {
    const toolbarIds = await allToolbarIds();

    expect(
      Object.keys(
        rulesDefaultActiveFilters({
          defaultFilters: { workload: ['ansible'] },
        }),
      ),
    ).toContain('workload');
    expect(toolbarIds).toContain('workload');
  });

  it('lets setFilter write the ids the overview cards request', async () => {
    const { result } = await renderFilterConfig(rulesDefaultActiveFilters());

    act(() => {
      result.current.callbacks.current.setFilter(
        INCIDENT_FILTER_ID,
        CARD_FILTERS[INCIDENTS][INCIDENT_FILTER_ID],
      );
    });

    expect(result.current.filterConfig.activeFilters).toEqual({
      status: ['enabled'],
      'systems-impacted': ['true'],
      incidents: ['true'],
    });
  });

  it('serialises the card filters into the API params the backend expects', () => {
    const toApiParams = (activeFilters) =>
      filtersSerialiser(activeFilters, rulesFilters);

    expect(toApiParams(CARD_FILTERS[INCIDENTS])).toEqual({ incident: 'true' });
    expect(toApiParams(CARD_FILTERS[CRITICAL_RECOMMENDATIONS])).toEqual({
      totalRisk: ['4'],
    });
    expect(toApiParams(CARD_FILTERS[IMPORTANT_RECOMMENDATIONS])).toEqual({
      totalRisk: ['3'],
    });
    expect(toApiParams({ workload: ['ansible'] })).toEqual({
      workload: ['ansible'],
    });
    expect(toApiParams(rulesDefaultActiveFilters())).toEqual({
      ruleStatus: 'enabled',
      impacting: 'true',
    });
  });

  it('maps each overview card to a single filter the table understands', () => {
    expect(CARD_FILTERS[INCIDENTS]).toEqual({ [INCIDENT_FILTER_ID]: ['true'] });
    expect(CARD_FILTERS[CRITICAL_RECOMMENDATIONS]).toEqual({
      [TOTAL_RISK_FILTER_ID]: ['4'],
    });
    expect(CARD_FILTERS[IMPORTANT_RECOMMENDATIONS]).toEqual({
      [TOTAL_RISK_FILTER_ID]: ['3'],
    });
  });
});
