import { renderHook, act } from '@testing-library/react';

import useApplyFilters from './useApplyFilters';
import {
  CRITICAL_RECOMMENDATIONS,
  IMPORTANT_RECOMMENDATIONS,
  INCIDENTS,
  PATHWAYS,
  RECOMMENDATIONS_TAB,
} from '../../../../AppConstants';

const renderApplyFilters = () => {
  const changeTab = jest.fn();
  const onApplyFilters = jest.fn();
  const { result } = renderHook(() =>
    useApplyFilters(changeTab, onApplyFilters),
  );

  return { changeTab, onApplyFilters, result };
};

describe('useApplyFilters', () => {
  it('requests the incident filter and switches to the recommendations tab', () => {
    const { changeTab, onApplyFilters, result } = renderApplyFilters();

    act(() => result.current.onClickFilterByName(INCIDENTS));

    expect(onApplyFilters).toHaveBeenCalledWith({ incidents: ['true'] });
    expect(changeTab).toHaveBeenCalledWith(RECOMMENDATIONS_TAB);
  });

  it('requests total risk 4 for the critical card', () => {
    const { changeTab, onApplyFilters, result } = renderApplyFilters();

    act(() => result.current.onClickFilterByName(CRITICAL_RECOMMENDATIONS));

    expect(onApplyFilters).toHaveBeenCalledWith({ 'total-risk': ['4'] });
    expect(changeTab).toHaveBeenCalledWith(RECOMMENDATIONS_TAB);
  });

  it('requests total risk 3 for the important card', () => {
    const { changeTab, onApplyFilters, result } = renderApplyFilters();

    act(() => result.current.onClickFilterByName(IMPORTANT_RECOMMENDATIONS));

    expect(onApplyFilters).toHaveBeenCalledWith({ 'total-risk': ['3'] });
    expect(changeTab).toHaveBeenCalledWith(RECOMMENDATIONS_TAB);
  });

  it('ignores cards that do not map to a recommendations filter', () => {
    const { changeTab, onApplyFilters, result } = renderApplyFilters();

    act(() => result.current.onClickFilterByName(PATHWAYS));

    expect(onApplyFilters).not.toHaveBeenCalled();
    expect(changeTab).not.toHaveBeenCalled();
  });

  it('still requests filters when there is no tab to switch to (IOP)', () => {
    // ListIop has no tabs and used to pass a non-function `changeTab`.
    const onApplyFilters = jest.fn();
    const { result } = renderHook(() =>
      useApplyFilters(undefined, onApplyFilters),
    );

    act(() => result.current.onClickFilterByName(INCIDENTS));

    expect(onApplyFilters).toHaveBeenCalledWith({ incidents: ['true'] });
  });

  it('does not throw when no filter consumer is wired up', () => {
    const changeTab = jest.fn();
    const { result } = renderHook(() => useApplyFilters(changeTab));

    expect(() =>
      act(() => result.current.onClickFilterByName(INCIDENTS)),
    ).not.toThrow();
    expect(changeTab).toHaveBeenCalledWith(RECOMMENDATIONS_TAB);
  });
});
