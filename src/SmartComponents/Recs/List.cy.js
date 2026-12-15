/**
 * List Component Integration Tests
 *
 * These tests focus on the integration of List component features:
 * - Tab switching between Recommendations and Pathways
 * - Overview dashboard rendering and integration with recommendations
 * - Component coordination (dashboard + tabs + tables)
 * - Navigation resilience and accessibility
 *
 * Detailed functionality testing for child components (RulesTable, PathwaysTable)
 * is covered in their respective component test files.
 */
import React from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import List from './List';
import { Provider } from 'react-redux';
import { IntlProvider } from '@redhat-cloud-services/frontend-components-translations/';
import { initStore } from '../../Store';
import recommendations from '../../../cypress/fixtures/recommendations.json';
import pathways from '../../../cypress/fixtures/pathways.json';
import messages from '../../Messages';
import { createTestEnvironmentContext } from '../../../cypress/support/globals';
import { AccountStatContext } from '../../ZeroStateWrapper';
import { EnvironmentContext } from '../../App';
import FlagProvider from '@unleash/proxy-client-react';

/**
 * Mounts the List component with optional initial path
 */
const mountComponent = (
  { hasEdgeDevices = false, initialPath = '/recommendations' } = {},
  envContextOverrides = {},
) => {
  let envContext = createTestEnvironmentContext();
  const finalEnvContext = {
    ...envContext,
    displayRecPathways: true, // Enable pathways tab for testing
    ...envContextOverrides,
  };

  cy.mount(
    <FlagProvider
      config={{
        url: 'http://localhost:8002/feature_flags',
        clientKey: 'abc',
        appName: 'abc',
      }}
    >
      <EnvironmentContext.Provider value={finalEnvContext}>
        <MemoryRouter initialEntries={[initialPath]}>
          <AccountStatContext.Provider value={{ hasEdgeDevices }}>
            <IntlProvider
              locale={navigator.language.slice(0, 2)}
              messages={messages}
            >
              <Provider store={initStore()}>
                <Routes>
                  <Route path="/recommendations" element={<List />} />
                  <Route path="/recommendations/pathways" element={<List />} />
                </Routes>
              </Provider>
            </IntlProvider>
          </AccountStatContext.Provider>
        </MemoryRouter>
      </EnvironmentContext.Provider>
    </FlagProvider>,
  );
};

