/* eslint-disable react/prop-types */
import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import SystemAdvisor from './SystemAdvisor';
import { EnvironmentContext } from '../../App';
import * as apiClient from '../../Services/apiClient';
import * as reactRedux from 'react-redux';

jest.mock('./SystemAdvisorReportDetails', () => {
  return function MockSystemAdvisorReportDetails() {
    return <div data-testid="report-details-mock" />;
  };
});

jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useSelector: jest.fn(),
}));

jest.mock('../../Services/apiClient', () => ({
  useSystemReportsQuery: jest.fn(),
}));

const mockAxiosGet = jest.fn();
const mockAxiosInstance = {
  get: (...args) => mockAxiosGet(...args),
};

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/interceptors',
  () => ({
    useAxiosWithPlatformInterceptors: () => mockAxiosInstance,
  }),
);

const mockAddNotification = jest.fn();
jest.mock('@redhat-cloud-services/frontend-components-notifications', () => ({
  useAddNotification: () => mockAddNotification,
}));

jest.mock('@redhat-cloud-services/frontend-components/NotConnected', () => {
  return function MockNotConnected() {
    return <div data-testid="not-connected-state">System Not Connected</div>;
  };
});

jest.mock('./EmptyStates', () => ({
  InventoryReportFetchFailed: () => (
    <div data-testid="fetch-failed-state">Report Fetch Failed</div>
  ),
  NoRecommendations: () => (
    <div data-testid="no-recommendations-state">No Recommendations Found</div>
  ),
  NoMatchingRecommendations: () => (
    <div data-testid="no-matching-state">No Matching Recommendations</div>
  ),
}));

jest.mock('@patternfly/react-component-groups', () => ({
  SkeletonTable: () => <div data-testid="skeleton-table">Loading Table...</div>,
}));

jest.mock('bastilian-tabletools', () => {
  const React = require('react');
  return {
    TableStateProvider: ({ children }) => <>{children}</>,
    QueryProviderWithUtilities: ({ children }) => <>{children}</>,
    useFullTableState: () => ({
      tableState: { selected: ['rule-1'] },
    }),
    useStateCallbacks: () => ({
      current: { resetSelection: jest.fn() },
    }),
    StaticTableToolsTable: ({ options, items }) => {
      return (
        <div data-testid="static-table-tools">
          <span data-testid="item-count">{items.length}</span>
          {options.dedicatedAction && <options.dedicatedAction />}
        </div>
      );
    },
  };
});

jest.mock(
  '@redhat-cloud-services/frontend-components-remediations/RemediationButton',
  () => {
    return function MockRemediationButton({
      children,
      dataProvider,
      onRemediationCreated,
    }) {
      return (
        <div>
          <button
            data-testid="plan-remediation-button"
            onClick={() => {
              dataProvider();
              onRemediationCreated({
                remediation: true,
                getNotification: () => ({ title: 'Remediation success' }),
              });
            }}
          >
            {children}
          </button>
          <button
            data-testid="plan-remediation-error-button"
            onClick={() => {
              dataProvider();
              onRemediationCreated({
                remediation: true,
                getNotification: () => {
                  throw new Error('Notification creation failed');
                },
              });
            }}
          >
            Trigger Error
          </button>
        </div>
      );
    };
  },
);

const renderSystemAdvisor = (props, envContext = {}) => {
  return render(
    <IntlProvider locale="en">
      <EnvironmentContext.Provider
        value={{ isExportEnabled: true, ...envContext }}
      >
        <SystemAdvisor {...props} />
      </EnvironmentContext.Provider>
    </IntlProvider>,
  );
};

