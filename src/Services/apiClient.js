import { APIFactory } from '@redhat-cloud-services/javascript-clients-shared';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import * as insightsApi from '@redhat-cloud-services/insights-client';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';

/**
 * @typedef {Object} NormalizedResponse
 * @property {Array<any>} data - Array of record items
 * @property {{ count?: number, total?: number }} meta - Response metadata containing total item count
 */

/**
 * @typedef {Object} NestedQueryParams
 * @property {Record<string, any>} [pagination] - Pagination options (limit, offset)
 * @property {Record<string, any>} [filters] - Filter fields
 * @property {string} [sort] - Sort criteria
 */

/**
 * Helper to flatten nested params structure to match insights-client API.
 *
 * @param {NestedQueryParams} [params={}] - Params with pagination/filters/sort structure
 * @returns {Record<string, any>} Flattened parameters for insights-client
 */
const flattenParams = (params = {}) => {
  const { pagination, filters, sort, ...rest } = params;

  const flatParams = {
    ...pagination,
    ...filters,
    ...rest,
  };

  if (sort) {
    flatParams.sort = sort;
  }

  return flatParams;
};

/**
 * Normalize API response to consistent format.
 * Handles different response structures from axios interceptors and test environments.
 *
 * @param {any} response - Axios response object or unpacked response data
 * @returns {NormalizedResponse} Normalized object with data array and meta count
 */
const normalizeResponse = (response) => {
  if (!response) {
    return { data: [], meta: { count: 0 } };
  }

  if (Array.isArray(response)) {
    return {
      data: response,
      meta: { count: response.length },
    };
  }

  if (response.data?.data && response.data?.meta) {
    return response.data;
  }

  if (Array.isArray(response.data) && response.meta) {
    return {
      data: response.data,
      meta: response.meta,
    };
  }

  if (Array.isArray(response.data)) {
    return {
      data: response.data,
      meta: { count: response.data.length },
    };
  }

  return response.data ?? response;
};

/**
 * Fetch pathways from the API.
 *
 * @param {import('axios').AxiosInstance} axios - Axios instance with platform interceptors
 * @param {Record<string, any>} [params={}] - Query parameters (offset, limit, sort, filters, etc.)
 * @returns {Promise<NormalizedResponse>} API response normalized to { data: [...], meta: { count: number } }
 */
export const fetchPathways = async (axios, params = {}) => {
  const api = APIFactory(window.location.origin, insightsApi, { axios });
  const flatParams = flattenParams(params);
  const response = await api.pathwayList(flatParams);
  return normalizeResponse(response);
};

/**
 * Fetch a single pathway by slug.
 *
 * @param {import('axios').AxiosInstance} axios - Axios instance with platform interceptors
 * @param {string} slug - Pathway slug
 * @param {Record<string, any>} [options={}] - Additional query parameters
 * @returns {Promise<any>} Pathway data object
 */
export const fetchPathway = async (axios, slug, options = {}) => {
  const api = APIFactory(window.location.origin, insightsApi, { axios });
  const response = await api.pathwayRetrieve({ slug, ...options });
  return response.data || response;
};

/**
 * Fetch topics from the API.
 *
 * @param {import('axios').AxiosInstance} axios - Axios instance with platform interceptors
 * @param {Record<string, any>} [options={}] - Query parameters
 * @returns {Promise<any[]>} Array of topics
 */
export const fetchTopics = async (axios, options = {}) => {
  const api = APIFactory(window.location.origin, insightsApi, { axios });

  // Map show_disabled to showDisabled (camelCase for client)
  const params = {
    ...options,
    showDisabled: options.show_disabled,
  };
  delete params.show_disabled;

  const response = await api.topicList(params);
  return response;
};

/**
 * Fetch a single topic by slug.
 *
 * @param {import('axios').AxiosInstance} axios - Axios instance with platform interceptors
 * @param {string} topicId - Topic slug/ID
 * @param {Record<string, any>} [options={}] - Additional query parameters
 * @returns {Promise<any>} Topic data object
 */
export const fetchTopic = async (axios, topicId, options = {}) => {
  const api = APIFactory(window.location.origin, insightsApi, { axios });
  const response = await api.topicRetrieve({ slug: topicId, ...options });
  return response.data || response;
};

/** Bound hook to fetch pathways. */
export const useFetchPathways = () => {
  const axios = useAxiosWithPlatformInterceptors();
  return useMemo(() => (params) => fetchPathways(axios, params), [axios]);
};

/** Bound hook to fetch a single pathway by slug. */
export const useFetchPathway = () => {
  const axios = useAxiosWithPlatformInterceptors();
  return useMemo(
    () => (slug, options) => fetchPathway(axios, slug, options),
    [axios],
  );
};

/** Bound hook to fetch topics. */
export const useFetchTopics = () => {
  const axios = useAxiosWithPlatformInterceptors();
  return useMemo(() => (options) => fetchTopics(axios, options), [axios]);
};

/** Bound hook to fetch a single topic by slug. */
export const useFetchTopic = () => {
  const axios = useAxiosWithPlatformInterceptors();
  return useMemo(
    () => (topicId, options) => fetchTopic(axios, topicId, options),
    [axios],
  );
};

/**
 * Fetch system reports for a specific inventory host ID.
 *
 * @param {import('axios').AxiosInstance} axios - Axios instance with platform interceptors
 * @param {string} inventoryId - Inventory UUID
 * @param {Record<string, any>} [options={}] - Query parameters
 * @returns {Promise<NormalizedResponse>} API response normalized to { data, meta }
 */
export const fetchSystemReports = async (axios, inventoryId, options = {}) => {
  const api = APIFactory(window.location.origin, insightsApi, { axios });
  const response = await api.systemReportsList({
    uuid: inventoryId,
    ...options,
  });
  return normalizeResponse(response);
};

/** Bound hook to fetch system reports for an inventory host. */
export const useFetchSystemReports = () => {
  const axios = useAxiosWithPlatformInterceptors();
  return useMemo(
    () => (inventoryId, options) =>
      fetchSystemReports(axios, inventoryId, options),
    [axios],
  );
};

/** TanStack Query hook to fetch a pathway by slug. */
export const usePathwayQuery = (slug, options = {}, queryOptions = {}) => {
  const fetchPathway = useFetchPathway();
  return useQuery({
    queryKey: ['pathway', slug, options],
    queryFn: () => fetchPathway(slug, options),
    enabled: Boolean(slug),
    ...queryOptions,
  });
};

/** TanStack Query hook to fetch a topic by slug. */
export const useTopicQuery = (topicId, options = {}, queryOptions = {}) => {
  const fetchTopic = useFetchTopic();
  return useQuery({
    queryKey: ['topic', topicId, options],
    queryFn: () => fetchTopic(topicId, options),
    enabled: Boolean(topicId),
    ...queryOptions,
  });
};

/** TanStack Query hook to fetch system reports by inventory ID. */
export const useSystemReportsQuery = (
  inventoryId,
  options = {},
  queryOptions = {},
) => {
  const fetchReports = useFetchSystemReports();
  return useQuery({
    queryKey: ['systemReports', inventoryId, options],
    queryFn: () => fetchReports(inventoryId, options),
    enabled: Boolean(inventoryId),
    ...queryOptions,
  });
};
