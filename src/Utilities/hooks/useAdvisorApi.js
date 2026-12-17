import { useContext, useMemo, useEffect } from 'react';
import { APIFactory } from '@redhat-cloud-services/javascript-clients-shared';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import * as insightsApi from '@redhat-cloud-services/insights-client';
import { EnvironmentContext } from '../../App';
import { BASE_URL } from '../../AppConstants';

/**
 * Derives the path prefix that has to be prepended to the hardcoded
 * insights-client paths (which all start with `/api/insights/v1`).
 *
 * In the console `envContext.BASE_URL` is `/api/insights/v1`, so the prefix is
 * empty. On IOP (chromeless/Satellite) it is `/insights_cloud/api/insights/v1`,
 * so the prefix is `/insights_cloud`.
 *
 * @param   {string} [baseUrl] `envContext.BASE_URL`
 *
 * @returns {string}           Prefix to prepend, empty string for the console
 *
 * @category Advisor
 * @subcategory Hooks
 */
export const basePathPrefix = (baseUrl) => {
  if (!baseUrl) {
    return '';
  }

  const index = baseUrl.indexOf(BASE_URL);

  // Unknown shape, don't guess and keep the console (no prefix) behaviour
  return index > 0 ? baseUrl.slice(0, index) : '';
};

/**
 * Hook to get an Advisor javascript-client or specific endpoint function
 *
 * @param   {string}          [endpoint] String of the javascript-clients export for the needed endpoint
 *
 * @returns {object|Function}            Advisor javascript-client or specific endpoint function
 *
 * @category Advisor
 * @subcategory Hooks
 *
 * @example
 * // Get full API instance
 * const api = useAdvisorApi();
 * await api.pathway({ limit: 100 });
 *
 * @example
 * // Get specific endpoint
 * const pathwayEndpoint = useAdvisorApi('pathway');
 * await pathwayEndpoint({ limit: 100 });
 */
const useAdvisorApi = (endpoint) => {
  const axios = useAxiosWithPlatformInterceptors();
  const envContext = useContext(EnvironmentContext);
  const prefix = basePathPrefix(envContext?.BASE_URL);

  const apiEndpoint = useMemo(() => {
    // insights-client has full paths hardcoded (e.g., "/api/insights/v1/pathway/")
    // BaseAPI concatenates: (this.basePath || basePath) + path
    // We need basePath to resolve to empty string in concatenation
    // Passing window.location.origin as a hack since paths are absolute.
    // On IOP the requests have to be prefixed (e.g. "/insights_cloud"), which
    // is derived from the environment's BASE_URL to keep AppConstants the
    // single source of truth.
    const apiInstance = APIFactory(
      `${window.location.origin}${prefix}`,
      insightsApi,
      {
        axios,
      },
    );
    return endpoint ? apiInstance[endpoint] : apiInstance;
  }, [axios, endpoint, prefix]);

  useEffect(() => {
    if (endpoint && !apiEndpoint) {
      console.warn('Available endpoints:', Object.keys(insightsApi));
      throw new Error(`Endpoint ${endpoint} does not exist!`);
    }
  }, [endpoint, apiEndpoint]);

  return apiEndpoint;
};

export default useAdvisorApi;
