import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Content } from '@patternfly/react-core';
import messages from '../../Messages';

/**
 * @typedef {Object} EmptyStateMessageEntry
 * @property {React.ReactElement} title - Formatted title component
 * @property {React.ReactElement} body - Formatted message body component
 */

/**
 * Returns a mapping of localized title and body elements for RulesTable empty states based on rule status.
 *
 * @returns {Record<'enabled'|'disabled'|'rhdisabled'|'default', EmptyStateMessageEntry>} Status-to-message mapping
 */
export const messageMapping = () => {
  const title = <FormattedMessage {...messages.rulesTableNoRuleHitsTitle} />;

  return {
    enabled: {
      title,
      body: (
        <>
          <Content component="p">
            <FormattedMessage
              {...messages.rulesTableNoRuleHitsEnabledRulesBody}
            />
          </Content>
          <Content component="p">
            <FormattedMessage
              {...messages.rulesTableNoRuleHitsEnabledRulesBodySecondLine}
            />
          </Content>
        </>
      ),
    },
    disabled: {
      title,
      body: (
        <>
          <Content component="p">
            <FormattedMessage
              {...messages.rulesTableNoRuleHitsDisabledRulesBody}
            />
          </Content>
        </>
      ),
    },
    rhdisabled: {
      title,
      body: (
        <Content component="p">
          <FormattedMessage
            {...messages.rulesTableNoRuleHitsRedHatDisabledRulesBody}
          />
        </Content>
      ),
    },
    default: {
      title,
      body: (
        <Content component="p">
          <FormattedMessage {...messages.noRecommendations} />
        </Content>
      ),
    },
  };
};

/**
 * Derives default impacting and update method filters based on whether edge devices are present.
 *
 * @param {boolean} [hasEdgeDevices] - Whether the inventory context includes edge systems
 * @returns {{ impacting: string[], update_method?: string[] }} Filter parameters
 */
export const getDefaultImpactingFilter = (hasEdgeDevices) =>
  hasEdgeDevices
    ? { update_method: ['ostree', 'dnfyum'], impacting: ['true'] }
    : { impacting: ['true'] };
