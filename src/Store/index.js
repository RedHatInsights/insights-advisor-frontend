import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { entitiesDetailsReducer, systemReducer } from './AppReducer';

import { Acks } from '../Services/Acks';
import { Recs } from '../Services/Recs';
import { Systems } from '../Services/Systems';
import { Topics } from '../Services/Topics';
import filters from '../Services/Filters';
import promiseMiddleware from 'redux-promise-middleware';
import { SystemVariety } from '../Services/SystemVariety';

const reducer = {
  [Recs.reducerPath]: Recs.reducer,
  [Topics.reducerPath]: Topics.reducer,
  [Systems.reducerPath]: Systems.reducer,
  [Acks.reducerPath]: Acks.reducer,
  [SystemVariety.reducerPath]: SystemVariety.reducer,
  filters,
  systemReducer: systemReducer([], {}),
  entitiesDetailsReducer: entitiesDetailsReducer({}),
};

const getMiddlewares = (appMiddlewares) => {
  const middlewares = [
    promiseMiddleware,
    Recs.middleware,
    Systems.middleware,
    Topics.middleware,
    Acks.middleware,
    SystemVariety.middleware,
    ...appMiddlewares,
  ];

  return (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [
          'LOAD_ENTITIES',
          'LOAD_ENTITY',
          'CLEAR_FILTERS',
          'LOAD_ENTITY_FULFILLED',
          'LOAD_ENTITIES_FULFILLED',
        ],
      },
      immutableCheck: {
        ignoredPaths: ['entities'],
      },
    }).concat(
      ...middlewares.filter((middleware) => typeof middleware !== 'undefined'),
    );
};

const initStore = (appMiddlewares = []) =>
  configureStore({
    reducer,
    middleware: getMiddlewares(appMiddlewares),
  });

const updateReducers = (newReducers = {}) =>
  combineReducers({
    ...reducer,
    ...newReducers,
  });

export { initStore, updateReducers };
