import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RulesTable from './RulesTable';

let mockSetFilter = jest.fn();

jest.mock('./RuleDetailsWrapper', () => {
  return function MockRuleDetailsWrapper() {
    return <div data-testid="rule-details-wrapper-mock" />;
  };
});

jest.mock('../AdvisorTable/AdvisorTable', () => {
  const PropTypes = require('prop-types');
  const MockAdvisorTable = ({ defaults }) => {
    const EmptyStateComponent = defaults?.options?.EmptyState;
    return (
      <div data-testid="advisor-table-mock">
        {EmptyStateComponent && <EmptyStateComponent />}
      </div>
    );
  };
  MockAdvisorTable.propTypes = {
    defaults: PropTypes.shape({
      options: PropTypes.shape({
        EmptyState: PropTypes.elementType,
      }),
    }),
  };
  return MockAdvisorTable;
});

jest.mock('./Components/EmptyState', () => {
  const PropTypes = require('prop-types');
  const MockEmptyState = ({ toggleRulesDisabled }) => {
    return (
      <div data-testid="rules-empty-state-mock">
        <button
          data-testid="toggle-disabled-btn"
          onClick={() => toggleRulesDisabled('disabled')}
        >
          Toggle Disabled
        </button>
      </div>
    );
  };
  MockEmptyState.propTypes = {
    toggleRulesDisabled: PropTypes.func,
  };
  return MockEmptyState;
});

jest.mock('bastilian-tabletools', () => {
  const React = require('react');
  const PropTypes = require('prop-types');
  const TableStateProvider = ({ children }) => <>{children}</>;
  TableStateProvider.propTypes = { children: PropTypes.node };
  const QueryProviderWithUtilities = ({ children }) => <>{children}</>;
  QueryProviderWithUtilities.propTypes = { children: PropTypes.node };

  return {
    TableStateProvider,
    QueryProviderWithUtilities,
    useStateCallbacks: () => ({
      current: { setFilter: mockSetFilter, reload: jest.fn() },
    }),
  };
});

jest.mock('../../Services/hooks/useRecsQuery', () => () => ({
  data: { data: [], meta: { total: 0 } },
  loading: false,
  refetch: jest.fn(),
  exporter: jest.fn(),
}));

jest.mock('../../Utilities/hooks/useAdvisorReduxFilters', () => () => ({
  additionalParams: {},
}));

jest.mock('../../Utilities/hooks/useDisableRuleModal', () => () => ({
  disableRuleModal: { isOpen: false },
  handleDisableClick: jest.fn(),
  handleModalToggle: jest.fn(),
  handleAfterDisable: jest.fn(),
}));

jest.mock('../../Utilities/hooks/useRulesTableActions', () => () => ({
  actionResolver: jest.fn(),
}));

jest.mock('../../Utilities/Hooks', () => ({
  useFeatureFlag: () => false,
}));

describe('RulesTable Component', () => {
  beforeEach(() => {
    mockSetFilter = jest.fn();
  });

  it('renders AdvisorTable and handles RulesEmptyState toggleRulesDisabled callback', () => {
    render(<RulesTable isTabActive={true} />);

    expect(screen.getByTestId('advisor-table-mock')).toBeInTheDocument();
    expect(screen.getByTestId('rules-empty-state-mock')).toBeInTheDocument();

    const toggleBtn = screen.getByTestId('toggle-disabled-btn');
    fireEvent.click(toggleBtn);

    expect(mockSetFilter).toHaveBeenCalledWith('status', ['disabled']);
  });
});
