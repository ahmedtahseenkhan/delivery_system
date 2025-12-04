import { ServiceType } from '@prisma/client';

export type LogicalOp = 'AND' | 'OR';

export type RuleOperator =
  | 'equals'
  | 'not_equals'
  | 'greater_than'
  | 'less_than'
  | 'contains';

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
  name?: string;
  fromStatus: string;
  toStatus: string;
  serviceTypes?: ServiceType[];
  conditions?: ConditionGroup;
  actions: Action[];
}

export interface StatusChangeEvent {
  oldStatus: string;
  newStatus: string;
  order: Record<string, any>;
  meta?: Record<string, any>;
  context?: Record<string, any>;
}

export interface RuntimeContext {
  order: Record<string, any>;
  meta?: Record<string, any>;
  context?: Record<string, any>;
  input?: Record<string, any>;
  oldStatus: string;
  newStatus: string;
}

export type RegisteredFunction = (args: any[], ctx: RuntimeContext) => any | Promise<any>;

export interface FunctionRegistry {
  register(name: string, fn: RegisteredFunction): void;
  get(name: string): RegisteredFunction | undefined;
}

export interface TemplateResolutionResult<T = any> {
  value: T;
  inputKeys: Set<string>;
}

export interface TemplateResolver {
  resolveValue<T = any>(value: T, ctx: RuntimeContext): TemplateResolutionResult<T>;
}

export type ActionHandler = (
  action: Action,
  resolvedParams: any,
  ctx: RuntimeContext,
) => Promise<any>;

export interface ActionExecutor {
  register(type: string, handler: ActionHandler): void;
  execute(action: Action, resolvedParams: any, ctx: RuntimeContext): Promise<any>;
}

export interface RuleLoader {
  loadRules(params: { fromStatus: string; toStatus: string }): Promise<Rule[]>;
}

const getPath = (source: any, path: string): any => {
  if (!source || !path) return undefined;
  return path.split('.').reduce<any>((acc, key) => {
    if (acc === null || acc === undefined) return undefined;
    if (typeof acc !== 'object') return undefined;
    return (acc as Record<string, any>)[key];
  }, source);
};

const getFromRuntimeContext = (ctx: RuntimeContext, path: string): any => {
  const [root, ...rest] = path.split('.');
  const subPath = rest.join('.');
  switch (root) {
    case 'order':
      return getPath(ctx.order, subPath);
    case 'meta':
      return getPath(ctx.meta, subPath);
    case 'context':
      return getPath(ctx.context, subPath);
    case 'input':
      return getPath(ctx.input, subPath);
    case 'old_status':
      return ctx.oldStatus;
    case 'new_status':
      return ctx.newStatus;
    default:
      return undefined;
  }
};

export class DefaultFunctionRegistry implements FunctionRegistry {
  private readonly fns = new Map<string, RegisteredFunction>();

  constructor() {
    this.register('isWeekend', (args: any[]) => {
      const value = args[0];
      if (!value) return false;
      const d = new Date(value);
      const day = d.getDay();
      return day === 0 || day === 6;
    });
  }

  register(name: string, fn: RegisteredFunction): void {
    this.fns.set(name, fn);
  }

  get(name: string): RegisteredFunction | undefined {
    return this.fns.get(name);
  }
}

