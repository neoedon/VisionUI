import ts from "typescript";

// JSON.parse alone loses overwritten keys before the contract sees them.
export function readPlan(source: string) {
  const value = JSON.parse(source);
  const file = ts.parseJsonText("plan.json", source);
  function visit(node: ts.Node) {
    if (ts.isObjectLiteralExpression(node)) {
      const keys = new Set<string>();
      for (const prop of node.properties) {
        if (!ts.isPropertyAssignment(prop) || !ts.isStringLiteral(prop.name)) throw Error("Expected JSON field");
        if (keys.has(prop.name.text)) throw Error("Duplicate field " + prop.name.text);
        keys.add(prop.name.text);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return value;
}
