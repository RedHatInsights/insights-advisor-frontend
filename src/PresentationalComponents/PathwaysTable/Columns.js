import {
  Name as NameCell,
  Category as CategoryCell,
  Systems as SystemsCell,
  Reboot as RebootCell,
  RecommendationLevelCell,
} from './Cells';

/**
 * @typedef {Object} PathwaysTableColumn
 * @property {string} title - Column header display title
 * @property {React.ComponentType<any>} Component - React component for rendering cell content
 * @property {string} [sortable] - Backend field name used for sorting queries
 * @property {Record<string, any>} [props] - PatternFly column properties (width, info tooltip, etc.)
 */

/**
 * Column definition for Pathway Name.
 * @type {PathwaysTableColumn}
 */
export const Name = {
  title: 'Name',
  Component: NameCell,
  sortable: 'name',
  props: { width: 45 },
};

/**
 * Column definition for Pathway Category.
 * @type {PathwaysTableColumn}
 */
export const Category = {
  title: 'Category',
  Component: CategoryCell,
};

/**
 * Column definition for impacted Systems count.
 * @type {PathwaysTableColumn}
 */
export const Systems = {
  title: 'Systems',
  Component: SystemsCell,
  sortable: 'impacted_systems_count',
  props: { width: 10 },
};

/**
 * Column definition for Reboot required indicator.
 * @type {PathwaysTableColumn}
 */
export const Reboot = {
  title: 'Reboot',
  Component: RebootCell,
};

/**
 * Column definition for Recommendation Level (urgency).
 * @type {PathwaysTableColumn}
 */
export const RecommendationLevel = {
  title: 'Recommendation level',
  Component: RecommendationLevelCell,
  sortable: 'recommendation_level',
  props: {
    width: 20,
    info: {
      tooltip: `Indicates a recommendation's urgency on a scale of high (fix immediately) to low (fix when convenient). Recommendations levels are constantly re-calculated based on your infrastructure's number of applicable recommendations, associated risks and total number of impacted systems.`,
      tooltipProps: {
        isContentLeftAligned: true,
      },
    },
  },
};

/**
 * Default ordered array of columns for PathwaysTable.
 * @type {PathwaysTableColumn[]}
 */
export default [Name, Category, Systems, Reboot, RecommendationLevel];
