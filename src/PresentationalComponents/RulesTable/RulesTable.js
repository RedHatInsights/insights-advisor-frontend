import './_RulesTable.scss';
import React, { useMemo, useContext } from 'react';
import PropTypes from 'prop-types';
import {
  TableStateProvider,
  useStateCallbacks,
  QueryProviderWithUtilities,
} from 'bastilian-tabletools';
import AdvisorTable from '../AdvisorTable/AdvisorTable';
import columns from './Columns';
import filters from './Filters';
import useRecsQuery from '../../Services/hooks/useRecsQuery';
import useAdvisorReduxFilters from '../../Utilities/hooks/useAdvisorReduxFilters';
import RuleDetailsWrapper from './RuleDetailsWrapper';
import useRulesTableActions from '../../Utilities/hooks/useRulesTableActions';
import useDisableRuleModal from '../../Utilities/hooks/useDisableRuleModal';
import DisableRule from '../Modals/DisableRule';
import EmptyState from './Components/EmptyState';
import { useFeatureFlag } from '../../Utilities/Hooks';
import { EnvironmentContext } from '../../App';

/**
 * @typedef {Object} RulesEmptyStateProps
 * @property {Record<string, any>} [filters] - Additional filters to pass to EmptyState
 * @property {(status: string) => void} [toggleRulesDisabled] - Handler to toggle rule disabled status
 */

/**
 * Empty state component rendered when no recommendations match the current filters.
 *
 * @param {RulesEmptyStateProps} props - Component props
 * @returns {React.ReactElement} Empty state view with action to reset or view disabled rules
 */
const RulesEmptyState = (props) => {
  const {
    current: { setFilter },
  } = useStateCallbacks();

  return (
    <EmptyState
      filters={{ rule_status: 'enabled' }}
      toggleRulesDisabled={(status) => setFilter?.('status', [status])}
      {...props}
    />
  );
};

/**
 * @typedef {Object} RulesTableInnerProps
 * @property {boolean} [isTabActive=true] - Whether the recommendations tab is currently active
 * @property {string} [pathway] - Optional pathway slug filter to restrict recommendations
 * @property {string} [topic] - Optional topic slug filter to restrict recommendations
 * @property {() => void} [onRuleChange] - Callback invoked when a rule status is modified (enabled/disabled)
 */

/**
 * Inner component that renders the Rules table with BaseTableToolsTable.
 * Handles data fetching, expandable rows, and enable/disable actions.
 *
 * @param {RulesTableInnerProps} props - Component props
 * @returns {React.ReactElement} Table and modal components
 */
const RulesTableInner = ({
  isTabActive = true,
  pathway,
  topic,
  onRuleChange,
}) => {
  const envContext = useContext(EnvironmentContext);
  const isWorkloadFilterEnabled = useFeatureFlag('advisor.workloads');

  const activeFilters = isWorkloadFilterEnabled
    ? filters
    : filters.filter((f) => f.id !== 'workload');

  const { additionalParams } = useAdvisorReduxFilters({
    pathway,
    topic,
  });

  const {
    current: { reload },
  } = useStateCallbacks();

  const { data, loading, refetch, exporter } = useRecsQuery({
    useTableState: true,
    skip: !isTabActive,
    params: additionalParams,
  });

  // Add itemId for expandable rows (required by TableToolsTable)
  const items = useMemo(
    () => (data?.data || []).map((item) => ({ ...item, itemId: item.rule_id })),
    [data?.data],
  );

  const {
    disableRuleModal,
    handleDisableClick,
    handleModalToggle,
    handleAfterDisable,
  } = useDisableRuleModal(reload, onRuleChange, refetch);

  const { actionResolver } = useRulesTableActions({
    onDisableClick: handleDisableClick,
    onRuleChange,
    refetch,
  });

  const rulesDefaults = useMemo(
    () => ({
      columns,
      filters: {
        filterConfig: activeFilters,
        activeFilters: {
          ...(!pathway ? { status: ['enabled'] } : {}),
          'systems-impacted': ['true'], // From label "Systems impacted"
        },
        useReset: true,
      },
      options: {
        sortBy: { index: 3, direction: 'desc' }, // Total Risk
        detailsComponent: RuleDetailsWrapper,
        detailsProps: { fullWidth: true },
        EmptyState: RulesEmptyState,
        exportFilename: `Advisor_hits--${new Date().toISOString().replace(/[T:]/g, '-').split('.')[0]}-utc`,
        ...(envContext?.isDisableRecEnabled ? { actionResolver } : {}),
        exporter: envContext?.isExportEnabled ? exporter : undefined,
      },
    }),
    [
      activeFilters,
      actionResolver,
      pathway,
      envContext?.isDisableRecEnabled,
      envContext?.isExportEnabled,
      exporter,
    ],
  );

  return (
    <>
      <AdvisorTable
        items={items}
        total={data?.meta?.total}
        loading={loading}
        variant="compact"
        defaults={rulesDefaults}
        aria-label="rules-table"
        ouiaId="rules-table"
        data-ouia-safe={!loading}
      />
      {disableRuleModal.isOpen && (
        <DisableRule
          handleModalToggle={handleModalToggle}
          isModalOpen={disableRuleModal.isOpen}
          rule={disableRuleModal.rule}
          afterFn={handleAfterDisable}
        />
      )}
    </>
  );
};

RulesTableInner.propTypes = {
  isTabActive: PropTypes.bool,
  pathway: PropTypes.string,
  topic: PropTypes.string,
  onRuleChange: PropTypes.func,
};

/**
 * @typedef {Object} RulesTableProps
 * @property {boolean} [isTabActive=true] - Whether tab is active (controls data fetching)
 * @property {string} [pathway] - Optional pathway slug filter
 * @property {string} [topic] - Optional topic slug filter
 * @property {() => void} [onRuleChange] - Optional callback when rule status changes
 * @property {Object} [queryClient] - Optional TanStack QueryClient instance override
 */

/**
 * RulesTable container integrating TableTools state, server-side queries, and row actions.
 */
const RulesTable = ({
  isTabActive = true,
  pathway,
  topic,
  onRuleChange,
  queryClient,
}) => {
  return (
    <QueryProviderWithUtilities {...(queryClient ? { queryClient } : {})}>
      <TableStateProvider>
        <RulesTableInner
          isTabActive={isTabActive}
          pathway={pathway}
          topic={topic}
          onRuleChange={onRuleChange}
        />
      </TableStateProvider>
    </QueryProviderWithUtilities>
  );
};

RulesTable.propTypes = {
  isTabActive: PropTypes.bool,
  pathway: PropTypes.string,
  topic: PropTypes.string,
  onRuleChange: PropTypes.func,
  queryClient: PropTypes.object,
};

export default RulesTable;
