#!/bin/bash

echo "=================================="
echo "Testing New Rule API"
echo "=================================="
echo ""

# Test 1: List all rules (should show migrated rules)
echo "Test 1: List all rules"
curl -s http://localhost:4000/api/rules | jq '.'
echo ""
echo "=================================="
echo ""

# Test 2: Create a new rule
echo "Test 2: Create a new rule"
curl -s -X POST http://localhost:4000/api/rules \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Rule - Paid Weekday Orders",
    "description": "Automatically process paid orders on weekdays",
    "fromStatus": "pending",
    "toStatus": "shipped",
    "priority": 1,
    "isActive": true,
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
  }' | jq '.'
echo ""
echo "=================================="
echo ""

# Test 3: Evaluate transition
echo "Test 3: Evaluate transition (pending -> shipped)"
curl -s -X POST http://localhost:4000/api/rules/evaluate/transition \
  -H "Content-Type: application/json" \
  -d '{
    "fromStatus": "pending",
    "toStatus": "shipped",
    "order": {
      "id": "ORD-TEST-001",
      "isPaid": true,
      "createdAt": "2025-12-03T10:00:00Z"
    },
    "meta": {
      "userId": "test-user"
    }
  }' | jq '.'
echo ""
echo "=================================="
echo "Tests Complete"
echo "=================================="
