import { UserRequest, Synthesis } from "./schema.js";
import { runChiefCook } from "./chiefCook.js";
import { runProductManager } from "./productManager.js";
import { diffTools, normalizeToolName } from "./diffTools.js";

export async function handleUserRequest({ recipeRequest, userTools, inventoryLookup }) {
  const parsed = UserRequest.parse({ recipeRequest, userTools });

  const chef = await runChiefCook({ recipeRequest: parsed.recipeRequest });
  const inventory = await runProductManager({
    toolsNeeded: chef.toolsNeeded,
    inventoryLookup
  });

  const { haveAlready, needToAcquire, substitutes } = diffTools({
    toolsNeeded: chef.toolsNeeded,
    userTools: parsed.userTools,
    inventory
  });

  const synthesis = Synthesis.parse({
    recipeSummary: chef.shortDescription,
    requiredTools: chef.toolsNeeded,
    haveAlready,
    needToAcquire,
    substitutes
  });

  return formatResponse(synthesis);
}

export function formatResponse(data) {
  const { recipeSummary, requiredTools, haveAlready, needToAcquire, substitutes } = data;
  const formatList = (items) => (items.length ? items.join(", ") : "none");

  return [
    `Recipe: ${recipeSummary}`,
    `Required tools: ${requiredTools.map(normalizeToolName).join(", ")}`,
    `You already have: ${formatList(haveAlready)}`,
    `Still need: ${formatList(needToAcquire)}`,
    substitutes.length
      ? `Substitutes: ${substitutes.map((s) => `${normalizeToolName(s.name)} → ${normalizeToolName(s.alternative)}`).join("; ")}`
      : "Substitutes: none"
  ].join("\n");
}
