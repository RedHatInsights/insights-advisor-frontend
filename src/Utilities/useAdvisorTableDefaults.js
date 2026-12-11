import { useMemo } from 'react';
import {
  paginationSerialiser,
  sortSerialiser,
  filtersSerialiser,
} from './tableSerializers';

/**
 * @typedef {Object} UseAdvisorTableDefaultsOptions
 * @property {{ index: number, direction: 'asc'|'desc' }} [sortBy] - Initial sort column and direction
 * @property {Array<Object>} [columns] - Column configurations used by the sort serializer
 * @property {Array<Object>} [filters] - Filter configurations used by the filter serializer
 */

/**
 * @typedef {Object} AdvisorTableDefaults
 * @property {{ pagination: Function, sort: (sortState: Object) => string|undefined, filters: (filterState: Object) => Record<string, any> }} serialisers - Table state serializers
 * @property {'compact'} variant - Table styling variant
 * @property {boolean} isStickyHeader - Whether table header sticks to top
 * @property {number} perPage - Default items per page
 * @property {{ index: number, direction: 'asc'|'desc' }} [sortBy] - Default sort configuration
 */

/**
 * Hook providing default options and serializers for bastilian-tabletools tables in Advisor.
 * Pre-configures pagination, column sorting, and filter serializers.
 *
 * @param {UseAdvisorTableDefaultsOptions} [options={}] - Table configuration options
 * @returns {AdvisorTableDefaults} Memoized defaults object for table options
 */
const useAdvisorTableDefaults = ({ sortBy, columns, filters } = {}) => {
  const defaults = useMemo(
    () => ({
      serialisers: {
        pagination: paginationSerialiser,
        sort: (sortState) => sortSerialiser(sortState, columns),
        filters: (filterState) => filtersSerialiser(filterState, filters),
      },
      variant: 'compact',
      isStickyHeader: true,
      perPage: 20,
      ...(sortBy ? { sortBy } : {}),
    }),
    [sortBy, columns, filters],
  );

  return defaults;
};

export default useAdvisorTableDefaults;
