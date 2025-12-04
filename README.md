# Simplified Rule-Based Delivery Management System

A streamlined, user-friendly system for managing delivery workflows with dynamic rule-based status transitions.

## 🎯 What Changed

This is a **simplified redesign** that removes unnecessary complexity:

### ✅ What's New
- **Unified Rule System** - Single concept replacing StatusTransitions, Permissions, Roles, etc.
- **Visual Rule Builder** - Intuitive UI for managing rules
- **Wildcard Support** - Use "any" for from/to status to create universal rules
- **50% Less Code** - Removed permission complexity

### ❌ What's Removed
- StatusTransition model (replaced by Rule)
- Permission system (Branches, Departments, Roles, UserPermissions)
- Complex user management

## Tech Stack

- **Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL
- **Frontend:** React 18 + Vite, TypeScript, React Query, Zustand

## Features

### Rule Engine
- **Dynamic Conditions** - AND/OR logic with nested groups
- **5 Operators** - equals, not_equals, greater_than, less_than, contains
- **Custom Functions** - Extensible function registry (e.g., `isWeekend()`)
- **Template Variables** - `{{order.*}}`, `{{meta.*}}`, `{{input.*}}`
- **Input Detection** - Automatically prompts for required user input
- **Action System** - create_log, update_field, run_function

### UI Features
- **Rule Management** - Create, edit, delete, activate/deactivate rules
- **Visual Rule Builder** - See all rules at a glance
- **Priority System** - Control rule execution order
- **Status Flow** - Visualize status transitions
- **Scanner Interface** - Barcode scanning with smart suggestions

## Getting Started

### Backend

```bash
cd backend
npm install
npx prisma generate
npm run dev
```

Environment variables (`backend/.env`):

```
DATABASE_URL=postgresql://user:pass@host:5432/delivery?schema=public
PORT=4000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` calls to `http://localhost:4000`.

## API Endpoints

### Rules
- `GET /api/rules` - List all rules
- `GET /api/rules/:id` - Get rule details
- `POST /api/rules` - Create rule
- `PUT /api/rules/:id` - Update rule
- `DELETE /api/rules/:id` - Delete rule
- `POST /api/rules/:id/test` - Test rule with sample data
- `POST /api/rules/evaluate/transition` - Evaluate transition

### Other
- `GET /api/statuses` - List status definitions
- `POST /api/orders` - Create order
- `POST /api/scanner/scan` - Barcode scanner
- `POST /api/auth/login` - Authentication

## Rule Examples

### Example 1: Paid Weekday Orders

```json
{
  "name": "Paid Weekday Orders → Shipped",
  "fromStatus": "pending",
  "toStatus": "shipped",
  "priority": 1,
  "conditions": {
    "op": "AND",
    "conditions": [
      {
        "leftOperand": "{{order.isPaid}}",
        "operator": "equals",
        "rightOperand": true
      },
      {
        "leftOperand": "isWeekend({{order.createdAt}})",
        "operator": "equals",
        "rightOperand": false
      }
    ]
  },
  "actions": [
    {
      "type": "create_log",
      "params": {
        "message": "Order {{order.id}} shipped. Reason: {{input.reason}}"
      }
    }
  ]
}
```

### Example 2: Universal Comment Requirement

```json
{
  "name": "All Status Changes Require Comment",
  "fromStatus": "any",
  "toStatus": "any",
  "priority": 999,
  "conditions": {
    "op": "AND",
    "conditions": []
  },
  "actions": [
    {
      "type": "create_log",
      "params": {
        "message": "{{old_status}} → {{new_status}}: {{input.comment}}"
      }
    }
  ]
}
```

## Migration from Old System

All existing StatusTransition data was automatically migrated to the new Rule model during database migration. No data was lost.

## Architecture

```
┌─────────────────────────────────────────┐
│         Status Change Event             │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│      StatusTransitionRuleEngine         │
├─────────────────────────────────────────┤
│  • PrismaRuleLoader                     │
│  • TemplateResolver                     │
│  • ConditionEvaluator                   │
│  • ActionExecutor                       │
│  • FunctionRegistry                     │
└──────────────┬──────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────┐
│         Evaluate Conditions             │
│  (AND/OR logic, operators, functions)   │
└──────────────┬──────────────────────────┘
               │
               ▼
        ┌──────┴──────┐
        │             │
        ▼             ▼
  Input Required   Execute Actions
  (prompt user)    (logs, updates, etc.)
```

## Development

### Adding Custom Functions

```typescript
// In rule.controller.ts
functionRegistry.register('isBusinessDay', (args, ctx) => {
  const date = new Date(args[0]);
  const day = date.getDay();
  return day >= 1 && day <= 5;
});
```

### Adding Custom Actions

```typescript
// In rule.controller.ts
actionExecutor.register('send_email', async (action, params, ctx) => {
  // Send email logic
  return { type: 'email', sent: true };
});
```

## License

MIT
