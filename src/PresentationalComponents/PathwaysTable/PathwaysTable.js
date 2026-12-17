import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  TableToolsTable,
  TableStateProvider,
  QueryProviderWithUtilities,
} from 'bastilian-tabletools';
import columns from './Columns';
import filters from './Filters';
import usePathwaysQuery from '../../Services/hooks/usePathwaysQuery';
import useAdvisorReduxFilters from '../../Utilities/hooks/useAdvisorReduxFilters';
import useAdvisorTableDefaults from '../../Utilities/useAdvisorTableDefaults';

/**
 * Pathways table view integrating TableTools state and global Redux filters.
 */
const PathwaysTableInner = ({ isTabActive }) => {
  const advisorTableDefaults = useAdvisorTableDefaults({ columns, filters });
  const filterConfig = useMemo(() => ({ filterConfig: filters }), []);

  // Global tags and workloads from Redux, formatted as query parameters
  const { additionalParams } = useAdvisorReduxFilters();

  const { data, loading, error } = usePathwaysQuery({
    useTableState: true,
    skip: !isTabActive,
    params: additionalParams,
  });

  const items = data?.data || [];
  const total = data?.meta?.total;

  const tableOptions = useMemo(
    () => ({
      ...advisorTableDefaults,
      sortBy: { index: 4, direction: 'desc' },
    }),
    [advisorTableDefaults],
  );

  return (
    <TableToolsTable
      items={items}
      total={total}
      columns={columns}
      filters={filterConfig}
      options={tableOptions}
      loading={loading}
      error={error}
      aria-label="pathways-table"
      ouiaId="pathways-table"
      data-ouia-safe={!loading}
    />
  );
};

PathwaysTableInner.propTypes = {
  isTabActive: PropTypes.bool,
};

/**
 * PathwaysTable container wrapping table state and query providers.
 */
const PathwaysTable = ({ isTabActive, queryClient }) => (
  <QueryProviderWithUtilities {...(queryClient ? { queryClient } : {})}>
    <TableStateProvider>
      <PathwaysTableInner isTabActive={isTabActive} />
    </TableStateProvider>
  </QueryProviderWithUtilities>
);

PathwaysTable.propTypes = {
  isTabActive: PropTypes.bool,
  queryClient: PropTypes.object,
};

export default PathwaysTable;
