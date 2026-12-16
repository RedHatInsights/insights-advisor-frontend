import instance from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import Qs from 'qs';

/**
 * @typedef {Object} CreateAdvisorBaseQueryOptions
 * @property {string} [baseUrl=''] - Default base URL for API requests
 */

/**
 * @typedef {Object} AdvisorBaseQueryArgs
 * @property {string} [url] - Endpoint path or URL with optional existing query string
 * @property {Record<string, string>} [headers] - Optional custom HTTP headers
 * @property {any} [options] - Payload data for mutating methods or query parameters for GET-like methods
 * @property {string|Record<string, any>} [search] - Additional search parameters to append
 * @property {string} [method='get'] - HTTP method (e.g. 'get', 'post', 'put', 'delete')
 * @property {string} [customBasePath] - Base path override
 * @property {string} [inventoryBasePath] - Base path override for inventory endpoints
 * @property {any} [data] - Request body data
 * @property {Record<string, any>} [params] - Query string parameters
 */

/**
 * @typedef {Object} AdvisorBaseQuerySuccess
 * @property {any} data - Axios response data unwrapped
 */

/**
 * @typedef {Object} AdvisorBaseQueryFailure
 * @property {{ status?: number, data?: any }} error - Error status and error payload
 */

/**
 * @typedef {AdvisorBaseQuerySuccess | AdvisorBaseQueryFailure} AdvisorBaseQueryResult
 */

/**
 * Creates an RTK Query baseQuery function configured with platform axios interceptors,
 * custom base path overrides, query string concatenation, and repeat-format qs parameter serialization.
 *
 * @param {CreateAdvisorBaseQueryOptions} [options={}] - Base query options
 * @returns {(args: AdvisorBaseQueryArgs|string) => Promise<AdvisorBaseQueryResult>} RTK Query baseQuery function
 */
export const createAdvisorBaseQuery = ({
  baseUrl: defaultBaseUrl = '',
} = {}) => {
  return async (args) => {
    const queryArgs = typeof args === 'string' ? { url: args } : args;
    const processedArgs =
      typeof queryArgs === 'object' && queryArgs !== null ? queryArgs : {};
    const {
      url: argUrl,
      headers: argHeaders,
      options: argOptions,
      search: argSearch,
      method: argMethod = 'get',
      customBasePath: argCustomBasePath,
      inventoryBasePath: argInventoryBasePath,
      data,
      params,
      ...remainingParams
    } = processedArgs;

    const baseUrlToUse =
      argCustomBasePath || argInventoryBasePath || defaultBaseUrl;

    const [urlPath, existingQueryString] = (argUrl || '').split('?', 2);
    const allParams = new URLSearchParams(existingQueryString);

    if (argSearch) {
      new URLSearchParams(argSearch).forEach((value, key) => {
        allParams.set(key, value);
      });
    }

    if (Object.keys(remainingParams).length > 0) {
      new URLSearchParams(remainingParams).forEach((value, key) => {
        allParams.set(key, value);
      });
    }

    const finalSearchString = allParams.toString();
    const fullUrl = `${baseUrlToUse}${urlPath}${finalSearchString ? `?${finalSearchString}` : ''}`;

    try {
      const isGetLikeMethod = ['get', 'delete', 'head', 'options'].includes(
        argMethod.toLowerCase(),
      );
      const result = await instance({
        url: fullUrl,
        method: argMethod,
        data: data || (!isGetLikeMethod && argOptions) || undefined,
        params: params || (isGetLikeMethod && argOptions) || undefined,
        headers: argHeaders,
        paramsSerializer: (params) =>
          Qs.stringify(params, { arrayFormat: 'repeat' }),
      });

      return { data: result };
    } catch (axiosError) {
      const err = axiosError;
      return {
        error: {
          status: err.response?.status,
          data: err.response?.data,
        },
      };
    }
  };
};
