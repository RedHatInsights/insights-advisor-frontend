import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import {
  TableToolsTable,
  TableStateProvider,
  QueryProviderWithUtilities,
} from 'bastilian-tabletools';
import { useSelector } from 'react-redux';
import columns from './Columns';
import filters from './Filters';
import usePathwaysQuery from '../../Services/hooks/usePathwaysQuery';
import { workloadQueryBuilder } from '../Common/Tables';
import useAdvisorTableDefaults from '../../Utilities/useAdvisorTableDefaults';

/**
 * Pathways table view integrating TableTools state and global Redux filters.
 */
const PathwaysTableInner = ({ isTabActive, selectedTags, workloads }) => {
  const advisorTableDefaults = useAdvisorTableDefaults({ columns, filters });
  const filterConfig = useMemo(() => ({ filterConfig: filters }), []);

  // Format global tags and workloads as query parameters
  const additionalParams = useMemo(() => {
    let params = {};
    if (selectedTags?.length) {
      params.tags = selectedTags.join(',');
    }
    if (workloads) {
      params = {
        ...params,
        ...workloadQueryBuilder(workloads),
      };
    }
    return params;
  }, [selectedTags, workloads]);

  const { data, loading } = usePathwaysQuery({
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
      aria-label="pathways-table"
      ouiaId="pathways-table"
      data-ouia-safe={!loading}
    />
  );
};

PathwaysTableInner.propTypes = {
  isTabActive: PropTypes.bool,
  selectedTags: PropTypes.array,
  workloads: PropTypes.object,
};

/**
 * PathwaysTable container wrapping table state and query providers.
 */
const PathwaysTable = ({ isTabActive, queryClient }) => {
  const selectedTags = useSelector(({ filters }) => filters.selectedTags);
  const workloads = useSelector(({ filters }) => filters.workloads);

  return (
    <QueryProviderWithUtilities {...(queryClient ? { queryClient } : {})}>
      <TableStateProvider>
        <PathwaysTableInner
          isTabActive={isTabActive}
          selectedTags={selectedTags}
          workloads={workloads}
        />
      </TableStateProvider>
    </QueryProviderWithUtilities>
  );
};

PathwaysTable.propTypes = {
  isTabActive: PropTypes.bool,
  queryClient: PropTypes.object,
};

export default PathwaysTable;
