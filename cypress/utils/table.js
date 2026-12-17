import _ from 'lodash';
import {
  CHIP_GROUP,
  CONDITIONAL_FILTER_TOGGLE,
  PT_CONDITIONAL_FILTER_LIST,
} from '@redhat-cloud-services/frontend-components-utilities';

function checkSorting(
  data,
  sortingField,
  label,
  order,
  columnField,
  dataField,
) {
  cy.get('table').then(($table) => {
    const selector =
      $table.find(`th[data-label="${label}"]`).length > 0
        ? `th[data-label="${label}"]`
        : `th:contains("${label}")`;

    const isAlreadyAscending =
      $table.find(selector).attr('aria-sort') === 'ascending';
    const isAlreadyDescending =
      $table.find(selector).attr('aria-sort') === 'descending';

    if (order === 'ascending') {
      if (!isAlreadyAscending) {
        cy.get(selector).find('button').click();
      }
      cy.get(selector).should('have.attr', 'aria-sort', 'ascending');
      cy.get('table[data-ouia-safe="true"]').should('exist');
    } else {
      if (isAlreadyAscending) {
        cy.get(selector).find('button').click();
      } else if (!isAlreadyDescending) {
        cy.get(selector).find('button').click();
        cy.get(selector).should('have.attr', 'aria-sort', 'ascending');
        cy.get('table[data-ouia-safe="true"]').should('exist');
        cy.get(selector).find('button').click();
      }
      cy.get(selector).should('have.attr', 'aria-sort', 'descending');
      cy.get('table[data-ouia-safe="true"]').should('exist');
    }
  });

  let sortedValues = _.map(
    _.orderBy(data, [sortingField], [order === 'descending' ? 'desc' : 'asc']),
    dataField,
  );

  cy.get(`td[data-label="${columnField}"]`)
    .then(($els) => {
      return _.map(Cypress.$.makeArray($els), 'innerText');
    })
    .should('deep.equal', sortedValues);
}

function cypressApplyFilters(filters, filtersConf) {
  for (const [key, value] of Object.entries(filters)) {
    const item = filtersConf[key];
    // open filter selector
    cy.get('div.ins-c-primary-toolbar__filter')
      .find(
        'button[class*="pf-v6-c-menu-toggle ins-c-conditional-filter__group"]',
      )
      .click();

    // select appropriate filter
    cy.get('ul[class=pf-v6-c-menu__list]').contains(item.selectorText).click();

    // fill appropriate filter
    if (item.type === 'input') {
      cy.get('input[data-ouia-component-id=ConditionalFilter]').type(value);
    } else if (item.type === 'checkbox') {
      cy.get('[class*=pf-v6-c-menu-toggle][aria-label="Options menu"]').click();
      value.forEach((it) => {
        cy.get('ul[class=pf-v6-c-menu__list]')
          .find('label')
          .contains(it)
          .parent()
          .find('input[type=checkbox]')
          .check();
      });
      // close dropdown again
      cy.get('[class*=pf-v6-c-menu-toggle][aria-label="Options menu"]').click();
    } else if (item.type == 'radio') {
      cy.get('[class*=pf-v6-c-menu-toggle][aria-label="Options menu"]').click();
      cy.get('ul[class=pf-v6-c-menu__list]')
        .find('label')
        .contains(value)
        .parent()
        .find('input[type=radio]')
        .check();
    } else if (item.type === 'singleSelect') {
      cy.get('[class*=pf-v6-c-menu-toggle][aria-label="Options menu"]').click();
      cy.get('ul[class=pf-v6-c-menu__list]')
        .find('span')
        .contains(value)
        .parent()
        .parent()
        .click();
    } else {
      throw `${item.type} not recognized`;
    }
  }
}

//function and filters config for testing filters
function* cumulativeCombinations(arr, current = []) {
  let i = 0;
  while (i < arr.length) {
    let next = current.concat(arr[i]);
    yield next;
    i++;
    const remaining = arr.slice(i);
    if (remaining.length) {
      yield* cumulativeCombinations(remaining, next);
    }
  }
}

function selectConditionalFilterOption(option) {
  cy.get(CONDITIONAL_FILTER_TOGGLE).click();
  cy.get(PT_CONDITIONAL_FILTER_LIST).contains(option).click();
}

