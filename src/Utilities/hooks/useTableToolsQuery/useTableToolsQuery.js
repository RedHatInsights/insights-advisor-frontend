import useAdvisorApi from '../useAdvisorApi';
import { useDeepCompareMemo, useDeepCompareCallback } from 'use-deep-compare';

import { useQueryWithUtilities } from 'bastilian-tabletools';
import {
  compileTotalResult,
  defaultCompileResult,
  fetchResult,
  TOTAL_REQUEST_PARAMS,
  combineParamsWithTableState,
  hasRequiredParams,
} from './helpers';

/**
 * @typedef {Object} TableToolsQueryOptions
 * @property {Record<string, any>} [params] - Additional params to pass to the API
 * @property {string|string[]} [requiredParams] - Required parameter names to validate before firing query
 * @property {boolean} [useTableState] - Whether to use table state from TableStateProvider (pagination, sort, filters)
 * @property {boolean} [batched] - Whether to use batched queries
 * @property {boolean} [skip] - Skip executing the query
 * @property {Object} [batch] - Batch options
 * @property {boolean} [onlyTotal] - Only fetch the total count (uses TOTAL_REQUEST_PARAMS)
 * @property {Function} [convertToArray] - Function to convert params object to array for API call
 * @property {Object} [useQueryOptions] - Additional options for useQueryWithUtilities
 */

/**
 * Generic hook to use an Advisor API endpoint.
 *
 * Connects insights-client endpoints to tabletools, providing
 * automatic parameter compilation, caching, and state synchronization.
 *
 * @param {string} endpoint - Name of the insights-client endpoint (e.g., 'pathwayList', 'ruleList')
 * @param {TableToolsQueryOptions} [options={}] - Query options
 * @returns {Object} Query result object with data, loading, error, refetch, etc.
 */
const useTableToolsQuery = (
  endpoint,
  {
    params: paramsOption = {},
    requiredParams,
    useTableState = false,
    batched = false,
    skip: skipOption,
    batch = {},
    onlyTotal,
    convertToArray,
    useQueryOptions = {},
  } = {},
) => {
  const apiEndpoint = useAdvisorApi(endpoint);
  !skipOption && hasRequiredParams(requiredParams, paramsOption);

  const fetchApi = useDeepCompareCallback(
    async (fetchParams = {}) => {
      const allFetchParams = {
        ...fetchParams,
        ...(onlyTotal ? TOTAL_REQUEST_PARAMS : {}),
      };
      return await fetchResult(
        apiEndpoint,
        allFetchParams,
        convertToArray,
        onlyTotal ? compileTotalResult : defaultCompileResult,
      );
    },
    [apiEndpoint, paramsOption, convertToArray, onlyTotal],
  );

  const queryOptions = useDeepCompareMemo(
    () => ({
      fetchFn: fetchApi,
      queryKey: [endpoint],
      enabled: !skipOption,
      batched,
      useTableState,
      params: paramsOption,
      combineParamsWithTableState,
      totalBatched: batch,
      tableQueries: useQueryOptions,
    }),
    [
      fetchApi,
      endpoint,
      skipOption,
      batched,
      useTableState,
      paramsOption,
      batch,
      useQueryOptions,
    ],
  );

  const {
    result: queryData,
    error: queryError,
    loading: queryLoading,
    refetch,
    query: query,
    queryTotalBatched,
    queryQueue,
    queryBatchedQueue,
    itemIdsInTable,
    exporter,
  } = useQueryWithUtilities(queryOptions);

  return {
    data: queryData,
    error: queryError,
    loading: queryLoading,
    refetch,
    query,
    queryTotalBatched,
    fetchBatchedQueue: queryBatchedQueue,
    fetchQueue: queryQueue,
    exporter,
    fetchAllIds: itemIdsInTable,
  };
};

export default useTableToolsQuery;
