import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import {
  useFlag,
  useFlagsStatus,
  useVariant,
} from '@unleash/proxy-client-react';
import useChrome from '@redhat-cloud-services/frontend-components/useChrome';
import {
  BASE_URL,
  PERMISSIONS,
  IOP_ENVIRONMENT_CONTEXT,
} from '../AppConstants';

export const useFeatureFlag = (flag) => {
  const { flagsReady } = useFlagsStatus();
  const isFlagEnabled = useFlag(flag);
  return flagsReady ? isFlagEnabled : false;
};

export const useFeatureVariant = (flag) => {
  const { flagsReady } = useFlagsStatus();
  const variant = useVariant(flag);

  const isEnabled = flagsReady ? variant.enabled : false;

  let payload;
  if (flagsReady && variant.payload) {
    try {
      payload = JSON.parse(variant.payload.value);
    } catch {
      payload = undefined;
    }
  }

  return {
    isEnabled,
    body: payload?.body,
    variant: payload?.variant,
    title: payload?.title,
  };
};

export const matchPermissions = (permissionA, permissionB) => {
  const segmentsA = permissionA.split(':');
  const segmentsB = permissionB.split(':');

  if (segmentsA.length !== segmentsB.length) {
    return false;
  }

  return segmentsA.every(
    (segmentA, index) =>
      segmentA === segmentsB[index] ||
      segmentA === '*' ||
      segmentsB[index] === '*',
  );
};

/**
 * Checks whether user has particular permissions from Red Hat Insights Chrome.
 *
 * @param {string[]} requestedPerms - Array of strings each representing a permission (defined in constants.js > PERMISSIONS)
 * @param {string} [app='advisor'] - Application name to query permissions for
 * @returns {[boolean[], boolean]} Tuple where:
 *   - First element is an array of booleans corresponding to each requested permission
 *   - Second element is a boolean indicating whether permissions are still loading
 */
export const useRbac = (requestedPerms, app = 'advisor') => {
  const [allPerms, setAllPerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const chrome = useChrome();

  useEffect(() => {
    let isCurrent = true;
    setLoading(true);
    const permissionsFunc =
      chrome?.getUserPermissions || chrome?.auth?.getUserPermissions;
    permissionsFunc?.(app)
      ?.then((permissions) => {
        if (isCurrent) {
          setAllPerms(permissions);
          setLoading(false);
        }
      })
      ?.catch(() => {
        if (isCurrent) {
          setAllPerms([]);
          setLoading(false);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [app, chrome?.getUserPermissions, chrome?.auth?.getUserPermissions]);

  if (loading) {
    return [requestedPerms.map(() => []), true];
  }
  return [
    requestedPerms.map((requestedPermission) =>
      allPerms?.some((item) =>
        matchPermissions(item.permission, requestedPermission),
      ),
    ),
    false,
  ];
};

export const useHccEnvironmentContext = () => {
  const chrome = useChrome();

  const [[canExport, canDisableRec, canViewRecs], isRbacLoading] = useRbac([
    PERMISSIONS.export,
    PERMISSIONS.disableRec,
    PERMISSIONS.viewRecs,
  ]);

  return useMemo(
    () => ({
      isLoading: isRbacLoading,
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
      isRbacLoading,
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

export const useIopEnvironmentContext = () => {
  const [[canDisableRec, canViewRecs], isRbacLoading] = useRbac([
    PERMISSIONS.disableRec,
    PERMISSIONS.viewRecs,
  ]);

  return useMemo(
    () => ({
      ...IOP_ENVIRONMENT_CONTEXT,
      isLoading: isRbacLoading,
      isDisableRecEnabled: canDisableRec,
      isAllowedToViewRec: canViewRecs,
    }),
    [canDisableRec, canViewRecs, isRbacLoading],
  );
};

/**
 * Hook to coordinate overview dashboard refetching when rules change.
 *
 * @returns {{
 *   handleOverviewRefetchReady: (refetchFn: Function) => void,
 *   handleRuleChange: () => void
 * }} Object containing:
 * - `handleOverviewRefetchReady`: Callback to register the overview refetch function
 * - `handleRuleChange`: Callback to trigger overview refetch after a rule changes
 */
export const useOverviewRefetchOnRuleChange = () => {
  const overviewRefetchRef = useRef(null);

  const handleOverviewRefetchReady = useCallback((refetchFn) => {
    overviewRefetchRef.current = refetchFn;
  }, []);

  const handleRuleChange = useCallback(() => {
    overviewRefetchRef.current?.();
  }, []);

  return { handleOverviewRefetchReady, handleRuleChange };
};
