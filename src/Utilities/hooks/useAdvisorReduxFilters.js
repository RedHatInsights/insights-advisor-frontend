import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { workloadQueryBuilder } from '../../PresentationalComponents/Common/Tables';

/**
 * @typedef {Object} AdvisorReduxFiltersReturn
 * @property {Record<string, any>} additionalParams - Merged parameter object containing global tags, workloads, and table-specific filters
 * @property {string[]} [selectedTags] - Active global tags array selected in chrome
 * @property {Record<string, any>} [workloads] - Active global workloads object selected in chrome
 */

/**
 * Centralized hook for merging Redux global filters (tags, workloads)
 * with additional table-specific params (pathway, topic, etc.)
 *
 * This hook eliminates duplicated Redux integration code that was
 * repeated in PathwaysTable and RulesTable implementations.
 *
 * Internally stabilizes `additionalFilters` via JSON serialization to avoid
 * unnecessary memo recalculations when caller passes inline object literals.
 *
 * **Problem it solves:**
 * Before this hook, each table had ~15 lines of duplicated code:
 * - Redux selectors for selectedTags and workloads
 * - Prop drilling through wrapper components
 * - Manual merging of global + table-specific params
 *
 * **After:**
 * Just one line: `const { additionalParams } = useAdvisorReduxFilters()`
 *
 * @param {Record<string, any>} [additionalFilters={}] - Table-specific params (pathway, topic, etc.)
 * @returns {AdvisorReduxFiltersReturn} Object containing additionalParams, selectedTags, and workloads
 *
 * @example
 * // PathwaysTable - only needs global filters
 * const { additionalParams } = useAdvisorReduxFilters();
 * // Returns: { tags: 'RHEL8,Production', sap: true }
 *
 * @example
 * // RulesTable - needs global + table-specific filters
 * const { additionalParams } = useAdvisorReduxFilters({ pathway: 'security', topic: 'compliance' });
 * // Returns: { tags: 'RHEL8,Production', sap: true, pathway: 'security', topic: 'compliance' }
 */
const useAdvisorReduxFilters = (additionalFilters = {}) => {
  // Get global filters from Redux store
  const selectedTags = useSelector(({ filters }) => filters.selectedTags);
  const workloads = useSelector(({ filters }) => filters.workloads);

  const additionalFiltersKey = JSON.stringify(additionalFilters || {});
  const selectedTagsKey = selectedTags?.join(',') || '';
  const workloadsKey = JSON.stringify(workloads || {});

  // Merge global filters with table-specific params
  const additionalParams = useMemo(() => {
    let params = JSON.parse(additionalFiltersKey);

    // Add tags filter if any tags are selected
    // Converts array ['RHEL8', 'Production'] to string 'RHEL8,Production'
    if (selectedTags?.length) {
      params.tags = selectedTags.join(',');
    }

    // Add workload filters using Advisor's workload query builder
    // Converts workloads object to API params (e.g., { sap: true, satellite: true })
    if (workloads) {
      if (workloads?.SAP?.isSelected) {
        params.filterSystemProfileSapSystem = true;
      }
      if (workloads?.['Ansible Automation Platform']?.isSelected) {
        params.filterSystemProfileAnsible = true;
      }
      if (workloads?.['Microsoft SQL']?.isSelected) {
        params.filterSystemProfileMssql = true;
      }
      params = { ...params, ...workloadQueryBuilder(workloads) };
    }

    return params;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTagsKey, workloadsKey, additionalFiltersKey]);

  return {
    additionalParams,
    selectedTags,
    workloads,
  };
};

export default useAdvisorReduxFilters;
