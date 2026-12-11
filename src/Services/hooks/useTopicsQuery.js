import useTableToolsQuery from '../../Utilities/hooks/useTableToolsQuery';

/**
 * Convert params to the format expected by topicList
 * insights-client topicList expects an object as the first parameter
 *
 * @param {Record<string, any>} [params={}] - Table query parameters
 * @returns {Array<Record<string, any>>} Array containing params object
 */
export const convertToArray = (params) => [params];

/**
 * Hook to fetch topics data with automatic table state integration
 *
 * @param {Object} options - Query options
 * @param {boolean} [options.useTableState] - If true, automatically syncs with table state (pagination, sort, filters)
 * @param {boolean} [options.skip] - If true, skip the query
 * @param {Record<string, any>} [options.params] - Additional params to merge (tags, workloads, show_disabled, etc.)
 * @returns {Object} Query result object with data, loading, error, refetch, etc.
 */
const useTopicsQuery = (options) =>
  useTableToolsQuery('topicList', { ...options, convertToArray });

export default useTopicsQuery;