export class DefaultTemplateResolver implements TemplateResolver {
  resolveValue<T = any>(value: T, ctx: RuntimeContext): TemplateResolutionResult<T> {
    const inputKeys = new Set<string>();

    const resolveInner = (val: any): any => {
      if (val === null || val === undefined) return val;
      if (typeof val === 'string') {
        const templateRegex = /\{\{\s*([^}]+)\s*\}\}/g;
        let match: RegExpExecArray | null;
        let result = val;
        const matches: Array<{ fullMatch: string; expr: string; value: any }> = [];

        while ((match = templateRegex.exec(val)) !== null) {
          const expr = match[1].trim();
          let resolvedValue: any;

          if (expr.startsWith('input.')) {
            const key = expr.substring('input.'.length);
            if (key) {
              inputKeys.add(key);
              resolvedValue = ctx.input && key in ctx.input ? ctx.input[key] : match[0];
            }
          } else if (expr.startsWith('order.') || expr.startsWith('meta.') || expr.startsWith('context.')) {
            resolvedValue = getFromRuntimeContext(ctx, expr);
          } else if (expr === 'old_status' || expr === 'new_status') {
            resolvedValue = getFromRuntimeContext(ctx, expr);
          }

          matches.push({ fullMatch: match[0], expr, value: resolvedValue });
        }

        // If the entire string is a single template variable, return the actual value
        if (matches.length === 1 && val.trim() === matches[0].fullMatch) {
          return matches[0].value !== undefined && matches[0].value !== null ? matches[0].value : '';
        }

        // Otherwise, do string replacement
        for (const m of matches) {
          result = result.replace(m.fullMatch, m.value !== undefined && m.value !== null ? String(m.value) : '');
        }

        return result;
      }
      if (Array.isArray(val)) {
        return val.map((item) => resolveInner(item));
      }
      if (typeof val === 'object') {
        const out: Record<string, any> = {};
        for (const [k, v] of Object.entries(val)) {
          out[k] = resolveInner(v);
        }
        return out;
      }
      return val;
    };

    const resolved = resolveInner(value);
    return { value: resolved as T, inputKeys };
  }
}

const isFunctionCall = (expr: string): boolean => {
  return /^[a-zA-Z_][a-zA-Z0-9_]*\(.*\)$/.test(expr.trim());
};

const parseFunctionCall = (expr: string): { name: string; args: string[] } | null => {
  const trimmed = expr.trim();
  const match = /^([a-zA-Z_][a-zA-Z0-9_]*)\((.*)\)$/.exec(trimmed);
  if (!match) return null;
  const name = match[1];
  const argsStr = match[2].trim();
  if (!argsStr) return { name, args: [] };
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inString: string | null = null;
  for (let i = 0; i < argsStr.length; i += 1) {
    const ch = argsStr[i];
    if (inString) {
      current += ch;
      if (ch === inString) inString = null;
      continue;
    }
    if (ch === '"' || ch === '\'') {
      inString = ch;
      current += ch;
      continue;
    }
    if (ch === '(') {
      depth += 1;
      current += ch;
      continue;
    }
    if (ch === ')') {
      depth -= 1;
      current += ch;
      continue;
    }
    if (ch === ',' && depth === 0) {
      args.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) args.push(current.trim());
  return { name, args };
};

const parseLiteralOrPath = (token: string, ctx: RuntimeContext): any => {
  const t = token.trim();
  if (t === 'true') return true;
  if (t === 'false') return false;
  if (t === 'null') return null;
  if (!Number.isNaN(Number(t)) && t !== '') return Number(t);
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith('\'') && t.endsWith('\''))) {
    return t.substring(1, t.length - 1);
  }
  return getFromRuntimeContext(ctx, t);
};

export class DefaultConditionEvaluator {
  constructor(
    private readonly templateResolver: TemplateResolver,
    private readonly functionRegistry: FunctionRegistry,
  ) { }

  private async evaluateOperand(raw: any, ctx: RuntimeContext): Promise<any> {
    const { value } = this.templateResolver.resolveValue(raw, ctx);
    if (typeof value === 'string' && isFunctionCall(value)) {
      const parsed = parseFunctionCall(value);
      if (!parsed) return value;
      const fn = this.functionRegistry.get(parsed.name);
      if (!fn) return value;
      const args = parsed.args.map((arg) => parseLiteralOrPath(arg, ctx));
      return fn(args, ctx);
    }
    return value;
  }

  private async evaluateCondition(cond: Condition, ctx: RuntimeContext): Promise<boolean> {
    const left = await this.evaluateOperand(cond.leftOperand, ctx);
    const right = cond.rightOperand !== undefined ? await this.evaluateOperand(cond.rightOperand, ctx) : undefined;
    switch (cond.operator) {
      case 'equals':
        return left === right;
      case 'not_equals':
        return left !== right;
      case 'greater_than':
        return Number(left) > Number(right);
      case 'less_than':
        return Number(left) < Number(right);
      case 'contains':
        if (Array.isArray(left)) return left.includes(right);
        if (typeof left === 'string') return left.includes(String(right));
        return false;
      default:
        return false;
    }
  }

