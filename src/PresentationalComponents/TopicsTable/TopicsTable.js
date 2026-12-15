import React from 'react';
import PropTypes from 'prop-types';
import { TimesCircleIcon } from '@patternfly/react-icons';
import MessageState from '../MessageState/MessageState';
import { StaticTableToolsTable } from 'bastilian-tabletools';
import { SkeletonTable } from '@patternfly/react-component-groups';
import columns from './Columns';
import filters from './Filters';

/**
 * Topics table displaying category groups with client-side filter and sort.
 */
const TopicsTable = ({ props }) => {
  // eslint-disable-next-line react/prop-types
  const { data: topics = [], isLoading, isFetching, isError } = props;

  if (isError) {
    return (
      <MessageState
        icon={TimesCircleIcon}
        title="No topics"
        text="This is a list of topics. Topics are a grouping construct that help users view and manage recommendations at a higher, aggregated level than individual recommendations."
      />
    );
  }

  if (isLoading || isFetching) {
    return <SkeletonTable columns={columns.map((c) => c.title)} />;
  }

  return (
    <StaticTableToolsTable
      items={topics}
      columns={columns}
      filters={{ filterConfig: filters }}
      options={{
        pagination: false,
        perPage: topics.length,
        sortBy: {
          index: 1,
          direction: 'desc',
        },
      }}
    />
  );
};

TopicsTable.propTypes = {
  props: PropTypes.shape({
    data: PropTypes.array.isRequired,
    isLoading: PropTypes.bool.isRequired,
    isFetching: PropTypes.bool.isRequired,
    isError: PropTypes.bool.isRequired,
  }).isRequired,
};

export default TopicsTable;
