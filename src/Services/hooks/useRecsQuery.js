import Qs from 'qs';
import useTableToolsQuery from '../../Utilities/hooks/useTableToolsQuery';

/**
 * Convert params to the format expected by ruleList.
 * Adapts query parameters by tunneling workload and system profile filter parameters
 * into `options.params` with repeat-format array serialization. This resolves an issue where
 * `@redhat-cloud-services/insights-client` destructures only whitelisted parameters
 * and silently drops custom or bracketed parameters.
 *
 * @param {Record<string, any>} [params={}] - Table query parameters
 * @returns {Array<Record<string, any>>} Array containing the configured params object for ruleList
 */
export const convertToArray = (params = {}) => {
  const { options = {}, workload, ...rest } = params;
  const extraParams = {};

  if (
    workload !== undefined &&
    workload !== null &&
    (!Array.isArray(workload) || workload.length > 0)
  ) {
    extraParams.workload = workload;
  }

  Object.keys(rest).forEach((key) => {
    if (
      key.startsWith('filter[system_profile]') ||
      key.startsWith('filterSystemProfile')
    ) {
      const val = rest[key];
      const hasValue =
        val !== undefined &&
        val !== null &&
        (!Array.isArray(val) || val.length > 0);
      if (hasValue) {
        extraParams[key] = val;
      }
    }
  });

  const hasExtra = Object.keys(extraParams).length > 0;

  return [
    {
      ...rest,
      options: {
        ...options,
        ...(hasExtra
          ? {
              params: {
                ...(options.params || {}),
                ...extraParams,
              },
              paramsSerializer: (p) =>
                Qs.stringify(p, { arrayFormat: 'repeat' }),
            }
          : {}),
      },
    },
  ];
};

/**
 * Hook to fetch recommendations (rules) data with automatic table state integration
 *
 * **Usage Examples:**
 *
 * @example
 * // Basic usage with table state
 * const { data, loading } = useRecsQuery({
 *   useTableState: true,
 *   params: { tags: 'RHEL8,Production' }
 * });
 *
 * @example
 * // With additional filters (pathway, topic)
 * const { data, loading } = useRecsQuery({
 *   useTableState: true,
 *   params: {
 *     tags: 'RHEL8',
 *     pathway: 'security-compliance',
 *     topic: 'vulnerability'
 *   }
 * });
 *
 * @param {Object} options - Query options
 * @param {boolean} [options.useTableState] - If true, automatically syncs with table state (pagination, sort, filters)
 * @param {boolean} [options.skip] - If true, skip the query
 * @param {Record<string, any>} [options.params] - Additional params to merge (tags, workloads, pathway, topic, etc.)
 * @returns {Object} Query result { data, loading, error, refetch, ... }
 *
 * **Data Format:**
 * ```javascript
 * {
 *   data: {
 *     data: [...],     // Array of recommendation objects
 *     meta: {
 *       total: 123,   // Total count
 *       count: 123    // Same as total
 *     }
 *   },
 *   loading: false,
 *   error: null,
 *   refetch: () => {}
 * }
 * ```
 */
const useRecsQuery = (options) =>
  useTableToolsQuery('ruleList', { ...options, convertToArray });

export default useRecsQuery;
