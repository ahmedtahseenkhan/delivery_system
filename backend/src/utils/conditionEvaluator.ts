import { ConditionGroup, ConditionRule, OrderContext, PermissionContext, PrimitiveValue } from '../types/status';

const readValue = (source: unknown, path: string): PrimitiveValue | PrimitiveValue[] | undefined => {
  if (!path) return undefined;
  return path
    .split('.')
    .reduce<unknown>((acc, key) => {
      if (acc === null || acc === undefined) return undefined;
      if (typeof acc !== 'object') return undefined;
      return (acc as Record<string, unknown>)[key];
    }, source) as PrimitiveValue | PrimitiveValue[] | undefined;
};

const compare = (left: PrimitiveValue | PrimitiveValue[] | undefined, rule: ConditionRule): boolean => {
  const { operator, value } = rule;

  switch (operator) {
    case 'eq':
      return left === value;
    case 'neq':
      return left !== value;
    case 'gt':
      return Number(left) > Number(value);
    case 'gte':
      return Number(left) >= Number(value);
    case 'lt':
      return Number(left) < Number(value);
    case 'lte':
      return Number(left) <= Number(value);
    case 'in':
      return Array.isArray(value) ? value.includes(left as PrimitiveValue) : false;
    case 'not_in':
      return Array.isArray(value) ? !value.includes(left as PrimitiveValue) : true;
    case 'is_true':
      return Boolean(left) === true;
    case 'is_false':
      return Boolean(left) === false;
    case 'includes':
      return Array.isArray(left) ? left.includes(value as PrimitiveValue) : false;
    case 'excludes':
      return Array.isArray(left) ? !left.includes(value as PrimitiveValue) : true;
    default:
      return false;
  }
};

const applyConditionGroup = (group: ConditionGroup | undefined, source: unknown): string[] => {
  if (!group) return [];
  const failures: string[] = [];

  if (group.all) {
    group.all.forEach((rule) => {
      const value = readValue(source, rule.field);
      if (!compare(value, rule)) {
        failures.push(rule.message ?? `Rule failed: ${rule.field} ${rule.operator}`);
      }
    });
  }

  if (group.any && group.any.length > 0) {
    const success = group.any.some((rule) => compare(readValue(source, rule.field), rule));
    if (!success) {
      failures.push(group.any.map((rule) => rule.message ?? rule.field).join(' OR '));
    }
  }

  if (group.not) {
    group.not.forEach((rule) => {
      if (compare(readValue(source, rule.field), rule)) {
        failures.push(rule.message ?? `Rule must not match: ${rule.field} ${rule.operator}`);
      }
    });
  }

  return failures;
};

export const evaluateConditions = (params: {
  group: ConditionGroup | undefined;
  order?: OrderContext;
  user?: PermissionContext;
}): string[] => {
  const { group, order, user } = params;
  const source = { order, user };
  return applyConditionGroup(group, source);
};

