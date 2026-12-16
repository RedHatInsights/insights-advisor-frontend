import React from 'react';
import PropTypes from 'prop-types';
import { renderHook } from '@testing-library/react';
import { APIFactory } from '@redhat-cloud-services/javascript-clients-shared';
import { EnvironmentContext } from '../../App';
import { IOP_ENVIRONMENT_CONTEXT, BASE_URL } from '../../AppConstants';
import useAdvisorApi, { basePathPrefix } from './useAdvisorApi';

jest.mock('@redhat-cloud-services/javascript-clients-shared', () => ({
  APIFactory: jest.fn(() => ({ ruleList: jest.fn(), pathway: jest.fn() })),
}));

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/interceptors',
  () => ({
    useAxiosWithPlatformInterceptors: jest.fn(() => 'axios-instance'),
  }),
);

const wrapperFor = (envContext) => {
  const Wrapper = ({ children }) => (
    <EnvironmentContext.Provider value={envContext}>
      {children}
    </EnvironmentContext.Provider>
  );

  Wrapper.propTypes = { children: PropTypes.node };

  return Wrapper;
};

const basePathUsed = () => APIFactory.mock.calls.at(-1)[0];

describe('basePathPrefix', () => {
  it('returns an empty prefix for the console base URL', () => {
    expect(basePathPrefix(BASE_URL)).toBe('');
  });

  it('returns the IOP prefix for the IOP base URL', () => {
    expect(basePathPrefix(IOP_ENVIRONMENT_CONTEXT.BASE_URL)).toBe(
      '/insights_cloud',
    );
  });

  it('returns an empty prefix when the base URL is missing or unexpected', () => {
    expect(basePathPrefix(undefined)).toBe('');
    expect(basePathPrefix('')).toBe('');
    expect(basePathPrefix('/something/else')).toBe('');
  });
});

describe('useAdvisorApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('does not prefix requests in the console environment', () => {
    renderHook(() => useAdvisorApi(), {
      wrapper: wrapperFor({ BASE_URL }),
    });

    expect(basePathUsed()).toBe(window.location.origin);
  });

  it('does not prefix requests when no environment context is provided', () => {
    renderHook(() => useAdvisorApi());

    expect(basePathUsed()).toBe(window.location.origin);
  });

  it('prefixes requests with /insights_cloud in the IOP environment', () => {
    renderHook(() => useAdvisorApi(), {
      wrapper: wrapperFor(IOP_ENVIRONMENT_CONTEXT),
    });

    expect(basePathUsed()).toBe(`${window.location.origin}/insights_cloud`);
  });

  it('returns the requested endpoint', () => {
    const { result } = renderHook(() => useAdvisorApi('ruleList'), {
      wrapper: wrapperFor(IOP_ENVIRONMENT_CONTEXT),
    });

    expect(typeof result.current).toBe('function');
  });
});
