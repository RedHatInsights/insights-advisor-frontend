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
    // For REST API with comma-separated filters, we can merge them
    // Example: filters from table: { category: '1,2' }
    //          filters from external: { tags: 'prod,test' }
    // Result: both filters are preserved
    combinedParams.filters = {
      ...tableFilters,
      ...additionalFilters,
    };
  }

  return combinedParams;
};
