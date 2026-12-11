/**
 * Request parameter defaults for fetching only total counts.
 */
export const TOTAL_REQUEST_PARAMS = {
  limit: 1,
};

/**
 * Standard compiler transforming raw fetch responses into tabletools result structure.
 *
 * @param {Object} fetchResult - Raw response from API or axios platform interceptor
 * @param {Record<string, any>} params - Query parameters used for the request
 * @returns {{ data: any, meta: Record<string, any> }} Normalized result with data and meta including total
 */
export const defaultCompileResult = (fetchResult, params) => {
  const data = fetchResult?.data || fetchResult;
  const meta = fetchResult?.meta;

  return {
    data,
    meta: {
      ...params,
      ...(meta || {}),
      total: meta?.count,
    },
  };
};

/**
 * Compiles a fetch response down to just the total count value.
 *
 * @param {Object} fetchResult - API fetch response
 * @returns {number|undefined} Total count if available
 */
export const compileTotalResult = (fetchResult) => fetchResult?.meta?.total;

/**
 * Validates that all required parameters are present in the params object.
 *
 * @param {string|string[]} [requiredParams] - Required parameter key(s)
 * @param {Record<string, any>} [params={}] - Parameters to validate
 * @returns {boolean|void} True if valid or no required params; logs error if missing
 */
export const hasRequiredParams = (requiredParams, params = {}) => {
  if (!requiredParams) {
    return true;
  } else {
    const paramsToCheck =
      typeof requiredParams === 'string' ? [requiredParams] : requiredParams;

    const missingParam = paramsToCheck.find(
      (requiredParam) => !(requiredParam in params),
    );
    if (missingParam) {
      console.error(`Missing required parameter: '${missingParam}'`);
    }
  }
};

/**
 * Executes an API function with converted parameter array and applies the compileResult callback.
 *
 * @param {Function} fn - Endpoint function to invoke
 * @param {Record<string, any>} params - Parameters object
 * @param {Function} convertToArray - Function converting params object to positional argument array
 * @param {Function} compileResult - Result compiler function
 * @returns {Promise<any>} Compiled API response
 */
export const fetchResult = async (
  fn,
  params,
  convertToArray,
  compileResult,
) => {
  const convertedParams = convertToArray(params);
  return compileResult(await fn(...convertedParams), params);
};

/**
 * Merges table state parameters with additional parameters and flattens nested filters.
 *
 * @param {Record<string, any>} [tableStateParams] - Parameters from table state (filters, sort, pagination)
 * @param {Record<string, any>} [additionalParams] - External query parameters
 * @returns {Record<string, any>} Merged and flattened parameters for Advisor API
 */
export const combineParamsWithTableState = (
  tableStateParams,
  additionalParams,
) => {
  const { filters: tableFilters, ...restTableParams } = tableStateParams || {};
  const { filters: optionFilters, ...restAdditionalParams } =
    additionalParams || {};

  // Flatten filters to root level for Advisor API
  return {
    ...restTableParams,
    ...restAdditionalParams,
    ...(tableFilters || {}),
    ...(optionFilters || {}),
  };
};
