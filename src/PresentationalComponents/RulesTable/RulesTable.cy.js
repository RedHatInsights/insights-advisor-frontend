import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RulesTable from './RulesTable';
import { Provider } from 'react-redux';
import { IntlProvider } from '@redhat-cloud-services/frontend-components-translations/';
import { initStore } from '../../Store';
import fixtures from '../../../cypress/fixtures/recommendations.json';
import _ from 'lodash';
import {
  createTestEnvironmentContext,
  rulesTableColumnsNew,
} from '../../../cypress/support/globals';
import {
  featureFlagInterceptor,
  rulesTableApiInterceptor,
} from '../../../cypress/support/interceptors';
import FlagProvider from '@unleash/proxy-client-react';
import {
  hasChip,
  removeAllFilterChipsPf6,
  selectConditionalFilterOption,
} from '../../../cypress/utils/table';
import {
  waitForTableTools,
  checkExportDropdownOptions,
  RULES_TABLE_ROOT,
} from '../../../cypress/utils/tabletools';

import {
  checkPaginationTotal,
  checkRowCounts,
  checkTableHeaders,
  CONDITIONAL_FILTER,
  MENU_ITEM,
  TOOLBAR,
} from '@redhat-cloud-services/frontend-components-utilities';

import messages from '../../Messages';
import { AccountStatContext } from '../../ZeroStateWrapper';
import { EnvironmentContext } from '../../App';

const flagProviderConfig = {
  url: 'http://localhost:8002/feature_flags',
  clientKey: 'abc',
  appName: 'abc',
};

const mountComponent = (
  props = {},
  envContextOverrides = {},
  enabledFlags = [],
) => {
  const hasEdgeDevices = props.hasEdgeDevices || false;

  featureFlagInterceptor(enabledFlags);
  cy.intercept('POST', '**/feature_flags/client/metrics', { statusCode: 200 });

  let envContext = createTestEnvironmentContext();
  const finalEnvContext = {
    ...envContext,
    ...envContextOverrides,
  };

  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  cy.mount(
    <QueryClientProvider client={queryClient}>
      <FlagProvider config={flagProviderConfig}>
        <EnvironmentContext.Provider value={finalEnvContext}>
          <MemoryRouter>
            <AccountStatContext.Provider value={{ hasEdgeDevices }}>
              <IntlProvider
                locale={navigator.language.slice(0, 2)}
                messages={messages}
              >
                <Provider store={initStore()}>
                  <Routes>
                    <Route
                      key={'Recommendations'}
                      path="*"
                      element={
                        <RulesTable
                          isTabActive={true}
                          queryClient={queryClient}
                        />
                      }
                    />
                  </Routes>
                </Provider>
              </IntlProvider>
            </AccountStatContext.Provider>
          </MemoryRouter>
        </EnvironmentContext.Provider>
      </FlagProvider>
    </QueryClientProvider>,
  );
};

const DEFAULT_ROW_COUNT = 20;
const DEFAULT_FILTERS = {
  impacting: ['1 or more'],
  status: 'Enabled',
};
const TABLE_HEADERS = _.map(rulesTableColumnsNew, (it) => it.title);
const ROOT = RULES_TABLE_ROOT;
const CRITICAL_TOOLTIP_CONTENT =
  'The total risk of this remediation is critical, based on the combination of likelihood and impact to remediate.';
const IMPORTANT_TOOLTIP_CONTENT =
  'The total risk of this remediation is important, based on the combination of likelihood and impact to remediate.';

