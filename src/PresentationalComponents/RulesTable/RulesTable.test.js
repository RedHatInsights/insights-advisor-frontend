import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import RulesTable from './RulesTable';

let mockSetFilter = jest.fn();
let mockClearFilters = jest.fn();
let mockRecsQueryResult = {
  data: { data: [], meta: { total: 0 } },
  loading: false,
  error: null,
  refetch: jest.fn(),
  exporter: jest.fn(),
};

jest.mock('./RuleDetailsWrapper', () => {
  return function MockRuleDetailsWrapper() {
    return <div data-testid="rule-details-wrapper-mock" />;
  };
});

jest.mock('../AdvisorTable/AdvisorTable', () => {
  const PropTypes = require('prop-types');
  // Stands in for TableToolsTable: renders the loading/error states it would
  // render, and exposes the initial active filters it was configured with.
  const MockAdvisorTable = ({ defaults, loading, error }) => {
    const EmptyStateComponent = defaults?.options?.EmptyState;

    if (loading) {
      return <div data-testid="loading-state" />;
    }

    if (error) {
      return <div data-testid="error-state">{String(error)}</div>;
    }

    return (
      <div
        data-testid="advisor-table-mock"
        data-active-filters={JSON.stringify(
          defaults?.filters?.activeFilters ?? null,
        )}
      >
        {EmptyStateComponent && <EmptyStateComponent />}
      </div>
    );
  };
  MockAdvisorTable.propTypes = {
    loading: PropTypes.bool,
    error: PropTypes.object,
    defaults: PropTypes.shape({
      filters: PropTypes.object,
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
      current: {
        setFilter: mockSetFilter,
        clearFilters: mockClearFilters,
        reload: jest.fn(),
      },
    }),
  };
});

jest.mock('../../Services/hooks/useRecsQuery', () => () => mockRecsQueryResult);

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

const activeFiltersOf = () =>
  JSON.parse(
    screen
      .getByTestId('advisor-table-mock')
      .getAttribute('data-active-filters'),
  );

describe('RulesTable Component', () => {
  beforeEach(() => {
    mockSetFilter = jest.fn();
    mockClearFilters = jest.fn();
    mockRecsQueryResult = {
      data: { data: [], meta: { total: 0 } },
      loading: false,
      error: null,
      refetch: jest.fn(),
      exporter: jest.fn(),
    };
  });

  it('renders AdvisorTable and handles RulesEmptyState toggleRulesDisabled callback', () => {
    render(<RulesTable isTabActive={true} />);

    expect(screen.getByTestId('advisor-table-mock')).toBeInTheDocument();
    expect(screen.getByTestId('rules-empty-state-mock')).toBeInTheDocument();

    const toggleBtn = screen.getByTestId('toggle-disabled-btn');
    fireEvent.click(toggleBtn);

    expect(mockSetFilter).toHaveBeenCalledWith('status', ['disabled']);
  });

  // Issue 7: a failed request used to be indistinguishable from "no results".
  it('renders the error state instead of an empty table when the request fails', () => {
    mockRecsQueryResult = {
      ...mockRecsQueryResult,
      error: new Error('Request failed with status code 500'),
    };

    render(<RulesTable isTabActive={true} />);

    expect(screen.getByTestId('error-state')).toBeInTheDocument();
    expect(screen.queryByTestId('advisor-table-mock')).not.toBeInTheDocument();
  });

  it('renders the loading state while fetching', () => {
    mockRecsQueryResult = { ...mockRecsQueryResult, loading: true };

    render(<RulesTable isTabActive={true} />);

    expect(screen.getByTestId('loading-state')).toBeInTheDocument();
  });

  describe('initial active filters', () => {
    it('defaults to enabled rules that impact at least one system', () => {
      render(<RulesTable isTabActive={true} />);

      expect(activeFiltersOf()).toEqual({
        status: ['enabled'],
        'systems-impacted': ['true'],
      });
    });

    it('drops the status default when scoped to a pathway', () => {
      render(<RulesTable isTabActive={true} pathway="some-pathway" />);

      expect(activeFiltersOf()).toEqual({ 'systems-impacted': ['true'] });
    });

    // Issue 6: `useAnsibleWorkloadDefault` puts `?workload=ansible` on the URL
    // and hands back `{ workload: ['ansible'] }` as a default filter.
    it('merges externally supplied default filters', () => {
      render(
        <RulesTable
          isTabActive={true}
          defaultFilters={{ workload: ['ansible'] }}
        />,
      );

      expect(activeFiltersOf()).toEqual({
        status: ['enabled'],
        'systems-impacted': ['true'],
        workload: ['ansible'],
      });
    });
  });

  // Issue 5: the overview cards sit outside the TableStateProvider, so they
  // hand their filters down as a prop and the table replays them.
  describe('externalFilters', () => {
    it('does not touch the table state when nothing was requested', () => {
      render(<RulesTable isTabActive={true} />);

      expect(mockClearFilters).not.toHaveBeenCalled();
      expect(mockSetFilter).not.toHaveBeenCalled();
    });

    it('resets to the defaults and then applies the requested filters', () => {
      render(
        <RulesTable
          isTabActive={true}
          externalFilters={{ filters: { incidents: ['true'] }, token: 1 }}
        />,
      );

      expect(mockClearFilters).toHaveBeenCalledTimes(1);
      expect(mockSetFilter.mock.calls).toEqual([
        ['status', ['enabled']],
        ['systems-impacted', ['true']],
        ['incidents', ['true']],
      ]);
    });

    it('keeps externally supplied defaults when applying a requested filter', () => {
      render(
        <RulesTable
          isTabActive={true}
          defaultFilters={{ workload: ['ansible'] }}
          externalFilters={{ filters: { 'total-risk': ['4'] }, token: 1 }}
        />,
      );

      expect(mockSetFilter.mock.calls).toEqual([
        ['status', ['enabled']],
        ['systems-impacted', ['true']],
        ['workload', ['ansible']],
        ['total-risk', ['4']],
      ]);
    });

    it('re-applies when the same filters are requested again with a new token', () => {
      const { rerender } = render(
        <RulesTable
          isTabActive={true}
          externalFilters={{ filters: { incidents: ['true'] }, token: 1 }}
        />,
      );

      mockSetFilter.mockClear();
      mockClearFilters.mockClear();

      // Same filters, same props object shape: only the token differs.
      rerender(
        <RulesTable
          isTabActive={true}
          externalFilters={{ filters: { incidents: ['true'] }, token: 2 }}
        />,
      );

      expect(mockClearFilters).toHaveBeenCalledTimes(1);
      expect(mockSetFilter).toHaveBeenCalledWith('incidents', ['true']);
    });

    it('does not re-apply on an unrelated re-render', () => {
      const externalFilters = { filters: { incidents: ['true'] }, token: 1 };
      const { rerender } = render(
        <RulesTable isTabActive={true} externalFilters={externalFilters} />,
      );

      mockSetFilter.mockClear();
      mockClearFilters.mockClear();

      rerender(
        <RulesTable isTabActive={true} externalFilters={externalFilters} />,
      );

      expect(mockClearFilters).not.toHaveBeenCalled();
      expect(mockSetFilter).not.toHaveBeenCalled();
    });
  });
});
