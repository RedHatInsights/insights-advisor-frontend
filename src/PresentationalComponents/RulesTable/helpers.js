import React from 'react';
import { FormattedMessage } from 'react-intl';
import { Content } from '@patternfly/react-core';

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
  const title = <FormattedMessage id="rulestable.norulehits.title" />;

  return {
    enabled: {
      title,
      body: (
        <>
          <Content component="p">
            <FormattedMessage id="rulestable.norulehits.enabledrulesbody" />
          </Content>
          <Content component="p">
            <FormattedMessage id="rulestable.norulehits.enabledrulesbodysecondline" />
          </Content>
        </>
      ),
    },
    disabled: {
      title,
      body: (
        <>
          <Content component="p">
            <FormattedMessage id="rulestable.norules.disabledrulesbody" />
          </Content>
        </>
      ),
    },
    rhdisabled: {
      title,
      body: (
        <Content component="p">
          <FormattedMessage id="rulestable.norules.redhatdisabledrulesbody" />
        </Content>
      ),
    },
    default: {
      title,
      body: (
        <Content component="p">
          <FormattedMessage id="noRecommendations" />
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
