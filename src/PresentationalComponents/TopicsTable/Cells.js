import React from 'react';
import PropTypes from 'prop-types';
import { Label } from '@patternfly/react-core/dist/esm/components/Label/Label';
import { StarIcon } from '@patternfly/react-icons';
import Link from '@redhat-cloud-services/frontend-components/InsightsLink';

export const Name = ({ name, slug }) => (
  <Link to={`/topics/${slug}`}>{name}</Link>
);

Name.propTypes = {
  name: PropTypes.string,
  slug: PropTypes.string,
};

export const Featured = ({ featured }) => {
  return featured ? (
    <Label className="pf-m-compact" color="blue" icon={<StarIcon />}>
      Featured
    </Label>
  ) : null;
};

Featured.propTypes = {
  featured: PropTypes.bool,
};

export const AffectedSystems = ({ impacted_systems_count, slug }) => (
  <span className="pf-m-center">
    <Link to={`/topics/${slug}`}>{impacted_systems_count}</Link>
  </span>
);

AffectedSystems.propTypes = {
  impacted_systems_count: PropTypes.number,
  slug: PropTypes.string,
};
