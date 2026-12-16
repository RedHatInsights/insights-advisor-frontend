import Qs from 'qs';

/**
 * Keys that `@redhat-cloud-services/insights-client` does not accept as named
 * parameters and therefore silently drops. They have to be tunneled through
 * `options.params` instead so axios appends them to the query string.
 *
 * @param {string} key - Param key
 * @returns {boolean} True when the key has to be tunneled via `options.params`
 */
const isTunneledKey = (key) =>
  key.startsWith('filter[system_profile]') ||
  key.startsWith('filterSystemProfile');

/**
 * @param {any} value - Param value
 * @returns {boolean} True when the value is worth sending to the API
 */
const hasValue = (value) =>
  value !== undefined &&
  value !== null &&
  (!Array.isArray(value) || value.length > 0);

/**
 * Convert table query params to the argument array expected by the generated
 * `insights-client` endpoints (`ruleList`, `pathwayList`, ...).
 *
 * The generated clients destructure only a whitelist of named parameters and
 * silently drop anything else - including the bracketed
 * `filter[system_profile][...]` keys produced by `workloadQueryBuilder` and the
 * `workload` param. Those keys are therefore moved into `options.params`, which
 * axios merges into the request query string, together with a
 * `paramsSerializer` that repeats array values (`workload=sap&workload=ansible`)
 * as the Advisor API expects.
 *
 * @param {Record<string, any>} [params={}] - Table query parameters
 * @returns {Array<Record<string, any>>} Array containing the configured params object
 */
export const convertParamsToArray = (params = {}) => {
  const { options = {}, workload, ...rest } = params;
  const extraParams = {};

  if (hasValue(workload)) {
    extraParams.workload = workload;
  }

  Object.keys(rest).forEach((key) => {
    if (isTunneledKey(key) && hasValue(rest[key])) {
      extraParams[key] = rest[key];
    }
  });

  const hasExtra = Object.keys(extraParams).length > 0;

  return [
    {
      ...rest,
      options: {
        ...options,
        ...(hasExtra
          ? {
              params: {
                ...(options.params || {}),
                ...extraParams,
              },
              paramsSerializer: (p) =>
                Qs.stringify(p, { arrayFormat: 'repeat' }),
            }
          : {}),
      },
    },
  ];
};

export default convertParamsToArray;
