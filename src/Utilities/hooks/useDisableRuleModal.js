import { useState, useCallback } from 'react';

/**
 * @typedef {Object} DisableRuleModalState
 * @property {boolean} isOpen - Whether the disable rule modal is open
 * @property {Object|null} rule - Target rule data to disable
 */

/**
 * @typedef {Object} UseDisableRuleModalReturn
 * @property {DisableRuleModalState} disableRuleModal - Modal state object
 * @property {(params: { rule_id: string, rule_status: string }) => void} handleDisableClick - Opens modal for rule
 * @property {(isOpen: boolean) => void} handleModalToggle - Toggles modal open/close state
 * @property {() => void} handleAfterDisable - Executes reload, refetch, and onRuleChange post-disable
 */

/**
 * Hook for managing disable rule modal state and interactions
 *
 * @param {Function} [reload] - Function to reload table data
 * @param {Function} [onRuleChange] - Optional callback when rule changes
 * @param {Function} [refetch] - Function to refetch query data
 * @returns {UseDisableRuleModalReturn} Modal state and handlers
 */
const useDisableRuleModal = (reload, onRuleChange, refetch) => {
  const [disableRuleModal, setDisableRuleModal] = useState({
    isOpen: false,
    rule: null,
  });

  /**
   * Opens the disable rule modal with the specified rule
   * @param {Object} params - Rule parameters
   * @param {string} params.rule_id - Rule ID
   * @param {string} params.rule_status - Rule status
   */
  const handleDisableClick = useCallback(({ rule_id, rule_status }) => {
    setDisableRuleModal({
      isOpen: true,
      rule: { rule_id, rule_status },
    });
  }, []);

  /**
   * Handles modal close by updating state
   * @param {boolean} isOpen - New open state
   */
  const handleModalToggle = useCallback((isOpen) => {
    setDisableRuleModal((prev) => ({ ...prev, isOpen }));
  }, []);

  /**
   * Handles post-disable actions: reload table, notify parent, close modal
   */
  const handleAfterDisable = useCallback(() => {
    reload?.();
    refetch?.();
    onRuleChange?.();
    setDisableRuleModal({ isOpen: false, rule: null });
  }, [reload, refetch, onRuleChange]);

  return {
    disableRuleModal,
    handleDisableClick,
    handleModalToggle,
    handleAfterDisable,
  };
};

export default useDisableRuleModal;
