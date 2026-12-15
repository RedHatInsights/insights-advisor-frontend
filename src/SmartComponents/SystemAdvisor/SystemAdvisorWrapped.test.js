import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import SystemAdvisorWrapped from './SystemAdvisorWrapped';
import { EnvironmentContext } from '../../App';

jest.mock('../../App', () => {
  const React = require('react');
  return {
    EnvironmentContext: React.createContext({}),
  };
});

jest.mock('../../Messages', () => ({
  ...jest.requireActual('../../Messages'),
  permsTitle: { defaultMessage: 'You do not have access to Recommendations' },
  permsBody: { defaultMessage: 'Contact your organization administrator' },
}));

jest.mock('./SystemAdvisor', () => {
  const PropTypes = require('prop-types');
  const MockSystemAdvisor = (props) => {
    return (
      <div
        data-testid="system-advisor-mock"
        data-inventory-id={props.inventoryId}
        data-entity-id={props.entity?.id}
      >
        SystemAdvisor Mock
      </div>
    );
  };
  MockSystemAdvisor.propTypes = {
    inventoryId: PropTypes.string,
    entity: PropTypes.shape({
      id: PropTypes.string,
    }),
  };
  return MockSystemAdvisor;
});

describe('SystemAdvisorWrapped', () => {
  const mockResponse = {
    insights_attributes: {
      uuid: 'test-uuid-1234',
    },
  };

  it('renders MessageState when isAllowedToViewRec is false', () => {
    const envContext = {
      isAllowedToViewRec: false,
    };

    render(
      <EnvironmentContext.Provider value={envContext}>
        <SystemAdvisorWrapped response={mockResponse} />
      </EnvironmentContext.Provider>,
    );

    expect(
      screen.getByText('You do not have access to Recommendations'),
    ).toBeInTheDocument();
    expect(screen.queryByTestId('system-advisor-mock')).not.toBeInTheDocument();
  });

  it('renders SystemAdvisor when isAllowedToViewRec is true', () => {
    const envContext = {
      isAllowedToViewRec: true,
    };

    render(
      <EnvironmentContext.Provider value={envContext}>
        <SystemAdvisorWrapped response={mockResponse} />
      </EnvironmentContext.Provider>,
    );

    const advisor = screen.getByTestId('system-advisor-mock');
    expect(advisor).toBeInTheDocument();
    expect(advisor).toHaveAttribute('data-inventory-id', 'test-uuid-1234');
    expect(advisor).toHaveAttribute('data-entity-id', 'test-uuid-1234');
  });
});