describe('List Component Integration', () => {
  beforeEach(() => {
    // Handle chrome.getApp() errors from lazy-loaded components
    cy.on('uncaught:exception', (err) => {
      if (err.message.includes('chrome.getApp is not a function')) {
        return false;
      }
      return true;
    });

    cy.intercept('GET', '/feature_flags*', {
      statusCode: 200,
      body: { toggles: [] },
    }).as('getFeatureFlag');

    cy.intercept('GET', '/api/insights/v1/stats/overview/', {
      statusCode: 200,
      body: {
        critical: 5,
        important: 10,
        moderate: 15,
        low: 20,
        incidents: 3,
        pathways: 7,
      },
    }).as('getOverviewStats');

    cy.intercept('GET', '/api/insights/v1/rule/*', {
      statusCode: 200,
      body: recommendations,
    }).as('getRecommendations');

    cy.intercept('GET', '/api/insights/v1/pathway/*', {
      statusCode: 200,
      body: pathways,
    }).as('getPathways');
  });

  describe('Basic Rendering', () => {
    it('renders page header, overview dashboard, and rules table', () => {
      mountComponent();

      cy.wait('@getOverviewStats');
      cy.wait('@getRecommendations');

      cy.get('[data-ouia-component-type="RHI/Header"]').should('exist');
      cy.contains('Recommendations').should('exist');

      cy.get('#overview-dashbar').should('exist');
      cy.contains('Incidents').should('exist');
      cy.contains('Critical recommendations').should('exist');
      cy.contains('Important recommendations').should('exist');

      cy.get('[aria-label="rules-table"]').should('exist');
      cy.get('th').contains('Name').should('exist');
    });

    it('displays correct overview counts from API', () => {
      mountComponent();

      cy.wait('@getOverviewStats');

      cy.get('#overview-dashbar').within(() => {
        cy.contains('3').should('exist');
        cy.contains('5').should('exist');
        cy.contains('10').should('exist');
      });
    });

    it('renders tabs when pathways are enabled', () => {
      mountComponent();

      cy.get('[role="tablist"]').should('exist');
      cy.contains('[role="tab"]', 'Recommendations').should('exist');
      cy.contains('[role="tab"]', 'Pathways').should('exist');
    });
  });

  describe('Tab Switching', () => {
    it('defaults to Recommendations tab', () => {
      mountComponent();

      cy.contains('[role="tab"]', 'Recommendations').should(
        'have.attr',
        'aria-selected',
        'true',
      );
      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'false',
      );
    });

    it('switches to Pathways tab when clicked', () => {
      mountComponent();

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.wait('@getPathways');

      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.get('table').should('exist');
      cy.get('th').contains('Name').should('exist');
      cy.get('th').contains('Systems').should('exist');
    });

    it('switches back to Recommendations tab', () => {
      mountComponent({ initialPath: '/recommendations/pathways' });

      cy.wait('@getPathways');

      cy.contains('[role="tab"]', 'Recommendations').click();
      cy.wait('@getRecommendations');

      cy.contains('[role="tab"]', 'Recommendations').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.get('[aria-label="rules-table"]').should('exist');
    });

    it('loads Pathways tab directly from URL', () => {
      mountComponent({ initialPath: '/recommendations/pathways' });

      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'true',
      );
      cy.wait('@getPathways');
    });
  });

  describe('Overview Dashboard Integration', () => {
    it('renders overview dashboard with counts', () => {
      mountComponent();

      cy.wait('@getOverviewStats');

      cy.get('#overview-dashbar').within(() => {
        cy.contains('3').should('exist');
        cy.contains('5').should('exist');
        cy.contains('10').should('exist');
        cy.contains('Pathways').should('exist');
      });
    });

    it('overview dashboard cards are clickable', () => {
      mountComponent();

      cy.wait('@getOverviewStats');

      cy.get('#overview-dashbar').within(() => {
        cy.contains('Incidents').closest('[data-ouia-component-type]').click();
      });
    });

    it('refetches overview data when rule is disabled', () => {
      let overviewCallCount = 0;

      cy.intercept('GET', '/api/insights/v1/stats/overview/', (req) => {
        overviewCallCount++;
        req.reply({
          statusCode: 200,
          body: {
            critical: overviewCallCount === 1 ? 5 : 4,
            important: overviewCallCount === 1 ? 10 : 9,
            moderate: 15,
            low: 20,
            incidents: overviewCallCount === 1 ? 3 : 2,
            pathways: 7,
          },
        });
      }).as('getOverviewStats');

      cy.intercept('POST', '/api/insights/v1/ack/', {
        statusCode: 201,
        body: {},
      }).as('disableRule');

      mountComponent({}, { isDisableRecEnabled: true });

      cy.wait('@getOverviewStats');
      cy.wait('@getRecommendations');

      cy.contains('Critical recommendations')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('5').should('exist');
        });

      cy.contains('Important recommendations')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('10').should('exist');
        });

      cy.contains('Incidents')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('3').should('exist');
        });

      cy.get('[aria-label="rules-table"][data-ouia-safe="true"]', {
        timeout: 10000,
      }).should('exist');
      cy.clickOnRowKebab(
        'Reboot fails when there is no "kernelopts" option in the grubenv',
      );
      cy.contains('button.pf-v6-c-menu__item, button', 'Disable recommendation')
        .should('exist')
        .click({ force: true });

      cy.get('[role="dialog"]').should('be.visible');
      cy.get('#disable-rule-justification').type(
        'Testing overview refetch on disable',
      );
      cy.get('button[data-ouia-component-id="confirm"]').click();

      cy.wait('@disableRule');
      cy.wait('@getOverviewStats');

      cy.contains('Critical recommendations')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('4').should('exist');
        });

      cy.contains('Important recommendations')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('9').should('exist');
        });

      cy.contains('Incidents')
        .parents('.pf-v6-l-grid__item')
        .first()
        .within(() => {
          cy.contains('2').should('exist');
        });
    });
  });

  describe('Error Handling', () => {
    it('gracefully handles overview API failure', () => {
      cy.intercept('GET', '/api/insights/v1/stats/overview/', {
        statusCode: 500,
        body: { error: 'Internal Server Error' },
      }).as('getOverviewStatsError');

      mountComponent();
      cy.wait('@getOverviewStatsError');

      cy.contains('No Overview Available').should('exist');
      cy.get('[role="tablist"]').should('exist');
    });

    it('gracefully handles recommendations API failure', () => {
      cy.intercept('GET', '/api/insights/v1/rule/*', {
        statusCode: 500,
        body: { error: 'Internal Server Error' },
      }).as('getRecommendationsError');

      mountComponent();
      cy.wait('@getRecommendationsError');

      cy.get('[data-ouia-component-type="RHI/Header"]').should('exist');
      cy.get('#overview-dashbar').should('exist');
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels for tabs', () => {
      mountComponent();

      cy.get('[role="tablist"]').should('exist');
      cy.get('[role="tab"]').should('have.length.at.least', 2);
    });

    it('has proper heading hierarchy', () => {
      mountComponent();
      cy.wait('@getOverviewStats');

      cy.get('h1').contains('Recommendations').should('exist');
    });

    it('has accessible overview dashboard cards', () => {
      mountComponent();
      cy.wait('@getOverviewStats');

      cy.get('#overview-dashbar').within(() => {
        cy.get('h6').should('have.length.at.least', 3);
      });
    });
  });

  describe('Integration Workflows', () => {
    it('User clicks critical card, navigates to pathways, then returns to recommendations', () => {
      mountComponent();

      cy.wait('@getOverviewStats');
      cy.wait('@getRecommendations');

      cy.get('#overview-dashbar').within(() => {
        cy.contains('Critical recommendations')
          .closest('[data-ouia-component-type]')
          .click();
      });

      cy.contains('[role="tab"]', 'Recommendations').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.wait('@getPathways');

      cy.get('table[aria-label="pathways-table"]').should('exist');

      cy.contains('[role="tab"]', 'Recommendations').click();

      cy.get('[aria-label="rules-table"]').should('exist');
    });

    it('User navigates directly to pathways URL, then switches to recommendations', () => {
      mountComponent({ initialPath: '/recommendations/pathways' });

      cy.wait('@getPathways');

      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.get('table[aria-label="pathways-table"]').should('exist');

      cy.contains('[role="tab"]', 'Recommendations').click();
      cy.wait('@getRecommendations');

      cy.contains('[role="tab"]', 'Recommendations').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.get('[aria-label="rules-table"]').should('exist');
    });

    it('User switches between tabs multiple times and overview dashboard remains visible', () => {
      mountComponent();

      cy.wait('@getOverviewStats');
      cy.wait('@getRecommendations');

      cy.get('#overview-dashbar').should('be.visible');
      cy.contains('Incidents').should('be.visible');

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.wait('@getPathways');

      cy.get('#overview-dashbar').should('be.visible');
      cy.contains('Incidents').should('be.visible');

      cy.contains('[role="tab"]', 'Recommendations').click();

      cy.get('#overview-dashbar').should('be.visible');
      cy.contains('Incidents').should('be.visible');

      cy.contains('[role="tab"]', 'Pathways').click();

      cy.get('#overview-dashbar').should('be.visible');
      cy.contains('Incidents').should('be.visible');
    });

    it('User verifies page header and overview persist across navigation', () => {
      mountComponent();

      cy.wait('@getOverviewStats');
      cy.wait('@getRecommendations');

      cy.get('[data-ouia-component-type="RHI/Header"]').should('exist');
      cy.contains('h1', 'Recommendations').should('exist');
      cy.get('#overview-dashbar').should('exist');

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.wait('@getPathways');

      cy.get('[data-ouia-component-type="RHI/Header"]').should('exist');
      cy.contains('h1', 'Recommendations').should('exist');
      cy.get('#overview-dashbar').should('exist');

      cy.contains('[role="tab"]', 'Recommendations').click();

      cy.get('[data-ouia-component-type="RHI/Header"]').should('exist');
      cy.get('#overview-dashbar').should('exist');
    });

    it('User performs rapid tab switching and verifies stability', () => {
      mountComponent();

      cy.wait('@getRecommendations');

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.wait('@getPathways');
      cy.get('table[aria-label="pathways-table"]').should('exist');
      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.contains('[role="tab"]', 'Recommendations').click();
      cy.get('[aria-label="rules-table"]').should('exist');
      cy.contains('[role="tab"]', 'Recommendations').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.contains('[role="tab"]', 'Pathways').click();
      cy.get('table[aria-label="pathways-table"]').should('exist');
      cy.contains('[role="tab"]', 'Pathways').should(
        'have.attr',
        'aria-selected',
        'true',
      );

      cy.contains('[role="tab"]', 'Recommendations').click();
      cy.get('[aria-label="rules-table"]').should('exist');

      cy.get('#overview-dashbar').should('exist');
      cy.get('[role="tablist"]').should('exist');
    });
  });
});
