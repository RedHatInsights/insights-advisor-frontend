import { createSlice } from '@reduxjs/toolkit';

// NOTE: `recState` and its `updateRecFilters` action were removed once the
// RulesTable moved to `bastilian-tabletools`, which owns its own filter state.
// Nothing read `filters.recState` any more.
export const filtersInitialState = {
  sysState: { sort: '-last_seen', limit: 20, offset: 0 },
  selectedTags: [],
  workloads: {},
};

const filters = createSlice({
  name: 'filters',
  initialState: filtersInitialState,
  reducers: {
    updateSysFilters(state, action) {
      state.sysState = action.payload;
    },
    updateTags(state, action) {
      state.selectedTags = action.payload;
    },
    updateWorkloads(state, action) {
      state.workloads = action.payload;
    },
  },
});

export const { updateSysFilters, updateTags, updateWorkloads } =
  filters.actions;

export default filters.reducer;