  private async evaluateGroup(group: ConditionGroup | undefined, ctx: RuntimeContext): Promise<boolean> {
    if (!group) return true;
    const { op, conditions } = group;
    if (op === 'AND') {
      for (const c of conditions) {
        const res = 'op' in (c as any)
          ? await this.evaluateGroup(c as ConditionGroup, ctx)
          : await this.evaluateCondition(c as Condition, ctx);
        if (!res) return false;
      }
      return true;
    }
    for (const c of conditions) {
      const res = 'op' in (c as any)
        ? await this.evaluateGroup(c as ConditionGroup, ctx)
        : await this.evaluateCondition(c as Condition, ctx);
      if (res) return true;
    }
    return false;
  }

  evaluate(group: ConditionGroup | undefined, ctx: RuntimeContext): Promise<boolean> {
    return this.evaluateGroup(group, ctx);
  }
}

export class DefaultActionExecutor implements ActionExecutor {
  private readonly handlers = new Map<string, ActionHandler>();

  register(type: string, handler: ActionHandler): void {
    this.handlers.set(type, handler);
  }

  async execute(action: Action, resolvedParams: any, ctx: RuntimeContext): Promise<any> {
    const handler = this.handlers.get(action.type);
    if (!handler) {
      return null;
    }
    return handler(action, resolvedParams, ctx);
  }
}

export class InMemoryRuleLoader implements RuleLoader {
  constructor(private readonly rules: Rule[]) { }

  async loadRules(params: { fromStatus: string; toStatus: string }): Promise<Rule[]> {
    const { fromStatus, toStatus } = params;
    return this.rules.filter((rule) => {
      if (rule.fromStatus !== fromStatus) return false;
      if (rule.toStatus !== toStatus) return false;
      return true;
    });
  }
}

export type EngineResult =
  | {
    type: 'input_required';
    ruleId: string;
    requiredInputs: string[];
    actions: Action[];
  }
  | {
    type: 'actions_executed';
    ruleId: string;
    executed: any[];
  }
  | {
    type: 'no_match';
  };

export interface StatusTransitionEngineConfig {
  ruleLoader: RuleLoader;
  templateResolver?: TemplateResolver;
  conditionEvaluator?: DefaultConditionEvaluator;
  actionExecutor?: ActionExecutor;
  functionRegistry?: FunctionRegistry;
}

export class StatusTransitionRuleEngine {
  private readonly templateResolver: TemplateResolver;

  private readonly functionRegistry: FunctionRegistry;

  private readonly conditionEvaluator: DefaultConditionEvaluator;

  private readonly actionExecutor: ActionExecutor;

  constructor(private readonly config: StatusTransitionEngineConfig) {
    this.functionRegistry =
      config.functionRegistry ?? new DefaultFunctionRegistry();
    this.templateResolver =
      config.templateResolver ?? new DefaultTemplateResolver();
    this.conditionEvaluator =
      config.conditionEvaluator ?? new DefaultConditionEvaluator(this.templateResolver, this.functionRegistry);
    this.actionExecutor =
      config.actionExecutor ?? new DefaultActionExecutor();
  }

