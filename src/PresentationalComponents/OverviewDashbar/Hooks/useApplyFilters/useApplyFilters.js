import { useDispatch } from 'react-redux';
import {
  updateRecFilters,
  filtersInitialState,
} from '../../../../Services/Filters';
import {
  INCIDENTS,
  IMPORTANT_RECOMMENDATIONS,
  CRITICAL_RECOMMENDATIONS,
  IMPORTANT_TAG,
  CRITICAL_TAG,
  SEVERITY_MAP,
  RECOMMENDATIONS_TAB,
} from '../../../../AppConstants';

function useApplyFilters(changeTab) {
  const dispatch = useDispatch();

  const { recState: defaultFilters } = filtersInitialState;

  const applyFilters = (addedFilters) => {
    dispatch(updateRecFilters({ ...defaultFilters, ...addedFilters }));
  };

  const onClickFilterByName = (title) => {
    switch (title) {
      case INCIDENTS:
        applyFilters({ incident: true });
        changeTab(RECOMMENDATIONS_TAB);
        break;
      case CRITICAL_RECOMMENDATIONS:
        applyFilters({ total_risk: SEVERITY_MAP[CRITICAL_TAG] });
        changeTab(RECOMMENDATIONS_TAB);
        break;
      case IMPORTANT_RECOMMENDATIONS:
        applyFilters({ total_risk: SEVERITY_MAP[IMPORTANT_TAG] });
        changeTab(RECOMMENDATIONS_TAB);
        break;
      default:
        break;
    }
  };

  return { onClickFilterByName };
}

export default useApplyFilters;
