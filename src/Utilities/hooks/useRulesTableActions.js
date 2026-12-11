import { useCallback, useContext } from 'react';
import { useStateCallbacks } from 'bastilian-tabletools';
import { useIntl } from 'react-intl';
import messages from '../../Messages';
import useEnableRule from './useEnableRule';
import { EnvironmentContext } from '../../App';

/**
 * @typedef {Object} UseRulesTableActionsOptions
 * @property {Function} onDisableClick - Callback to open disable modal
 * @property {Function} [onRuleChange] - Callback invoked after successful rule changes
 * @property {Function} [refetch] - Function to refetch query data
 */

/**
 * Hook for RulesTable action resolver
 *
 * Provides actionResolver function for bastilian-tabletools
 * following the standard pattern from malware-detection-frontend
 *
 * Actions:
 * - Enable rule: DELETE /ack/{rule_id} - handled directly via useEnableRule
 * - Disable rule: Opens DisableRule modal via callback
 *
 * @param {UseRulesTableActionsOptions} options - Options containing callbacks and refetchers
 * @returns {{ actionResolver: (row: Object) => Array<Object> }} Action resolver function for table options
 */
const useRulesTableActions = ({ onDisableClick, onRuleChange, refetch }) => {
  const intl = useIntl();
  const envContext = useContext(EnvironmentContext);
  const {
    current: { reload },
  } = useStateCallbacks();
  const { enableRule } = useEnableRule();

  const handleEnableClick = useCallback(
    async ({ rule_id }) => {
      const result = await enableRule(rule_id);
      if (result.success) {
        reload();
        refetch?.();
        onRuleChange?.();
      }
    },
    [enableRule, reload, refetch, onRuleChange],
  );

  const actionResolver = useCallback(
    (rowData) => {
      if (envContext && envContext.isDisableRecEnabled === false) {
        return [];
      }

      const { item } = rowData;

      if (!item) {
        return [];
      }

      const { rule_status, rule_id } = item;

      // Only show actions for enabled/disabled rules
      if (rule_status !== 'enabled' && rule_status !== 'disabled') {
        return [];
      }

      return [
        rule_status === 'enabled'
          ? {
              title: intl.formatMessage(messages.disableRule),
              onClick: () => onDisableClick({ rule_id, rule_status }),
            }
          : {
              title: intl.formatMessage(messages.enableRule),
              onClick: () => handleEnableClick({ rule_id, rule_status }),
            },
      ];
    },
    [intl, envContext, onDisableClick, handleEnableClick],
  );

  return { actionResolver };
};

export default useRulesTableActions;
