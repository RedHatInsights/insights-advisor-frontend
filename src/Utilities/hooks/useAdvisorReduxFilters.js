import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { workloadQueryBuilder } from '../../PresentationalComponents/Common/Tables';

/**
 * Merges global Redux filters (tags, workloads) with table-specific parameters.
 */
const useAdvisorReduxFilters = (additionalFilters = {}) => {
  const selectedTags = useSelector(({ filters }) => filters.selectedTags);
  const workloads = useSelector(({ filters }) => filters.workloads);
  const serializedAdditionalFilters = JSON.stringify(additionalFilters);

  const additionalParams = useMemo(() => {
    let params = JSON.parse(serializedAdditionalFilters || '{}');

    if (selectedTags?.length) {
      params.tags = selectedTags.join(',');
    }

    if (workloads) {
      params = { ...params, ...workloadQueryBuilder(workloads) };
    }

    return params;
  }, [selectedTags, workloads, serializedAdditionalFilters]);

  return {
    additionalParams,
    selectedTags,
    workloads,
  };
};

export default useAdvisorReduxFilters;
