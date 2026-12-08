import { useMemo } from 'react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import { BASE_URL } from '../AppConstants';
import { useKesselPermissions } from './usePermissionCheck';

/**
 * @typedef {Object} KesselEnvironmentContext
 * @property {boolean} isLoading - Whether permissions are loading
 * @property {boolean} isExportEnabled - Whether user has permission to export data
 * @property {boolean} isDisableRecEnabled - Whether user has permission to disable/enable recommendations
 * @property {boolean} isAllowedToViewRec - Whether user has permission to view recommendations
 * @property {boolean} displayGroupsTagsColumns - Feature flag to display groups and tags columns
 * @property {boolean} displayRuleRatings - Feature flag to display rule ratings
 * @property {boolean} displayRecPathways - Feature flag to display recommendation pathways
 * @property {boolean} displayExecReportLink - Feature flag to display executive report link
 * @property {boolean} displayDownloadPlaybookButton - Feature flag to display download playbook button
 * @property {boolean} changeRemediationButtonForIop - Feature flag for IOP remediation button
 * @property {boolean} loadChromeless - Whether chrome is loaded chromeless
 * @property {Function} updateDocumentTitle - Chrome helper to set document title
 * @property {Function} getUser - Chrome auth function returning current user
 * @property {Function} on - Chrome event listener registration
 * @property {Function} hideGlobalFilter - Chrome helper to hide global filter
 * @property {Function} mapGlobalFilter - Chrome helper to map global filter
 * @property {Function} globalFilterScope - Chrome global filter scope
 * @property {Function} requestPdf - Chrome helper to request PDF generation
 * @property {Function} isProd - Chrome environment helper
 * @property {string} BASE_URI - Base URI of current document
 * @property {string} BASE_URL - Advisor API base URL path
 * @property {string} UI_BASE - Base path for UI assets
 * @property {string} RULES_FETCH_URL - Endpoint URL for fetching rules
 * @property {string} STATS_SYSTEMS_FETCH_URL - Endpoint URL for fetching system statistics
 * @property {string} STATS_REPORTS_FETCH_URL - Endpoint URL for fetching report statistics
 * @property {string} STATS_OVERVIEW_FETCH_URL - Endpoint URL for fetching overview statistics
 * @property {string} SYSTEMS_FETCH_URL - Endpoint URL for fetching systems
 * @property {string} EDGE_DEVICE_BASE_URL - Base URL for edge devices API
 * @property {string} INVENTORY_BASE_URL - Base URL for inventory API
 * @property {string} REMEDIATIONS_BASE_URL - Base URL for remediations API
 */

/**
 * Builds the Advisor environment context for the Kessel-enabled runtime.
 * Derives the recommendation capability flags from {@link useKesselPermissions}
 * and combines them with Chrome helpers, feature toggles, and API base URLs into
 * a single memoized context object consumed by the shared Advisor components.
 *
 * @returns {KesselEnvironmentContext} Environment context including `isLoading`, the permission
 *   flags (`isExportEnabled`, `isDisableRecEnabled`, `isAllowedToViewRec`),
 *   feature display toggles, Chrome helpers, and API URLs.
 */
export const useKesselEnvironmentContext = () => {
  const chrome = useChrome();

  const [canExport, canDisableRec, canViewRecs, isKesselLoading] =
    useKesselPermissions();

  return useMemo(
    () => ({
      isLoading: isKesselLoading,
      isExportEnabled: canExport,
      isDisableRecEnabled: canDisableRec,
      isAllowedToViewRec: canViewRecs,
      displayGroupsTagsColumns: true,
      displayRuleRatings: true,
      displayRecPathways: true,
      displayExecReportLink: true,
      displayDownloadPlaybookButton: false,
      changeRemediationButtonForIop: false,
      loadChromeless: false,
      updateDocumentTitle: chrome.updateDocumentTitle,
      getUser: chrome.auth.getUser,
      on: chrome.on,
      hideGlobalFilter: chrome.hideGlobalFilter,
      mapGlobalFilter: chrome.mapGlobalFilter,
      globalFilterScope: chrome.globalFilterScope,
      requestPdf: chrome.requestPdf,
      isProd: chrome.isProd,
      BASE_URI: document.baseURI,
      BASE_URL: '/api/insights/v1',
      UI_BASE: './insights',
      RULES_FETCH_URL: `${BASE_URL}/rule/`,
      STATS_SYSTEMS_FETCH_URL: `${BASE_URL}/stats/systems/`,
      STATS_REPORTS_FETCH_URL: `${BASE_URL}/stats/reports/`,
      STATS_OVERVIEW_FETCH_URL: `${BASE_URL}/stats/overview/`,
      SYSTEMS_FETCH_URL: `${BASE_URL}/system/`,
      EDGE_DEVICE_BASE_URL: '/api/edge/v1',
      INVENTORY_BASE_URL: '/api/inventory/v1',
      REMEDIATIONS_BASE_URL: '/api/remediations/v1',
    }),
    [
      isKesselLoading,
      canExport,
      canDisableRec,
      canViewRecs,
      chrome.updateDocumentTitle,
      chrome.auth.getUser,
      chrome.on,
      chrome.hideGlobalFilter,
      chrome.mapGlobalFilter,
      chrome.globalFilterScope,
      chrome.requestPdf,
      chrome.isProd,
    ],
  );
};
