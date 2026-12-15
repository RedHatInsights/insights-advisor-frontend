/**
 * @typedef {Object} TableStateInputParams
 * @property {Record<string, any>} [filters] - Filters active in table state
 * @property {number} [offset] - Pagination offset
 * @property {number} [limit] - Pagination page limit
 * @property {string} [sort] - Sort column and direction string
 */

/**
 * Combines table state parameters with additional parameters.
 * Merges top-level properties and combines nested filter objects.
 *
 * @param {TableStateInputParams} [tableStateParams={}] - Parameters from TableStateProvider (pagination, sort, filters)
 * @param {Record<string, any>} [additionalParams={}] - External parameters (tags, workloads, etc.)
 * @returns {Record<string, any>} Combined parameters for API call
 */
export const combineParamsWithTableState = (
  tableStateParams = {},
  additionalParams = {},
) => {
  const combinedParams = {
    ...tableStateParams,
    ...additionalParams,
  };

  const tableFilters = tableStateParams?.filters;
  const additionalFilters = additionalParams?.filters;

  if (tableFilters && additionalFilters) {
    // Merge table state filters with external filters
    combinedParams.filters = {
      ...tableFilters,
      ...additionalFilters,
    };
  }

  return combinedParams;
};
