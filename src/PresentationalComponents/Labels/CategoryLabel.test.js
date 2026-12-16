import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import CategoryLabel from './CategoryLabel';

const renderWithIntl = (component) => {
  return render(<IntlProvider locale="en">{component}</IntlProvider>);
};

describe('CategoryLabel', () => {
  it('returns null when labelList is empty array', () => {
    const { container } = renderWithIntl(<CategoryLabel labelList={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('returns null when labelList is undefined or null', () => {
    const { container: container1 } = renderWithIntl(<CategoryLabel />);
    expect(container1).toBeEmptyDOMElement();

    const { container: container2 } = renderWithIntl(
      <CategoryLabel labelList={null} />,
    );
    expect(container2).toBeEmptyDOMElement();
  });

  it('returns null when labelList contains objects without id', () => {
    const { container } = renderWithIntl(
      <CategoryLabel labelList={[{ name: 'no-id' }, null, undefined]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders correct label for each category id', () => {
    // 1: Availability
    const { unmount: unmount1 } = renderWithIntl(
      <CategoryLabel labelList={[{ id: 1 }]} />,
    );
    expect(screen.getByText('Availability')).toBeInTheDocument();
    unmount1();

    // 2: Security
    const { unmount: unmount2 } = renderWithIntl(
      <CategoryLabel labelList={[{ id: 2 }]} />,
    );
    expect(screen.getByText('Security')).toBeInTheDocument();
    unmount2();

    // 3: Stability
    const { unmount: unmount3 } = renderWithIntl(
      <CategoryLabel labelList={[{ id: 3 }]} />,
    );
    expect(screen.getByText('Stability')).toBeInTheDocument();
    unmount3();

    // 4: Performance
    const { unmount: unmount4 } = renderWithIntl(
      <CategoryLabel labelList={[{ id: 4 }]} />,
    );
    expect(screen.getByText('Performance')).toBeInTheDocument();
    unmount4();
  });

  it('renders multiple categories sorted by frequency', () => {
    const { unmount } = renderWithIntl(
      <CategoryLabel labelList={[{ id: 2 }, { id: 1 }, { id: 2 }]} />,
    );
    expect(screen.getByText('Security')).toBeInTheDocument();
    expect(screen.queryByText('Availability')).not.toBeInTheDocument();
    unmount();

    renderWithIntl(
      <CategoryLabel labelList={[{ id: 1 }, { id: 2 }, { id: 1 }]} />,
    );
    expect(screen.getByText('Availability')).toBeInTheDocument();
    expect(screen.queryByText('Security')).not.toBeInTheDocument();
  });
});
