import { useMemo, useEffect } from 'react';
import { APIFactory } from '@redhat-cloud-services/javascript-clients-shared';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import * as insightsApi from '@redhat-cloud-services/insights-client';

/**
 * Returns an Advisor insights-client instance or specific endpoint method.
 */
const useAdvisorApi = (endpoint) => {
  const axios = useAxiosWithPlatformInterceptors();

  const apiEndpoint = useMemo(() => {
    // insights-client paths are absolute; pass origin so BaseAPI resolves paths cleanly
    const apiInstance = APIFactory(window.location.origin, insightsApi, {
      axios,
    });
    return endpoint ? apiInstance[endpoint] : apiInstance;
  }, [axios, endpoint]);

  useEffect(() => {
    if (endpoint && !apiEndpoint) {
      console.warn('Available endpoints:', Object.keys(insightsApi));
      throw new Error(`Endpoint ${endpoint} does not exist!`);
    }
  }, [endpoint, apiEndpoint]);

  return apiEndpoint;
};

export default useAdvisorApi;
