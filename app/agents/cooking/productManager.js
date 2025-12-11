import { InventoryCheck } from "./schema.js";

const MOCK_INVENTORY = [
  { name: "large pot", available: true },
  { name: "strainer", available: false, alternative: "colander" },
  { name: "saucepan", available: true },
  { name: "wooden spoon", available: true },
  { name: "chef's knife", available: true },
  { name: "cutting board", available: true },
  { name: "measuring spoon", available: false, alternative: "measuring cups" },
  { name: "mixing bowl", available: true },
  { name: "saute pan", available: true }
];

async function defaultInventoryLookup(toolsNeeded) {
  const normalized = toolsNeeded.map((tool) => tool.trim().toLowerCase());
  return {
    tools: normalized.map((name) => {
      const match = MOCK_INVENTORY.find(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      );
      if (match) return match;
      return { name, available: false };
    })
  };
}

/**
 * Product Manager node. Accepts an optional inventoryLookup for MCP integration.
 * @param {Object} params
 * @param {string[]} params.toolsNeeded
 * @param {Function} [params.inventoryLookup] - async (toolsNeeded) => InventoryCheck-like object
 */
export async function runProductManager({ toolsNeeded, inventoryLookup = defaultInventoryLookup }) {
  const inventory = await inventoryLookup(toolsNeeded);
  return InventoryCheck.parse(inventory);
}
