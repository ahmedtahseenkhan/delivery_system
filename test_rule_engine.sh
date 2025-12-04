#!/bin/bash

echo "=================================="
echo "Rule Engine Test Suite (Fixed)"
echo "=================================="
echo ""

# The demo rules use "any" as wildcard, so let's test with those
# Test 1: Any status change (should match second rule)
echo "Test 1: Any status change (matches 'any' rule)"
echo "Expected: input_required with 'comment' field"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "any",
    "newStatus": "any",
    "order": {
      "id": "ORD-001",
      "isPaid": true,
      "createdAt": "2025-12-02T10:00:00Z"
    },
    "meta": {
      "userId": "user123"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo ""

# Test 2: With comment provided
echo "Test 2: Any status change with comment provided"
echo "Expected: actions_executed with log"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "any",
    "newStatus": "any",
    "order": {
      "id": "ORD-001",
      "isPaid": true
    },
    "meta": {
      "userId": "user123"
    },
    "input": {
      "comment": "This is a test comment"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo ""

# Test 3: Pending to shipped (weekday, paid)
echo "Test 3: Pending to shipped (weekday, paid)"
echo "Expected: Both rules match - input_required for 'reason' and 'comment'"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "pending",
    "newStatus": "shipped",
    "order": {
      "id": "ORD-002",
      "isPaid": true,
      "createdAt": "2025-12-02T10:00:00Z"
    },
    "meta": {
      "userId": "user456"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo ""

# Test 4: Pending to shipped with all inputs
echo "Test 4: Pending to shipped with all inputs provided"
echo "Expected: actions_executed for both rules"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "pending",
    "newStatus": "shipped",
    "order": {
      "id": "ORD-003",
      "isPaid": true,
      "createdAt": "2025-12-02T10:00:00Z"
    },
    "meta": {
      "userId": "user789"
    },
    "input": {
      "reason": "Customer requested expedited shipping",
      "comment": "Approved by supervisor"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo ""

# Test 5: Weekend order (should not match first rule)
echo "Test 5: Weekend order (Saturday) - pending to shipped"
echo "Expected: Only second rule matches (isWeekend returns true)"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "pending",
    "newStatus": "shipped",
    "order": {
      "id": "ORD-004",
      "isPaid": true,
      "createdAt": "2025-11-30T10:00:00Z"
    },
    "meta": {
      "userId": "user999"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo ""

# Test 6: Unpaid order (should not match first rule)
echo "Test 6: Unpaid order - pending to shipped"
echo "Expected: Only second rule matches (isPaid is false)"
echo ""
curl -X POST http://localhost:4000/api/engine/rules/evaluate \
  -H "Content-Type: application/json" \
  -d '{
    "oldStatus": "pending",
    "newStatus": "shipped",
    "order": {
      "id": "ORD-005",
      "isPaid": false,
      "createdAt": "2025-12-02T10:00:00Z"
    },
    "meta": {
      "userId": "user111"
    }
  }' | jq '.'

echo ""
echo "=================================="
echo "Tests Complete"
echo "=================================="
