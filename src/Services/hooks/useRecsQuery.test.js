import { convertToArray } from './useRecsQuery';

describe('useRecsQuery - convertToArray', () => {
  it('removes workload from root params and places it in options.params.workload', () => {
    const params = {
      limit: 20,
      offset: 0,
      sort: '-total_risk',
      impacting: 'true',
      workload: ['sap', 'ansible'],
    };

    const result = convertToArray(params);

    expect(result).toHaveLength(1);
    const [converted] = result;

    // Root workload must be stripped to prevent @redhat-cloud-services/insights-client from dropping it
    expect(converted.workload).toBeUndefined();
    expect(converted.limit).toBe(20);
    expect(converted.offset).toBe(0);
    expect(converted.sort).toBe('-total_risk');
    expect(converted.impacting).toBe('true');

    // Placed in options.params.workload
    expect(converted.options.params.workload).toEqual(['sap', 'ansible']);
  });

  it('configures options.paramsSerializer to serialize arrays with repeat format', () => {
    const params = {
      workload: ['sap', 'ansible'],
    };

    const [converted] = convertToArray(params);
    expect(typeof converted.options.paramsSerializer).toBe('function');

    const serialized = converted.options.paramsSerializer({
      workload: ['sap', 'ansible'],
    });
    expect(serialized).toBe('workload=sap&workload=ansible');
  });

  it('passes through params unchanged when workload is undefined', () => {
    const params = {
      limit: 20,
      offset: 0,
      impacting: 'true',
    };

    const [converted] = convertToArray(params);

    expect(converted).toEqual({
      limit: 20,
      offset: 0,
      impacting: 'true',
      options: {},
    });
    expect(converted.options.paramsSerializer).toBeUndefined();
  });

  it('passes through params unchanged when workload is null', () => {
    const params = {
      limit: 20,
      workload: null,
    };

    const [converted] = convertToArray(params);

    expect(converted).toEqual({
      limit: 20,
      options: {},
    });
    expect(converted.options.paramsSerializer).toBeUndefined();
  });

  it('passes through params unchanged when workload is an empty array', () => {
    const params = {
      limit: 20,
      workload: [],
    };

    const [converted] = convertToArray(params);

    expect(converted).toEqual({
      limit: 20,
      options: {},
    });
    expect(converted.options.paramsSerializer).toBeUndefined();
  });

  it('preserves existing options and options.params when tunneling workload', () => {
    const params = {
      workload: ['mssql'],
      options: {
        headers: { 'X-Custom-Header': 'custom-val' },
        params: { existingKey: 'existingVal' },
      },
    };

    const [converted] = convertToArray(params);

    expect(converted.options.headers).toEqual({
      'X-Custom-Header': 'custom-val',
    });
    expect(converted.options.params).toEqual({
      existingKey: 'existingVal',
      workload: ['mssql'],
    });
  });

  it('handles empty params object gracefully', () => {
    const result = convertToArray();

    expect(result).toEqual([{ options: {} }]);
  });
});
