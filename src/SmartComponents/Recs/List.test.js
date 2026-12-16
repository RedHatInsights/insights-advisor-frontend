/**
 * Wiring tests for the Recommendations list page.
 *
 * The RulesTable is replaced with a double here because it is the only way to
 * observe the props `List` hands it; the dashbar itself is the real component
 * so a card click goes through the real `useApplyFilters` path.
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { IntlProvider } from 'react-intl';

import List from './List';
import { EnvironmentContext } from '../../App';
import { initMocks, mockStore } from '../../Utilities/unitTestingUtilities';
import useOverviewData from '../../PresentationalComponents/OverviewDashbar/Hooks/useOverviewData/useOverviewData';

initMocks();

const mockGetBundle = jest.fn(() => 'insights');

jest.mock('@redhat-cloud-services/frontend-components/useChrome', () => ({
  __esModule: true,
  default: () => ({
    getBundle: mockGetBundle,
    updateDocumentTitle: jest.fn(),
    on: jest.fn(),
  }),
}));

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/useInsightsNavigate',
  () => ({
    __esModule: true,
    default: () => jest.fn(),
  }),
);

jest.mock(
  '../../PresentationalComponents/OverviewDashbar/Hooks/useOverviewData/useOverviewData',
  () => ({ __esModule: true, default: jest.fn() }),
);

jest.mock('../../PresentationalComponents/RulesTable/RulesTable', () => {
  const PropTypes = require('prop-types');
  const MockRulesTable = ({ defaultFilters, externalFilters }) => (
    <div
      data-testid="rules-table-mock"
      data-default-filters={JSON.stringify(defaultFilters ?? null)}
      data-external-filters={JSON.stringify(externalFilters ?? null)}
    />
  );
  MockRulesTable.propTypes = {
    defaultFilters: PropTypes.object,
    externalFilters: PropTypes.object,
  };
  return { __esModule: true, default: MockRulesTable };
});

const envContext = {
  isLoading: false,
  displayRecPathways: true,
  displayExecReportLink: false,
  isExportEnabled: true,
  updateDocumentTitle: jest.fn(),
};

const renderList = () =>
  render(
    <IntlProvider locale="en">
      <Provider
        store={mockStore({ filters: { selectedTags: [], workloads: {} } })}
      >
        <EnvironmentContext.Provider value={envContext}>
          <MemoryRouter initialEntries={['/recommendations']}>
            <List />
          </MemoryRouter>
        </EnvironmentContext.Provider>
      </Provider>
    </IntlProvider>,
  );

const propsOf = (attribute) =>
  JSON.parse(screen.getByTestId('rules-table-mock').getAttribute(attribute));

describe('Recommendations List', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetBundle.mockReturnValue('insights');
    useOverviewData.mockReturnValue({
      data: {
        pathways: 1,
        incidents: 2,
        critical: 3,
        important: 4,
        loaded: true,
        isError: false,
      },
      refetch: jest.fn(),
    });
  });

  // Issue 5
  describe('overview cards filtering the rules table', () => {
    it('does not request any filters before a card is clicked', () => {
      renderList();

      expect(propsOf('data-external-filters')).toBeNull();
    });

    it.each([
      ['Incidents', { incidents: ['true'] }],
      ['Critical recommendations', { 'total-risk': ['4'] }],
      ['Important recommendations', { 'total-risk': ['3'] }],
    ])(
      'passes the %s card filter to the rules table',
      async (card, filters) => {
        const user = userEvent.setup();
        renderList();

        await user.click(screen.getByTestId(card));

        expect(propsOf('data-external-filters')).toEqual({ filters, token: 1 });
      },
    );

    it('bumps the token so clicking the same card twice re-applies it', async () => {
      const user = userEvent.setup();
      renderList();

      await user.click(screen.getByTestId('Incidents'));
      expect(propsOf('data-external-filters')).toEqual({
        filters: { incidents: ['true'] },
        token: 1,
      });

      await user.click(screen.getByTestId('Incidents'));
      expect(propsOf('data-external-filters')).toEqual({
        filters: { incidents: ['true'] },
        token: 2,
      });
    });

    it('does not request filters for the pathways card', async () => {
      const user = userEvent.setup();
      renderList();

      await user.click(screen.getByTestId('Pathways'));

      expect(propsOf('data-external-filters')).toBeNull();
    });
  });

  // Issue 6
  describe('ansible workload default', () => {
    it('does not seed a workload filter outside the ansible bundle', () => {
      renderList();

      expect(propsOf('data-default-filters')).toBeNull();
    });

    it('seeds the workload filter and the URL inside the ansible bundle', () => {
      mockGetBundle.mockReturnValue('ansible');

      renderList();

      expect(propsOf('data-default-filters')).toEqual({
        workload: ['ansible'],
      });
      expect(new URL(window.location).searchParams.get('workload')).toBe(
        'ansible',
      );
    });
  });
});