describe('SystemAdvisor Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    reactRedux.useSelector.mockReturnValue(null);
    mockAxiosGet.mockResolvedValue({ results: [] });
  });

  it('renders NotConnected when entity.insights_id is null', () => {
    renderSystemAdvisor({ entity: { insights_id: null, id: '123' } });
    expect(screen.getByTestId('not-connected-state')).toBeInTheDocument();
  });

  it('renders InventoryReportFetchFailed when systemId is absent', () => {
    apiClient.useSystemReportsQuery.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
    });

    renderSystemAdvisor({ entity: {} });
    expect(screen.getByTestId('fetch-failed-state')).toBeInTheDocument();
  });

  it('renders SkeletonTable while reports are loading', () => {
    apiClient.useSystemReportsQuery.mockReturnValue({
      data: null,
      isLoading: true,
      isError: false,
    });

    renderSystemAdvisor({ inventoryId: 'host-123' });
    expect(screen.getByTestId('skeleton-table')).toBeInTheDocument();
  });

  it('renders InventoryReportFetchFailed when reports query errors', () => {
    apiClient.useSystemReportsQuery.mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
    });

    renderSystemAdvisor({ inventoryId: 'host-123' });
    expect(screen.getByTestId('fetch-failed-state')).toBeInTheDocument();
  });

  it('renders NoRecommendations when rawReports is empty array', () => {
    apiClient.useSystemReportsQuery.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
    });

    renderSystemAdvisor({ inventoryId: 'host-123' });
    expect(screen.getByTestId('no-recommendations-state')).toBeInTheDocument();
  });

  it('renders StaticTableToolsTable with reports data and handles remediation workflow', async () => {
    const mockReports = [
      {
        rule_id: 'rule-1',
        rule: {
          rule_id: 'rule-1',
          description: 'Rule 1 description',
          node_id: '123',
        },
        impacted_date: '2026-10-10',
        resolution: { has_playbook: true },
      },
    ];

    apiClient.useSystemReportsQuery.mockReturnValue({
      data: mockReports,
      isLoading: false,
      isError: false,
    });

    mockAxiosGet.mockImplementation((url) => {
      if (url.includes('system_profile')) {
        return Promise.resolve({
          results: [{ system_profile: { host_type: 'conventional' } }],
        });
      }
      if (url.includes('hydra/rest/search/kcs')) {
        return Promise.resolve({
          response: { docs: [{ id: '123', publishedTitle: 'KCS Title' }] },
        });
      }
      return Promise.resolve({});
    });

    renderSystemAdvisor({ inventoryId: 'host-123' });

    expect(screen.getByTestId('static-table-tools')).toBeInTheDocument();
    expect(screen.getByTestId('item-count')).toHaveTextContent('1');

    await waitFor(() => {
      expect(screen.getByTestId('plan-remediation-button')).toBeInTheDocument();
    });

    // Click plan remediation button to trigger dataProvider & onRemediationCreated
    act(() => {
      screen.getByTestId('plan-remediation-button').click();
    });

    expect(mockAddNotification).toHaveBeenCalledWith({
      title: 'Remediation success',
    });
  });

  it('handles axios errors in system_profile and KCS fetch gracefully', async () => {
    const mockReports = [
      {
        rule_id: 'rule-2',
        rule: { rule_id: 'rule-2', node_id: '456' },
        resolution: { has_playbook: false },
      },
    ];

    apiClient.useSystemReportsQuery.mockReturnValue({
      data: mockReports,
      isLoading: false,
      isError: false,
    });

    mockAxiosGet.mockRejectedValue(new Error('Network failure'));

    renderSystemAdvisor({ inventoryId: 'host-456' });

    expect(screen.getByTestId('static-table-tools')).toBeInTheDocument();
    await waitFor(() => {
      expect(mockAxiosGet).toHaveBeenCalled();
    });
  });

  it('hides RemediationButton when host_type is edge', async () => {
    const mockReports = [
      {
        rule_id: 'rule-3',
        rule: { rule_id: 'rule-3' },
        resolution: { has_playbook: true },
      },
    ];

    apiClient.useSystemReportsQuery.mockReturnValue({
      data: mockReports,
      isLoading: false,
      isError: false,
    });

    mockAxiosGet.mockResolvedValue({
      results: [{ system_profile: { host_type: 'edge' } }],
    });

    renderSystemAdvisor({ inventoryId: 'host-edge-1' });

    await waitFor(() => {
      expect(
        screen.queryByTestId('plan-remediation-button'),
      ).not.toBeInTheDocument();
    });
  });

  it('handles error in onRemediationCreated getNotification gracefully', async () => {
    const mockReports = [
      {
        rule_id: 'rule-4',
        rule: { rule_id: 'rule-4' },
        resolution: { has_playbook: true },
      },
    ];

    apiClient.useSystemReportsQuery.mockReturnValue({
      data: mockReports,
      isLoading: false,
      isError: false,
    });

    renderSystemAdvisor({ inventoryId: 'host-err-1' });

    await waitFor(() => {
      expect(
        screen.getByTestId('plan-remediation-error-button'),
      ).toBeInTheDocument();
    });

    act(() => {
      screen.getByTestId('plan-remediation-error-button').click();
    });

    expect(mockAddNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        variant: 'danger',
      }),
    );
  });
});
