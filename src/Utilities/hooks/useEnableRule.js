import { useCallback, useContext } from 'react';
import { useIntl } from 'react-intl';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { useAddNotification } from '@redhat-cloud-services/frontend-components-notifications/';
import { BASE_URL } from '../../AppConstants';
import { EnvironmentContext } from '../../App';
import { getCsrfTokenHeader } from '../../PresentationalComponents/helper';
import messages from '../../Messages';

/**
 * @typedef {Object} EnableRuleResult
 * @property {boolean} success - True if acknowledgment was deleted and rule re-enabled successfully
 * @property {any} [error] - Error object if re-enabling failed
 */

/**
 * @typedef {Object} UseEnableRuleReturn
 * @property {(rule_id: string) => Promise<EnableRuleResult>} enableRule - Async function to re-enable a disabled rule
 */

/**
 * Hook for enabling a rule.
 *
 * Makes DELETE request to `/ack/{rule_id}` to remove the acknowledgment
 * and re-enable the rule. Shows success/error platform notifications.
 *
 * @returns {UseEnableRuleReturn} Object containing the async enableRule function
 */
const useEnableRule = () => {
  const intl = useIntl();
  const axios = useAxiosWithPlatformInterceptors();
  const addNotification = useAddNotification();
  const envContext = useContext(EnvironmentContext);
  // IOP serves the API under `/insights_cloud`, the console under `/api`
  const baseUrl = envContext?.BASE_URL ?? BASE_URL;

  const enableRule = useCallback(
    async (rule_id) => {
      try {
        await axios.delete(`${baseUrl}/ack/${encodeURI(rule_id)}/`, {
          headers: getCsrfTokenHeader(),
        });

        addNotification({
          variant: 'success',
          timeout: true,
          dismissable: true,
          title: intl.formatMessage(messages.recSuccessfullyEnabled),
        });

        return { success: true };
      } catch (error) {
        addNotification({
          variant: 'danger',
          dismissable: true,
          title: intl.formatMessage(messages.error),
          description: `${error}`,
        });

        return { success: false, error };
      }
    },
    [axios, addNotification, intl, baseUrl],
  );

  return { enableRule };
};

export default useEnableRule;
