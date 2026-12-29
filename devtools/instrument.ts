import { relative, resolve, sep } from "node:path";
import { parse, type PreprocessorGroup } from "svelte/compiler";

export const inspectComponents: PreprocessorGroup = {
  name: "electroblocks-state",
  script({ content, attributes, filename }) {
    if (!filename || attributes.module || attributes.context === "module") return;
    const path = relative(resolve("src"), filename).split(sep).join("/");
    if (path.startsWith("../") || !path.endsWith(".svelte")) return;

    // Only capture instance bindings. Svelte can retain type annotations until compilation.
    const ast = parse(`<script lang="ts">${content}</script>`, { modern: true });
    const names = new Set<string>();
    for (const node of ast.instance?.content.body ?? []) {
      // Legacy reactive declarations such as "$: total = count * price".
      if (node.type === "LabeledStatement" && node.label.name === "$" &&
          node.body.type === "ExpressionStatement") {
        const expr = node.body.expression;
        if (expr.type === "AssignmentExpression" && expr.left.type === "Identifier") {
          names.add(expr.left.name);
        }
      }
      const statement = node.type === "ExportNamedDeclaration" ? node.declaration : node;
      if (statement?.type !== "VariableDeclaration" || statement.kind === "const") continue;
      for (const { id } of statement.declarations) {
        if (id.type === "Identifier") names.add(id.name);
      }
    }
    if (!names.size) return;
    return {
      code: content + `
import { register as __inspectElectroBlocks } from "/devtools/registry.ts";
__inspectElectroBlocks(${JSON.stringify(path)}, () => ({ ${[...names].join(", ")} }));
`,
    };
  },
};
