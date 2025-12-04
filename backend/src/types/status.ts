import { ServiceType, Status, StatusTransition } from '@prisma/client';

export type PrimitiveValue = string | number | boolean | null;

export type ConditionOperator =
  | 'eq'
  | 'neq'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'in'
  | 'not_in'
  | 'is_true'
  | 'is_false'
  | 'includes'
  | 'excludes';

export interface ConditionRule {
  field: string;
  operator: ConditionOperator;
  value?: PrimitiveValue | PrimitiveValue[];
  message?: string;
}

export interface ConditionGroup {
  all?: ConditionRule[];
  any?: ConditionRule[];
  not?: ConditionRule[];
}

export interface TransitionConditions {
  order?: ConditionGroup;
  user?: ConditionGroup;
  permissions?: string[];
}

export interface PermissionContext {
  userId: string;
  role: string;
  branchId?: string;
  serviceType: ServiceType;
  tags?: string[];
}

export interface OrderContext {
  id: string;
  reference: string;
  serviceType: ServiceType;
  statusCode: string;
  isPaid: boolean;
  runsheetId?: string | null;
  isRunsheetConfirmed: boolean;
  codAmount?: string | null;
  branchId?: string | null;
  metadata?: Record<string, unknown>;
}

export interface TransitionEvaluation {
  transition: StatusTransition;
  allowed: boolean;
  blockingRules: string[];
  nextStatus: Status;
}

