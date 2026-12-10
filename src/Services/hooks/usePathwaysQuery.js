import useTableToolsQuery from '../../Utilities/hooks/useTableToolsQuery';

/**
 * Convert params to the format expected by pathwayList
 * insights-client pathwayList expects an object as the first parameter
 */
export const convertToArray = (params) => [params];

/**
 * Hook to fetch pathways data integrated with table state.
 */
const usePathwaysQuery = (options) =>
  useTableToolsQuery('pathwayList', { ...options, convertToArray });

export default usePathwaysQuery;
