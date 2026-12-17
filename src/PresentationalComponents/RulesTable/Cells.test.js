import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MemoryRouter } from 'react-router-dom';
import { EnvironmentContext } from '../../App';
import { RecommendationCell, SystemsCell } from './Cells';

jest.mock('@redhat-cloud-services/frontend-components/InsightsLink', () => {
  const React = require('react');
  const PropTypes = require('prop-types');
  const MockInsightsLink = ({ children, to }) => <a href={to}>{children}</a>;
  MockInsightsLink.propTypes = {
    children: PropTypes.node,
    to: PropTypes.string,
  };
  return { __esModule: true, default: MockInsightsLink };
});

jest.mock('../Labels/RuleLabels', () => () => null);

const renderWithEnv = (ui, envContext = {}) =>
  render(
    <MemoryRouter>
      <EnvironmentContext.Provider value={envContext}>
        {ui}
      </EnvironmentContext.Provider>
    </MemoryRouter>,
  );

describe('RecommendationCell', () => {
  it('links to the console route by default', () => {
    renderWithEnv(
      <RecommendationCell rule_id="rule-1" description="A recommendation" />,
    );

    expect(
      screen.getByRole('link', { name: 'A recommendation' }),
    ).toHaveAttribute('href', '/recommendations/rule-1');
  });

  it('links to the foreman route when chromeless (IOP)', () => {
    renderWithEnv(
      <RecommendationCell rule_id="rule-1" description="A recommendation" />,
      { loadChromeless: true },
    );

    expect(
      screen.getByRole('link', { name: 'A recommendation' }),
    ).toHaveAttribute('href', '/foreman_rh_cloud/recommendations/rule-1');
  });
});

describe('SystemsCell', () => {
  it('links to the console route by default', () => {
    renderWithEnv(
      <SystemsCell
        rule_status="enabled"
        rule_id="rule-1"
        impacted_systems_count={3}
      />,
    );

    expect(screen.getByRole('link', { name: '3' })).toHaveAttribute(
      'href',
      '/recommendations/rule-1',
    );
  });

  it('links to the foreman route when chromeless (IOP)', () => {
    renderWithEnv(
      <SystemsCell
        rule_status="enabled"
        rule_id="rule-1"
        impacted_systems_count={3}
      />,
      { loadChromeless: true },
    );

    expect(screen.getByRole('link', { name: '3' })).toHaveAttribute(
      'href',
      '/foreman_rh_cloud/recommendations/rule-1',
    );
  });

  it('renders a plain count for disabled rules', () => {
    renderWithEnv(
      <SystemsCell
        rule_status="disabled"
        rule_id="rule-1"
        impacted_systems_count={3}
      />,
      { loadChromeless: true },
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