function selectRandomEnabledRows({ rows, numberOfRowsToSelect }) {
  const allRows = Array.from(rows[0].querySelectorAll('tr'));

  const enabledRows = allRows.filter((row) => {
    const checkbox = row.querySelector('input[type="checkbox"]');
    if (checkbox && !checkbox.hasAttribute('disabled')) {
      return true;
    }
  });
  const rowCount = enabledRows.length;

  const maxRowsToSelect = Math.min(numberOfRowsToSelect, rowCount);

  for (let i = 0; i < maxRowsToSelect; i++) {
    enabledRows[i].querySelector('input[type="checkbox"]').click();
  }
}

const itExportsDataToFile = (jsonData, filenamePrefix) => {
  it('exports data to JSON and CSV files', () => {
    cy.clock(Date.now(), ['Date']);

    // the toggle of the export dropdown has aria-label of "Export"
    // the actual dropdown has ouiaId of "Export"

    cy.get('[aria-label=Export]').click();

    cy.get('[data-ouia-component-id=Export] .pf-v6-c-menu__item').should(
      'have.length',
      3,
    );

    cy.get('[data-ouia-component-id=Export] .pf-v6-c-menu__item')
      .contains('Export to JSON')
      .click();

    cy.get('[aria-label=Export]').click();

    cy.get('[data-ouia-component-id=Export] .pf-v6-c-menu__item')
      .contains('Export to CSV')
      .click();

    const formattedDate =
      new Date().toISOString().replace(/[T:]/g, '-').split('.')[0] + '-utc';

    cy.readFile(`cypress/downloads/${filenamePrefix + formattedDate}.json`)
      .should('exist')
      .should('deep.equal', jsonData);

    // CSV data is not mocked so it's filled with JSON in the test, we just test
    // its existence, not its contents
    cy.readFile(
      `cypress/downloads/${filenamePrefix + formattedDate}.csv`,
    ).should('exist');
  });
};

const removeAllFilterChipsPf6 = () => {
  cy.get('body').then(($body) => {
    const chips = $body.find(
      '.ins-c-chip-filters .pf-v6-c-label-group .pf-v6-c-label button',
    );
    if (chips.length > 0) {
      cy.get(
        '.ins-c-chip-filters .pf-v6-c-label-group .pf-v6-c-label button',
      )
        .eq(0)
        .click();
      removeAllFilterChipsPf6();
    }
  });
};

/**
 * Custom hasChip implementation for PatternFly v6
 * The FilterChips component renders Label components without OUIA attributes,
 * so we need to use PF6 class selectors instead of data-ouia-component-type
 */
const hasChip = (name, value) => {
  cy.contains(CHIP_GROUP, name).parent().contains('.pf-v6-c-label', value);
};

/**
 * Verifies filter application at both the DOM layer (chip) and Network layer (query param)
 * @param {Object} config
 * @param {string} [config.chipGroup] - Name of the chip group (e.g., 'Systems impacted')
 * @param {string} [config.chipValue] - Value inside the chip (e.g., '1 or more')
 * @param {string} config.paramName - Expected query parameter name (e.g., 'impacting')
 * @param {string|string[]} config.paramValue - Expected query parameter value (e.g., 'true')
 * @param {string} [config.alias='@getRules'] - Cypress intercept alias to wait on
 */
const assertFilterApplied = ({
  chipGroup,
  chipValue,
  paramName,
  paramValue,
  alias = '@getRules',
}) => {
  if (chipGroup && chipValue) {
    hasChip(chipGroup, chipValue);
  }

  cy.wait(alias).then(({ request }) => {
    const url = new URL(request.url);
    if (Array.isArray(paramValue)) {
      expect(url.searchParams.getAll(paramName)).to.deep.equal(paramValue);
    } else {
      expect(url.searchParams.get(paramName)).to.equal(String(paramValue));
    }
  });
};

export {
  checkSorting,
  cypressApplyFilters,
  cumulativeCombinations,
  selectRandomEnabledRows,
  selectConditionalFilterOption,
  itExportsDataToFile,
  removeAllFilterChipsPf6,
  hasChip,
  assertFilterApplied,
};