  async handleStatusChange(
    event: StatusChangeEvent,
    input?: Record<string, any>,
  ): Promise<EngineResult[]> {
    const ctx: RuntimeContext = {
      order: event.order,
      meta: event.meta,
      context: event.context,
      input,
      oldStatus: event.oldStatus,
      newStatus: event.newStatus,
    };

    const rules = await this.config.ruleLoader.loadRules({
      fromStatus: event.oldStatus,
      toStatus: event.newStatus,
    });

    if (!rules.length) {
      return [
        {
          type: 'no_match',
        },
      ];
    }

    const results: EngineResult[] = [];

    for (const rule of rules) {
      const matches = await this.conditionEvaluator.evaluate(rule.conditions, ctx);
      if (!matches) continue;

      const requiredInputs = new Set<string>();
      for (const action of rule.actions) {
        const resolved = this.templateResolver.resolveValue(action.params, ctx);
        resolved.inputKeys.forEach((k) => requiredInputs.add(k));
      }

      const missing = Array.from(requiredInputs).filter((k) => !input || !(k in input));

      if (missing.length > 0) {
        results.push({
          type: 'input_required',
          ruleId: rule.id,
          requiredInputs: missing,
          actions: rule.actions,
        });
        continue;
      }

      const executedResults: any[] = [];
      for (const action of rule.actions) {
        const resolved = this.templateResolver.resolveValue(action.params, ctx);
        const result = await this.actionExecutor.execute(action, resolved.value, ctx);
        executedResults.push(result);
      }

      results.push({
        type: 'actions_executed',
        ruleId: rule.id,
        executed: executedResults,
      });
    }

    if (!results.length) {
      return [
        {
          type: 'no_match',
        },
      ];
    }

    return results;
  }
}

const demoRules: Rule[] = [
  {
    id: 'demo_paid_weekday',
    name: 'Paid orders moving to shipped on weekdays',
    fromStatus: 'pending',
    toStatus: 'shipped',
    actions: [
      {
        type: 'create_log',
        params: {
          message:
            'Status changed from {{old_status}} to {{new_status}} for order {{order.id}} by {{meta.userId}}. Reason: {{input.reason}}',
        },
      },
    ],
    conditions: {
      op: 'AND',
      conditions: [
        {
          leftOperand: '{{order.isPaid}}',
          operator: 'equals',
          rightOperand: true,
        },
        {
          leftOperand: 'isWeekend({{order.createdAt}})',
          operator: 'equals',
          rightOperand: false,
        },
      ],
    },
  },
  {
    id: 'demo_requires_comment',
    name: 'Any status change requires comment',
    fromStatus: 'any',
    toStatus: 'any',
    actions: [
      {
        type: 'create_log',
        params: {
          message:
            'Transition from {{old_status}} to {{new_status}} needs comment: {{input.comment}}',
        },
      },
    ],
    conditions: {
      op: 'AND',
      conditions: [],
    },
  },
];

export const createInMemoryDemoEngine = (): StatusTransitionRuleEngine => {
  const loader: RuleLoader = {
    async loadRules(params: { fromStatus: string; toStatus: string }): Promise<Rule[]> {
      const { fromStatus, toStatus } = params;
      return demoRules.filter((rule) => {
        const matchFrom = rule.fromStatus === 'any' || rule.fromStatus === fromStatus;
        const matchTo = rule.toStatus === 'any' || rule.toStatus === toStatus;
        return matchFrom && matchTo;
      });
    },
  };

  const functionRegistry = new DefaultFunctionRegistry();

  const actionExecutor = new DefaultActionExecutor();

  actionExecutor.register('create_log', async (_action, resolvedParams, ctx) => {
    return {
      type: 'log',
      message: resolvedParams.message,
      meta: {
        orderId: ctx.order.id,
        oldStatus: ctx.oldStatus,
        newStatus: ctx.newStatus,
      },
    };
  });

  actionExecutor.register('update_field', async (_action, resolvedParams, ctx) => {
    const updatedOrder = { ...ctx.order } as Record<string, any>;
    const fields = resolvedParams.fields as Record<string, any> | undefined;
    if (fields) {
      Object.entries(fields).forEach(([key, value]) => {
        updatedOrder[key] = value;
      });
    }
    return {
      type: 'update_field',
      updatedOrder,
    };
  });

  actionExecutor.register('run_function', async (_action, resolvedParams, ctx) => {
    const name = resolvedParams.name as string;
    const rawArgs = (resolvedParams.args as any[]) ?? [];
    const fn = functionRegistry.get(name);
    if (!fn) {
      return {
        type: 'run_function',
        function: name,
        error: 'Function not found',
      };
    }
    const result = await fn(rawArgs, ctx);
    return {
      type: 'run_function',
      function: name,
      result,
    };
  });

  return new StatusTransitionRuleEngine({
    ruleLoader: loader,
    functionRegistry,
    actionExecutor,
  });
};
