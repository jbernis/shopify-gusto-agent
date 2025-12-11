import { Annotation, StateGraph } from "@langchain/langgraph";
import { runChiefCook } from "../agents/cooking/chiefCook.js";
import { runProductManager } from "../agents/cooking/productManager.js";
import { diffTools, normalizeToolName } from "../agents/cooking/diffTools.js";
import { Synthesis, UserRequest } from "../agents/cooking/schema.js";

const CookingState = Annotation.Root({
  recipeRequest: Annotation(),
  userTools: Annotation(),
  inventoryLookup: Annotation(),
  chef: Annotation(),
  inventory: Annotation(),
  synthesis: Annotation()
});

function synthesisNode(state) {
  const { chef, inventory, userTools } = state;

  const { haveAlready, needToAcquire, substitutes } = diffTools({
    toolsNeeded: chef.toolsNeeded,
    userTools,
    inventory
  });

  const synthesis = Synthesis.parse({
    recipeSummary: chef.shortDescription,
    requiredTools: chef.toolsNeeded,
    haveAlready,
    needToAcquire,
    substitutes
  });

  return { ...state, synthesis };
}

export const cookingGraph = new StateGraph(CookingState)
  .addNode("chiefCook", async (state) => {
    const chef = await runChiefCook({ recipeRequest: state.recipeRequest });
    return { ...state, chef };
  })
  .addNode("productManager", async (state) => {
    const inventory = await runProductManager({
      toolsNeeded: state.chef.toolsNeeded,
      inventoryLookup: state.inventoryLookup
    });
    return { ...state, inventory };
  })
  .addNode("finalize", synthesisNode)
  .addEdge("chiefCook", "productManager")
  .addEdge("productManager", "finalize")
  .setEntryPoint("chiefCook")
  .setFinishPoint("finalize");

export async function runCookingGraph({ recipeRequest, userTools, inventoryLookup } = {}) {
  const parsed = UserRequest.parse({ recipeRequest, userTools });
  const executor = cookingGraph.compile();
  const result = await executor.invoke({
    recipeRequest: parsed.recipeRequest,
    userTools: parsed.userTools,
    inventoryLookup
  });
  return result.synthesis;
}

export function formatSynthesisResponse(synthesis) {
  const formatList = (items) => (items.length ? items.join(", ") : "none");
  const { recipeSummary, requiredTools, haveAlready, needToAcquire, substitutes } = synthesis;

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
