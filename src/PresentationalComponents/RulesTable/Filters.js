import { FILTER_CATEGORIES } from '../../AppConstants';

const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1);

/**
 * @typedef {Object} FilterCategoryConfig
 * @property {string} title - Human-readable category title
 * @property {string} urlParam - URL parameter name for the category
 * @property {Array<{ label: string, value: string|number }>} values - Available filter options
 */

/**
 * @typedef {Object} TableFilterItem
 * @property {string} type - Filter input type ('text' | 'checkbox' | 'radio')
 * @property {string} label - Display label in filter dropdown
 * @property {string} filterAttribute - Target attribute key
 * @property {string} id - Filter unique ID
 * @property {string} urlParam - URL query parameter name
 * @property {string} [placeholder] - Placeholder text for text input
 * @property {Array<{ label: string, value: string|number }>} [items] - Selectable options
 * @property {(value: any) => Record<string, any>} filterSerialiser - Serializer converting selection to API query parameters
 */

/**
 * Factory for multi-value checkbox filters (total_risk, res_risk, impact, likelihood, category).
 * Sends array of selected values as the API param when non-empty.
 *
 * @param {FilterCategoryConfig} fc - Category configuration from FILTER_CATEGORIES
 * @param {string} apiParam - Backend query parameter key name
 * @returns {TableFilterItem} Filter definition object for tabletools
 */
const createMultiValueFilter = (fc, apiParam) => ({
  type: 'checkbox',
  label: capitalize(fc.title),
  filterAttribute: fc.urlParam,
  id: fc.urlParam,
  urlParam: fc.urlParam,
  items: fc.values,
  filterSerialiser: (value) => {
    const values = Array.isArray(value) ? value : [];
    return values.length > 0 ? { [apiParam]: values } : {};
  },
});

/**
 * Factory for boolean checkbox filters (incident, has_playbook, reboot).
 * When exactly one option is selected, sends it as the API param.
 * When both are selected (or none), sends no filter — "both selected = no filter".
 *
 * @param {FilterCategoryConfig} fc - Category configuration from FILTER_CATEGORIES
 * @param {string} apiParam - Backend query parameter key name
 * @returns {TableFilterItem} Filter definition object for tabletools
 */
const createBooleanFilter = (fc, apiParam) => ({
  type: 'checkbox',
  label: capitalize(fc.title),
  filterAttribute: fc.urlParam,
  id: fc.urlParam,
  urlParam: fc.urlParam,
  items: fc.values,
  filterSerialiser: (value) => {
    const values = Array.isArray(value) ? value : [];
    return values.length === 1 ? { [apiParam]: values[0] } : {};
  },
});

export const textFilter = {
  type: 'text',
  label: 'Name',
  filterAttribute: 'text',
  id: 'text',
  urlParam: 'text',
  placeholder: 'Filter by name',
  filterSerialiser: (value) => {
    const textValue = Array.isArray(value) ? value[0] : value;
    return textValue ? { text: textValue } : {};
  },
};

export const totalRiskFilter = createMultiValueFilter(
  FILTER_CATEGORIES.total_risk,
  'totalRisk',
);

export const resolutionRiskFilter = createMultiValueFilter(
  FILTER_CATEGORIES.res_risk,
  'resRisk',
);

export const impactFilter = createMultiValueFilter(
  FILTER_CATEGORIES.impact,
  'impact',
);

export const likelihoodFilter = createMultiValueFilter(
  FILTER_CATEGORIES.likelihood,
  'likelihood',
);

export const categoryFilter = createMultiValueFilter(
  FILTER_CATEGORIES.category,
  'category',
);

export const incidentFilter = createBooleanFilter(
  FILTER_CATEGORIES.incident,
  'incident',
);

export const playbookFilter = createBooleanFilter(
  FILTER_CATEGORIES.has_playbook,
  'hasPlaybook',
);

export const rebootFilter = createBooleanFilter(
  FILTER_CATEGORIES.reboot,
  'reboot',
);

export const ruleStatusFilter = {
  type: 'checkbox',
  label: capitalize(FILTER_CATEGORIES.rule_status.title),
  filterAttribute: FILTER_CATEGORIES.rule_status.urlParam,
  id: FILTER_CATEGORIES.rule_status.urlParam,
  urlParam: FILTER_CATEGORIES.rule_status.urlParam,
  items: FILTER_CATEGORIES.rule_status.values,
  filterSerialiser: (value) => {
    const values = Array.isArray(value) ? value : [];
    return values.length > 0 ? { ruleStatus: values[0] } : {};
  },
};

export const impactingFilter = {
  type: 'checkbox',
  label: 'Systems impacted',
  filterAttribute: 'impacting',
  id: 'impacting',
  urlParam: 'impacting',
  items: [
    { label: '1 or more', value: 'true' },
    { label: 'None', value: 'false' },
  ],
  filterSerialiser: (value) => {
    const values = Array.isArray(value) ? value : [];
    return values.length > 0 ? { impacting: values[0] } : {};
  },
};

export const workloadFilter = {
  type: 'checkbox',
  label: capitalize(FILTER_CATEGORIES.workload.title),
  filterAttribute: FILTER_CATEGORIES.workload.urlParam,
  id: FILTER_CATEGORIES.workload.urlParam,
  urlParam: FILTER_CATEGORIES.workload.urlParam,
  items: FILTER_CATEGORIES.workload.values,
  filterSerialiser: (value) => {
    const values = Array.isArray(value) ? value : [];
    return values.length > 0 ? { workload: values } : {};
  },
};

export default [
  textFilter,
  totalRiskFilter,
  resolutionRiskFilter,
  impactFilter,
  likelihoodFilter,
  categoryFilter,
  incidentFilter,
  playbookFilter,
  rebootFilter,
  ruleStatusFilter,
  workloadFilter,
  impactingFilter,
];
