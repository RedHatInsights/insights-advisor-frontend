import snakeCase from 'lodash/snakeCase';

/**
 * @typedef {Object} PaginationState
 * @property {number} [page] - Current page number (1-based)
 * @property {number} [perPage] - Number of items per page
 */

/**
 * @typedef {Object} SerializedPagination
 * @property {number} [offset] - Number of items to skip
 * @property {number} [limit] - Number of items to fetch
 */

/**
 * Converts TableToolsTable pagination state to Advisor API format.
 *
 * @param {PaginationState} [state] - Current table pagination state
 * @returns {SerializedPagination} Offset and limit pagination parameters
 */
export const paginationSerialiser = ({ perPage, page } = {}) => {
  if (perPage && page) {
    const offset = (page - 1) * perPage;
    return { offset, limit: perPage };
  }
  return {};
};

/**
 * @typedef {Object} SortState
 * @property {number} [index] - Column index currently sorted
 * @property {'asc'|'desc'} [direction] - Sort direction
 */

/**
 * @typedef {Object} SortableColumn
 * @property {string} [sortable] - Backend field name used for sorting
 */

/**
 * Converts TableToolsTable sort state to Advisor API format.
 * Prepends '-' for descending sort order.
 *
 * @param {SortState} [sortState] - Current sort state
 * @param {SortableColumn[]} [columns] - Table columns array with sortable property
 * @returns {string|undefined} Sorted field name (e.g., "-description" or "description")
 */
export const sortSerialiser = ({ index, direction } = {}, columns) => {
  return (
    columns?.[index]?.sortable &&
    `${direction === 'desc' ? '-' : ''}${columns[index].sortable}`
  );
};

/**
 * @typedef {Object} FilterConfig
 * @property {string} [id] - Filter unique identifier
 * @property {string} [label] - Display label
 * @property {string} [filterAttribute] - Target attribute or query parameter name
 * @property {string} [type] - Filter type ('text' | 'checkbox' | 'radio')
 * @property {(value: any, filterConfig: FilterConfig, currentParams: Record<string, any>) => Record<string, any>} [filterSerialiser] - Custom filter serializer
 */

/**
 * Converts TableToolsTable filter state to Advisor API format using per-filter serializers.
 *
 * TableToolsTable converts filter labels to IDs using lowercase and kebab-case:
 * - "Name" -> "name"
 * - "reboot required" -> "reboot-required"
 *
 * Our filter configs use snake_case IDs (e.g., "reboot_required"), so we normalize
 * kebab-case to snake_case for matching.
 *
 * @param {Record<string, any>} [state] - Filter state from table (e.g., { "reboot-required": ["true"] })
 * @param {FilterConfig[]} [filters=[]] - Filter configurations with optional filterSerialiser functions
 * @returns {Record<string, any>} API-compatible filter parameters
 */
export const filtersSerialiser = (state, filters = []) => {
  return Object.entries(state || {}).reduce((params, [filterId, value]) => {
    const normalizedFilterId = filterId.replace(/-/g, '_');

    const filterConfig = filters?.find((f) => {
      const labelKebab = f.label?.toLowerCase().replace(/\s+/g, '-');
      const labelSnake = f.label?.toLowerCase().replace(/\s+/g, '_');
      return (
        f.id === filterId ||
        f.id === normalizedFilterId ||
        f.label?.toLowerCase() === filterId ||
        labelKebab === filterId ||
        labelSnake === normalizedFilterId ||
        f.filterAttribute === filterId ||
        f.filterAttribute === normalizedFilterId
      );
    });

    if (!filterConfig) return params;

    // Use per-filter serializer if available
    if (filterConfig.filterSerialiser) {
      return {
        ...params,
        ...filterConfig.filterSerialiser(value, filterConfig, params),
      };
    }

    // Fallback to generic serialization
    switch (filterConfig.type) {
      case 'text':
        params[filterConfig.filterAttribute] = Array.isArray(value)
          ? value[0]
          : value;
        break;
      case 'checkbox':
        params[filterConfig.filterAttribute] = Array.isArray(value)
          ? value
          : [value];
        break;
      case 'radio':
        params[filterConfig.filterAttribute] = Array.isArray(value)
          ? value[0]
          : value;
        break;
      default:
        params[filterConfig.filterAttribute] = value;
    }

    return params;
  }, {});
};

/**
 * Converts table filter parameters to snake_case query format for the backend export endpoint.
 * Joins array values with commas and converts camelCase keys to snake_case.
 *
 * @param {Record<string, any>} [params={}] - Table filter params (e.g., { ruleStatus: 'enabled', totalRisk: ['4', '3'] })
 * @returns {Record<string, string|number|boolean>} Backend-compatible query params (e.g., { rule_status: 'enabled', total_risk: '4,3' })
 */
export const toExportParams = (params = {}) =>
  Object.entries(params).reduce((acc, [key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      acc[snakeCase(key)] = Array.isArray(val) ? val.join(',') : val;
    }
    return acc;
  }, {});
