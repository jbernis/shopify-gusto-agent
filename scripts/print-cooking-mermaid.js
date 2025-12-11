/**
 * Prints a Mermaid graph of the cooking LangGraph flow.
 */
function main() {
  const mermaid = [
    "graph TD",
    '  chiefCook["chiefCook (recipe → tools)"]',
    '  productManager["productManager (tools → availability)"]',
    '  finalize["finalize (synthesis to user)"]',
    "  chiefCook --> productManager",
    "  productManager --> finalize"
  ].join("\n");

  console.log(mermaid);
}

main();
