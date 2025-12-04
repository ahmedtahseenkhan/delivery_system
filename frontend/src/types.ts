export type ServiceType = 'NORMAL' | 'EXPRESS' | 'RETURN' | 'EXCHANGE' | 'INTERNATIONAL' | 'REFUND';

export type RuleOperator = 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains';
export type LogicalOp = 'AND' | 'OR';

export interface Condition {
  leftOperand: string;
  operator: RuleOperator;
  rightOperand?: any;
}

export interface ConditionGroup {
  op: LogicalOp;
  conditions: (Condition | ConditionGroup)[];
}

export interface Action {
  type: string;
  params: Record<string, any>;
}

export interface Rule {
  id: string;
  name: string;
  description?: string | null;
  fromStatus: string;
  toStatus: string;
  priority: number;
  isActive: boolean;
  conditions?: ConditionGroup | null;
  actions: { actions: Action[] };
  createdAt: string;
  updatedAt: string;
}

export interface CreateRuleInput {
  name: string;
  description?: string;
  fromStatus: string;
  toStatus: string;
  priority?: number;
  isActive?: boolean;
  conditions?: ConditionGroup;
  actions: Action[];
}

export interface Status {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  sortOrder: number;
  serviceTypes: ServiceType[];
  isActive: boolean;
}

export interface OrderSummary {
  id: string;
  reference: string;
  serviceType: ServiceType;
  statusId: string;
  branchId: string;
  isPaid: boolean;
  runsheetId?: string | null;
  isRunsheetConfirmed: boolean;
  codAmount?: string | null;
  customerName?: string | null;
  customerPhone?: string | null;
  destination?: string | null;
  status?: Status;
}

export interface TransitionLog {
  id: string;
  orderId: string;
  fromStatus?: Status | null;
  toStatus: Status;
  userId?: string | null;
  role?: string | null;
  message?: string | null;
  createdAt: string;
}

export interface OrderDetail extends OrderSummary {
  transitionLogs: TransitionLog[];
  metadata?: Record<string, unknown>;
}

export interface OrderInput {
  reference: string;
  serviceType: ServiceType;
  branchId: string;
  customerName?: string;
  customerPhone?: string;
  destination?: string;
  codAmount?: number;
}

export interface UserRecord {
  id: string;
  email: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  isActive: boolean;
}

export interface AuthResponse {
  user: UserRecord;
  token: string | null;
}

export interface EngineResult {
  type: 'input_required' | 'actions_executed' | 'no_match';
  ruleId?: string;
  requiredInputs?: string[];
  actions?: Action[];
  executed?: any[];
}
