-- Example: Add input fields to existing rules for testing

-- Update "Assign to Driver" rule (I -> PU) to require driver selection
UPDATE "Rule"
SET "inputFields" = '[
  {
    "name": "driverId",
    "label": "Select Driver",
    "type": "select",
    "required": true,
    "options": {
      "source": "drivers",
      "filter": { "isActive": true }
    },
    "helpText": "Choose the driver to assign this order to"
  },
  {
    "name": "notes",
    "label": "Assignment Notes",
    "type": "textarea",
    "required": false,
    "placeholder": "Optional notes for the driver"
  }
]'::jsonb
WHERE "name" = 'Pickup' AND "fromStatus" = 'I' AND "toStatus" = 'PU';

-- Update "In Transit" rule (PU -> OTW) to require branch selection
UPDATE "Rule"
SET "inputFields" = '[
  {
    "name": "branchId",
    "label": "Destination Branch",
    "type": "select",
    "required": true,
    "options": {
      "source": "branches"
    },
    "helpText": "Select the branch this order is being sent to"
  },
  {
    "name": "estimatedArrival",
    "label": "Estimated Arrival",
    "type": "date",
    "required": false
  }
]'::jsonb
WHERE "name" = 'In Transit' AND "fromStatus" = 'PU' AND "toStatus" = 'OTW';

-- Example: Create a new rule with input fields for COD collection
INSERT INTO "Rule" (
  "id",
  "name",
  "description",
  "fromStatus",
  "toStatus",
  "priority",
  "isActive",
  "allowedRoleIds",
  "conditions",
  "actions",
  "inputFields"
)
VALUES (
  'rule-DLV-CMP-COD',
  'Complete with COD',
  'Mark order as completed and collect COD amount',
  'DLV',
  'CMP',
  10,
  true,
  '[]'::jsonb,
  NULL,
  '{"actions": [
    {
      "type": "update_field",
      "params": {
        "fields": {
          "isPaid": true,
          "metadata": {
            "codCollected": "{{input.codAmount}}",
            "collectionNotes": "{{input.notes}}"
          }
        }
      }
    }
  ]}'::jsonb,
  '[
    {
      "name": "codAmount",
      "label": "COD Amount Collected",
      "type": "number",
      "required": true,
      "validation": {
        "min": 0
      },
      "placeholder": "Enter amount collected"
    },
    {
      "name": "notes",
      "label": "Collection Notes",
      "type": "textarea",
      "required": false,
      "placeholder": "Any notes about the collection"
    }
  ]'::jsonb
);
