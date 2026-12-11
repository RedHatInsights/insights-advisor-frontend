import { createApi } from '@reduxjs/toolkit/query/react';
import { createAdvisorBaseQuery } from '../Utilities/createAdvisorBaseQuery';
import { BASE_URL } from '../AppConstants';

/**
 * @typedef {Object} RecsQueryOptions
 * @property {Record<string, any>} [params] - Query parameters (impacting, rule_status, tags, etc.)
 * @property {Record<string, any>} [headers] - Optional request headers
 */

/**
 * @typedef {Object} RecQueryOptions
 * @property {string} ruleId - Unique rule identifier or slug (e.g., 'advisor_rule_name|ERROR_KEY')
 * @property {Record<string, any>} [params] - Optional query parameters
 */

/**
 * @typedef {Object} RecSystemsQueryOptions
 * @property {string} ruleId - Unique rule identifier or slug
 * @property {Record<string, any>} [params] - Query parameters for system list pagination, sorting, and filters
 */

/**
 * RTK Query API service slice for Red Hat Insights Advisor Recommendations (rules).
 * Provides endpoints to fetch rule lists, single rule details, and impacted systems per rule.
 */
export const Recs = createApi({
  reducerPath: 'recs',
  baseQuery: createAdvisorBaseQuery({ baseUrl: BASE_URL }),
  keepUnusedDataFor: 5,
  endpoints: (build) => ({
    getRecs: build.query({
      query: (options) => ({
        url: `/rule/`,
        ...options,
      }),
    }),
    getRec: build.query({
      query: (options) => {
        const ruleId = encodeURI(options.ruleId);
        return {
          url: `/rule/${ruleId}/`,
          ...options,
          ruleId,
        };
      },
    }),
    getRecSystems: build.query({
      query: (options) => ({
        url: `/rule/${encodeURI(options.ruleId)}/systems/`,
        ...options,
      }),
    }),
  }),
});

/**
 * RTK Query hook to fetch the recommendations list.
 * @type {import('@reduxjs/toolkit/query/react').UseQuery<RecsQueryOptions>}
 */
export const useGetRecsQuery = Recs.useGetRecsQuery;

/**
 * RTK Query hook to fetch a single recommendation rule by ID.
 * @type {import('@reduxjs/toolkit/query/react').UseQuery<RecQueryOptions>}
 */
export const useGetRecQuery = Recs.useGetRecQuery;

/**
 * RTK Query hook to fetch systems impacted by a specific recommendation rule.
 * @type {import('@reduxjs/toolkit/query/react').UseQuery<RecSystemsQueryOptions>}
 */
export const useGetRecSystemsQuery = Recs.useGetRecSystemsQuery;
