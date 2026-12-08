import { useState, useCallback } from 'react';

/**
 * Hook for managing disable rule modal state and interactions.
 */
const useDisableRuleModal = (reload, onRuleChange, refetch) => {
  const [disableRuleModal, setDisableRuleModal] = useState({
    isOpen: false,
    rule: null,
  });

  const handleDisableClick = useCallback(({ rule_id, rule_status }) => {
    setDisableRuleModal({
      isOpen: true,
      rule: { rule_id, rule_status },
    });
  }, []);

  const handleModalToggle = useCallback((isOpen) => {
    setDisableRuleModal((prev) => ({ ...prev, isOpen }));
  }, []);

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
