import { ChefOutput } from "./schema.js";
import { normalizeToolName } from "./diffTools.js";

const BASE_TOOLS = ["chef's knife", "cutting board", "measuring spoon"];

const PRESETS = [
  {
    match: ["pasta", "spaghetti", "linguine"],
    tools: ["large pot", "strainer", "saucepan", "wooden spoon"]
  },
  {
    match: ["stir fry", "stir-fry", "wok"],
    tools: ["wok", "spatula", "mixing bowl"]
  },
  {
    match: ["soup", "broth", "stew"],
    tools: ["stock pot", "ladle", "immersion blender"]
  },
  {
    match: ["bake", "cake", "cookies", "oven"],
    tools: ["oven", "mixing bowl", "whisk", "baking sheet", "parchment paper"]
  },
  {
    match: ["grill", "bbq", "barbecue"],
    tools: ["grill", "tongs", "meat thermometer"]
  }
];

function pickPresetTools(recipeRequest) {
  const lowered = recipeRequest.toLowerCase();
  for (const preset of PRESETS) {
    if (preset.match.some((keyword) => lowered.includes(keyword))) {
      return preset.tools;
    }
  }
  return ["saute pan", "mixing bowl"];
}

export async function runChiefCook({ recipeRequest }) {
  const presetTools = pickPresetTools(recipeRequest);
  const toolsSet = new Set([
    ...BASE_TOOLS.map((tool) => normalizeToolName(tool)),
    ...presetTools.map((tool) => normalizeToolName(tool))
  ]);

  const result = {
    shortDescription: `Quick plan for: ${recipeRequest}`,
    toolsNeeded: Array.from(toolsSet)
  };

  return ChefOutput.parse(result);
}
