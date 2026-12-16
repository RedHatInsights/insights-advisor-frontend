import React, { useContext } from 'react';
import PropTypes from 'prop-types';
import { DateFormat } from '@redhat-cloud-services/frontend-components/DateFormat';
import CategoryLabel from '../Labels/CategoryLabel';
import RuleLabels from '../Labels/RuleLabels';
import { InsightsLabel } from '@redhat-cloud-services/frontend-components/InsightsLabel';
import InsightsLink from '@redhat-cloud-services/frontend-components/InsightsLink';
import { Link } from 'react-router-dom';
import {
  Tooltip,
  TooltipPosition,
} from '@patternfly/react-core/dist/esm/components/Tooltip/Tooltip';
import * as AppConstants from '../../AppConstants';
import { EnvironmentContext } from '../../App';

/**
 * Link to a recommendation that works in both environments.
 *
 * IOP (chromeless) is served from Satellite under `/foreman_rh_cloud`, where
 * `InsightsLink` (which resolves the console app's bundle path) does not apply.
 */
const RecommendationLink = ({ rule_id, children }) => {
  const envContext = useContext(EnvironmentContext);

  return envContext?.loadChromeless ? (
    <Link to={`/foreman_rh_cloud/recommendations/${rule_id}`}>{children}</Link>
  ) : (
    <InsightsLink to={`/recommendations/${rule_id}`}>{children}</InsightsLink>
  );
};

RecommendationLink.propTypes = {
  rule_id: PropTypes.string.isRequired,
  children: PropTypes.node,
};

/**
 * Cell component for Recommendation name/description
 * Shows: Link to recommendation + RuleLabels (incident, playbook, etc.)
 */
export const RecommendationCell = (props) => {
  const { rule_id, description } = props;

  return (
    <span>
      <RecommendationLink rule_id={rule_id}>{description}</RecommendationLink>
      <RuleLabels rule={props} isCompact />
    </span>
  );
};

RecommendationCell.propTypes = {
  rule_id: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
};

/**
 * Cell component for Modified date
 * Shows: Relative date format (e.g., "2 days ago")
 */
export const ModifiedCell = ({ publish_date }) => {
  return <DateFormat date={publish_date} variant="relative" />;
};

ModifiedCell.propTypes = {
  publish_date: PropTypes.string.isRequired,
};

/**
 * Cell component for Category
 * Shows: Category icon + label
 */
export const CategoryCell = ({ category }) => {
  return <CategoryLabel labelList={[category]} isCompact />;
};

CategoryCell.propTypes = {
  category: PropTypes.object.isRequired,
};

/**
 * Cell component for Total Risk
 * Shows: Risk badge with tooltip explanation
 */
export const TotalRiskCell = ({ total_risk }) => {
  return (
    <Tooltip
      position={TooltipPosition.bottom}
      content={
        <>
          The total risk of this remediation is
          <strong> {AppConstants.TOTAL_RISK_LABEL_LOWER[total_risk]}</strong>,
          based on the combination of likelihood and impact to remediate.
        </>
      }
    >
      <InsightsLabel value={total_risk} isCompact />
    </Tooltip>
  );
};

TotalRiskCell.propTypes = {
  total_risk: PropTypes.number.isRequired,
};

/**
 * Cell component for Systems Exposed count
 * Shows: Link to recommendation (if enabled) or plain count (if disabled)
 */
export const SystemsCell = ({
  rule_status,
  rule_id,
  impacted_systems_count,
}) => {
  if (rule_status !== 'enabled') {
    return <span>{(impacted_systems_count ?? 0).toLocaleString()}</span>;
  }

  return (
    <RecommendationLink rule_id={rule_id}>
      {(impacted_systems_count ?? 0).toLocaleString()}
    </RecommendationLink>
  );
};

SystemsCell.propTypes = {
  rule_status: PropTypes.string.isRequired,
  rule_id: PropTypes.string.isRequired,
  impacted_systems_count: PropTypes.number.isRequired,
};

/**
 * Cell component for Remediation type
 * Shows: "Playbook" or "Manual" based on playbook_count
 */
export const RemediationCell = ({ playbook_count }) => {
  return (
    <div className="ins-c-center-text">
      {playbook_count ? 'Playbook' : 'Manual'}
    </div>
  );
};

RemediationCell.propTypes = {
  playbook_count: PropTypes.number.isRequired,
};
