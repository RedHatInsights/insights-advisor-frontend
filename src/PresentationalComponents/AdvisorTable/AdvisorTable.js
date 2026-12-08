import React from 'react';
import PropTypes from 'prop-types';
import { BaseTableToolsTable } from 'bastilian-tabletools';
import { useFeatureFlag } from '../../Utilities/Hooks';
import {
  paginationSerialiser,
  sortSerialiser,
  filtersSerialiser,
} from '../../Utilities/tableSerializers';

/**
 * Base Advisor table wrapper establishing project-wide defaults and serializers.
 */
const AdvisorTable = (props) => {
  const isDebugEnabled = useFeatureFlag('advisor.debug');

  const advisorDefaults = {
    options: {
      debug: isDebugEnabled,
      serialisers: {
        pagination: paginationSerialiser,
        sort: sortSerialiser,
        filters: filtersSerialiser,
      },
      variant: 'compact',
      isStickyHeader: true,
      perPage: 20,
    },
  };

  return <BaseTableToolsTable props={props} defaults={advisorDefaults} />;
};

AdvisorTable.propTypes = {
  items: PropTypes.array,
  columns: PropTypes.array,
  total: PropTypes.number,
  filters: PropTypes.object,
  options: PropTypes.object,
  toolbarProps: PropTypes.object,
  defaults: PropTypes.shape({
    columns: PropTypes.array,
    filters: PropTypes.object,
    options: PropTypes.object,
  }),
};

export default AdvisorTable;
