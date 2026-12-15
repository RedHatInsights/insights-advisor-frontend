import useTableToolsQuery from '../../Utilities/hooks/useTableToolsQuery';

/**
 * Convert params to the format expected by topicList
 * insights-client topicList expects an object as the first parameter
 */
export const convertToArray = (params) => [params];

/**
 * Hook to fetch topics data integrated with table state.
 */
const useTopicsQuery = (options) =>
  useTableToolsQuery('topicList', { ...options, convertToArray });

export default useTopicsQuery;