describe('RulesTable (TableTools Implementation)', () => {
  describe('defaults and rendering', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      mountComponent();
      waitForTableTools();
    });

    it('renders toolbar and table with 6 data columns', () => {
      cy.get(TOOLBAR).should('have.length', 1);
      cy.get(ROOT).should('have.length', 1);
      checkTableHeaders(TABLE_HEADERS);
    });

    it(`pagination defaults to ${DEFAULT_ROW_COUNT} rows`, () => {
      cy.get('.pf-v6-c-menu-toggle__text')
        .find('b')
        .eq(0)
        .should('have.text', `1 - ${DEFAULT_ROW_COUNT}`);
      checkRowCounts(DEFAULT_ROW_COUNT);
    });

    it('defaults to sorting by Total risk descending', () => {
      cy.tableIsSortedBy('Total risk', 'descending');
    });

    it('applies default filters (Status: Enabled, Systems impacted: 1 or more) and includes them in API request', () => {
      cy.get('@getRules.all').should((interceptions) => {
        const request = interceptions.find((i) =>
          i.request.url.includes('impacting=true'),
        )?.request;
        expect(request, 'Found debounced request with default filters').to
          .exist;
        const url = new URL(request.url);
        expect(
          url.searchParams.get('impacting'),
          'Systems impacted default filter',
        ).to.equal('true');
        expect(
          url.searchParams.get('rule_status'),
          'Status default filter',
        ).to.equal('enabled');
      });
      hasChip('Status', 'Enabled');
      hasChip('Systems impacted', '1 or more');
      cy.get('.ins-c-chip-filters .pf-v6-c-label-group').should('exist');
    });

    it('displays Name as the default conditional filter', () => {
      cy.get('button[aria-label="Conditional filter toggle"]')
        .find('span[class=ins-c-conditional-filter__value-selector]')
        .should('have.text', 'Name');
      cy.get(CONDITIONAL_FILTER).should('exist');
    });

    it('displays Reset filters button when filters deviate from default', () => {
      selectConditionalFilterOption('Name');
      cy.get('[aria-label="text input"]').click();
      cy.get('[aria-label="text input"]').type('test{enter}');
      hasChip('Name', 'test');
      cy.get('button').contains('Reset filters').should('exist');
      cy.get('button').contains('Reset filters').click();
      waitForTableTools();
      cy.get('button').contains('Reset filters').should('not.exist');
    });
  });

  describe('links and row navigation', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      mountComponent();
      waitForTableTools();
    });

    it('links recommendation name and systems count to detail page', () => {
      cy.get('tbody tr:first [data-label="Name"] a')
        .should('have.attr', 'href')
        .and('include', `/recommendations/${fixtures.data[0].rule_id}`);
      cy.get('tbody tr:first [data-label="Systems"] a')
        .should('have.attr', 'href')
        .and('include', `/recommendations/${fixtures.data[0].rule_id}`);
    });
  });

  describe('expand and collapse', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      mountComponent();
      waitForTableTools();
    });

    it('shows expand all button in table header', () => {
      cy.get('thead th button[aria-label="Expand all rows"]').should('exist');
    });

    it('expands and collapses a single row showing RuleDetails content', () => {
      cy.get('tbody [data-ouia-component-type="PF6/TableRow"]')
        .eq(0)
        .find('button[aria-label*="Details"]')
        .click();
      checkRowCounts(DEFAULT_ROW_COUNT + 1);

      // Verify expanded details content
      cy.get('tbody tr[class*="__expandable-row"]')
        .first()
        .within(() => {
          cy.contains('Knowledgebase article').should('exist');
        });

      // Collapse row back
      cy.get('tbody [data-ouia-component-type="PF6/TableRow"]')
        .eq(0)
        .find('button[aria-label*="Details"]')
        .click();
      checkRowCounts(DEFAULT_ROW_COUNT);
    });
  });

  describe('filtering and API queries', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      mountComponent();
      waitForTableTools();
    });

    it('clearing chips and clicking Reset filters restores default filters', () => {
      removeAllFilterChipsPf6();
      checkRowCounts(DEFAULT_ROW_COUNT);
      checkPaginationTotal(fixtures.meta.count);

      cy.get('button').contains('Reset filters').click();
      waitForTableTools();
      hasChip('Systems impacted', '1 or more');
      hasChip('Status', 'Enabled');
      cy.get('.ins-c-chip-filters .pf-v6-c-label-group').should(
        'have.length',
        Object.keys(DEFAULT_FILTERS).length,
      );
    });

    it('applies Name text filter and issues API request with text parameter', () => {
      cy.intercept('GET', '**/api/insights/v1/rule/*text=foobar*').as(
        'textFilteredRequest',
      );
      selectConditionalFilterOption('Name');
      cy.get('[aria-label="text input"]').click();
      cy.get('[aria-label="text input"]').type('foobar{enter}');

      cy.wait('@textFilteredRequest')
        .its('request.url')
        .should('include', 'text=foobar');
      hasChip('Name', 'foobar');
    });

    it('applies Total risk filter and issues API request with total_risk parameter', () => {
      cy.intercept('GET', '**/api/insights/v1/rule/*total_risk=*').as(
        'riskFilteredRequest',
      );
      selectConditionalFilterOption('Total risk');
      cy.get(CONDITIONAL_FILTER).contains('Filter by total risk').click();
      cy.get(MENU_ITEM).contains('Critical').click();

      cy.wait('@riskFilteredRequest')
        .its('request.url')
        .should('include', 'total_risk=4');
      hasChip('Total risk', 'Critical');
    });

    it('applies Workload filter and issues API request with workload parameter', () => {
      cy.intercept('GET', '**/api/insights/v1/rule/*workload=*').as(
        'workloadFilteredRequest',
      );
      mountComponent({}, {}, ['advisor.workloads']);
      waitForTableTools();

      selectConditionalFilterOption('Workload');
      cy.get(CONDITIONAL_FILTER).contains('Filter by workload').click();
      cy.get(MENU_ITEM).contains('SAP').click();

      cy.wait('@workloadFilteredRequest')
        .its('request.url')
        .should('include', 'workload=sap');
      hasChip('Workload', 'SAP');
    });
  });

  describe('sorting', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      mountComponent();
      waitForTableTools();
    });

    it('sorts by Name ascending and descending', () => {
      cy.get('th').contains('Name').click();
      waitForTableTools();
      cy.tableIsSortedBy('Name', 'ascending');

      cy.get('th').contains('Name').click();
      waitForTableTools();
      cy.tableIsSortedBy('Name', 'descending');
    });

    it('sorts by Systems count', () => {
      cy.get('th').contains('Systems').click();
      waitForTableTools();
      cy.tableIsSortedBy('Systems', 'ascending');
    });

    it('resets sort direction to ascending when clicking another column', () => {
      cy.get('th').contains('Total risk').click();
      waitForTableTools();
      cy.tableIsSortedBy('Total risk', 'ascending');

      cy.get('th').contains('Name').click();
      waitForTableTools();
      cy.tableIsSortedBy('Name', 'ascending');
      cy.get('th')
        .contains('Total risk')
        .closest('th')
        .should('not.have.attr', 'aria-sort');
    });
  });

  describe('tooltips', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      cy.intercept('GET', /\/api\/insights\/v1\/rule.*impacting=true.*/).as(
        'getTooltipRules',
      );
      mountComponent();
      waitForTableTools();
    });

    it('shows Incident tooltip on hover', () => {
      cy.get('.adv-c-label-incident').first().trigger('mouseenter');
      cy.contains(
        'Indicates configurations that are currently affecting your systems',
      ).should('exist');
    });

    it('shows Critical total risk tooltip on hover', () => {
      cy.get('td[data-label="Total risk"] .pf-m-red')
        .first()
        .trigger('mouseenter');
      cy.contains(CRITICAL_TOOLTIP_CONTENT).should('exist');
    });

    it('shows Important total risk tooltip on hover', () => {
      cy.get('td[data-label="Total risk"] .pf-m-orange')
        .first()
        .trigger('mouseenter');
      cy.contains(IMPORTANT_TOOLTIP_CONTENT).should('exist');
    });
  });

  describe('row actions and modals', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
      cy.intercept('POST', '**/api/insights/v1/ack/', {
        statusCode: 200,
        body: {},
      }).as('disableRule');
    });

    it('opens disable modal, inputs justification, submits, and triggers API', () => {
      mountComponent({}, { isDisableRecEnabled: true });
      waitForTableTools();

      cy.clickOnRowKebab(
        'Reboot fails when there is no "kernelopts" option in the grubenv',
      );
      cy.contains('Disable recommendation').should('exist').click();

      // Verify modal is open with explanation text
      cy.get('[role="dialog"]').should('be.visible');
      cy.contains(
        'This recommendation will not be shown in reports and dashboards.',
      ).should('be.visible');

      // Type justification note
      cy.get('#disable-rule-justification').type('Testing disable rule');

      // Click save button
      cy.get('button[data-ouia-component-id="confirm"]').click();

      // Verify API request was made with correct payload
      cy.wait('@disableRule').its('request.body').should('deep.include', {
        rule_id: 'empty_grubenv|EMPTY_GRUBENV_KERNELOPTS',
        justification: 'Testing disable rule',
      });

      // Modal should be closed
      cy.get('[role="dialog"]').should('not.exist');
    });

    it('opens disable modal and cancels without submitting', () => {
      mountComponent({}, { isDisableRecEnabled: true });
      waitForTableTools();

      cy.clickOnRowKebab(
        'Reboot fails when there is no "kernelopts" option in the grubenv',
      );
      cy.contains('button.pf-v6-c-menu__item, button', 'Disable recommendation')
        .should('exist')
        .click({ force: true });

      cy.get('[role="dialog"]').should('be.visible');
      cy.get('button[data-ouia-component-id="cancel"]').click();
      cy.get('[role="dialog"]').should('not.exist');
    });

    it('hides kebab menu when isDisableRecEnabled is false', () => {
      mountComponent({}, { isDisableRecEnabled: false });
      waitForTableTools();

      cy.get('button[aria-label="Kebab toggle"]').should('not.exist');
    });
  });

  describe('export controls and permissions', () => {
    beforeEach(() => {
      rulesTableApiInterceptor(fixtures);
    });

    it('renders export button and shows CSV and JSON options when isExportEnabled is true', () => {
      mountComponent({}, { isExportEnabled: true });
      waitForTableTools();

      checkExportDropdownOptions();
    });

    it('exports all items across multiple pages when export is triggered', () => {
      mountComponent({}, { isExportEnabled: true });
      waitForTableTools();

      cy.intercept('GET', '**/api/insights/v1/rule/*limit=50*').as(
        'getExportBatch',
      );

      cy.get('button[aria-label="Export"]').should('exist').click();
      cy.contains('Export to JSON').click();

      // TableTools batched exporter queries batched requests
      cy.wait('@getExportBatch')
        .its('request.url')
        .should('include', 'limit=50')
        .and('include', 'offset=0');
    });

    it('hides export button when isExportEnabled is false', () => {
      mountComponent({}, { isExportEnabled: false });
      waitForTableTools();

      cy.get('button[aria-label="Export"]').should('not.exist');
    });
  });

  describe('empty states and disabled rules transition (GAP-RT-01)', () => {
    const disabledRule = {
      rule_id: 'disabled_rule_alpha|DISABLED_RULE_ALPHA',
      description: 'Disabled kernel parameter recommendation',
      publish_date: '2026-01-01T00:00:00Z',
      total_risk: 3,
      impacted_systems_count: 3,
      playbook_count: 1,
      rule_status: 'disabled',
      resolution_set: [
        {
          has_playbook: true,
          resolution: 'Update kernel boot parameters',
          resolution_risk: { name: 'Moderate', risk: 2 },
        },
      ],
      impact: { name: 'Moderate', impact: 3 },
      likelihood: 3,
      category: { id: 3, name: 'Stability' },
    };

    it('transitions from zero enabled rules empty state to disabled rules view', () => {
      cy.intercept('GET', /\/api\/insights\/v1\/rule.*/, (req) => {
        const url = new URL(req.url);
        const status = url.searchParams.get('rule_status');
        if (status === 'disabled') {
          req.reply({
            statusCode: 200,
            body: {
              data: [disabledRule],
              meta: { count: 1, total: 1 },
            },
          });
        } else {
          req.reply({
            statusCode: 200,
            body: {
              data: [],
              meta: { count: 0, total: 0 },
            },
          });
        }
      }).as('getRules');

      mountComponent();
      cy.wait('@getRules');

      cy.get('.pf-v6-c-empty-state').should('be.visible');
      cy.contains('No recommendations').should('be.visible');
      cy.contains(
        'None of your connected systems are affected by enabled recommendations.',
      ).should('be.visible');
      hasChip('Status', 'Enabled');

      cy.intercept('GET', '**/api/insights/v1/rule/*rule_status=disabled*').as(
        'getDisabledRules',
      );
      cy.contains('button', 'Include disabled recommendations')
        .should('be.visible')
        .click();

      cy.wait('@getDisabledRules')
        .its('request.url')
        .should('include', 'rule_status=disabled');

      hasChip('Status', 'Disabled');
      cy.contains('Disabled kernel parameter recommendation').should(
        'be.visible',
      );
      cy.contains('button', 'Include disabled recommendations').should(
        'not.exist',
      );
    });
  });
});
