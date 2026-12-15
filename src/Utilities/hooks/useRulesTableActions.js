import { useCallback, useContext } from 'react';
import { useStateCallbacks } from 'bastilian-tabletools';
import { useIntl } from 'react-intl';
import messages from '../../Messages';
import useEnableRule from './useEnableRule';
import { EnvironmentContext } from '../../App';

/**
 * Resolves row action items (enable/disable rule) for RulesTable.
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
