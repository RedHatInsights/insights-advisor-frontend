import useTableToolsQuery from '../../Utilities/hooks/useTableToolsQuery';

/**
 * Convert params to the format expected by ruleList
 * insights-client ruleList expects an object as the first parameter
 */
export const convertToArray = (params) => [params];

/**
 * Hook to fetch recommendations data integrated with table state and global filters.
 */
const useRecsQuery = (options) =>
  useTableToolsQuery('ruleList', { ...options, convertToArray });

export default useRecsQuery;
