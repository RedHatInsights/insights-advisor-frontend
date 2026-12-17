import React from 'react';
import PropTypes from 'prop-types';
import { renderHook, act } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { useAxiosWithPlatformInterceptors } from '@redhat-cloud-services/frontend-components-utilities/interceptors';
import { EnvironmentContext } from '../../App';
import { IOP_ENVIRONMENT_CONTEXT, BASE_URL } from '../../AppConstants';
import useEnableRule from './useEnableRule';

jest.mock(
  '@redhat-cloud-services/frontend-components-utilities/interceptors',
  () => ({
    useAxiosWithPlatformInterceptors: jest.fn(),
  }),
);

const mockAddNotification = jest.fn();
jest.mock('@redhat-cloud-services/frontend-components-notifications/', () => ({
  useAddNotification: () => mockAddNotification,
}));

const axiosMock = { delete: jest.fn() };

const wrapperFor = (envContext) => {
  const Wrapper = ({ children }) => (
    <IntlProvider locale="en">
      <EnvironmentContext.Provider value={envContext}>
        {children}
      </EnvironmentContext.Provider>
    </IntlProvider>
  );

  Wrapper.propTypes = { children: PropTypes.node };

  return Wrapper;
};

describe('useEnableRule', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    axiosMock.delete.mockResolvedValue({});
    useAxiosWithPlatformInterceptors.mockReturnValue(axiosMock);
  });

  it('deletes the ack from the console base URL', async () => {
    const { result } = renderHook(() => useEnableRule(), {
      wrapper: wrapperFor({ BASE_URL }),
    });

    await act(async () => {
      await result.current.enableRule('test|RULE_ID');
    });

    expect(axiosMock.delete).toHaveBeenCalledWith(
      `${BASE_URL}/ack/test%7CRULE_ID/`,
      expect.any(Object),
    );
  });

  it('deletes the ack from the IOP base URL', async () => {
    const { result } = renderHook(() => useEnableRule(), {
      wrapper: wrapperFor(IOP_ENVIRONMENT_CONTEXT),
    });

    await act(async () => {
      await result.current.enableRule('test|RULE_ID');
    });

    expect(axiosMock.delete).toHaveBeenCalledWith(
      `/insights_cloud/api/insights/v1/ack/test%7CRULE_ID/`,
      expect.any(Object),
    );
  });

  it('falls back to the console base URL without an environment context', async () => {
    const { result } = renderHook(() => useEnableRule(), {
      wrapper: wrapperFor(undefined),
    });

    await act(async () => {
      await result.current.enableRule('rule-1');
    });

    expect(axiosMock.delete).toHaveBeenCalledWith(
      `${BASE_URL}/ack/rule-1/`,
      expect.any(Object),
    );
  });

  it('reports failures without throwing', async () => {
    axiosMock.delete.mockRejectedValue(new Error('boom'));

    const { result } = renderHook(() => useEnableRule(), {
      wrapper: wrapperFor(IOP_ENVIRONMENT_CONTEXT),
    });

    let response;
    await act(async () => {
      response = await result.current.enableRule('rule-1');
    });

    expect(response.success).toBe(false);
    expect(mockAddNotification).toHaveBeenCalledWith(
      expect.objectContaining({ variant: 'danger' }),
    );
  });
});
