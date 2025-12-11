import { runCookingGraph, formatSynthesisResponse } from "../app/graph/cookingGraph.js";

async function main() {
  const recipeRequest = process.argv[2] || "simple tomato pasta for 2";
  const userTools = process.argv.slice(3);

  const synthesis = await runCookingGraph({
    recipeRequest,
    userTools
  });

  console.log(formatSynthesisResponse(synthesis));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
