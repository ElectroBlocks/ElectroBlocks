export function isPathOnHomePage(path: string) {
  if (!path) {
    return false;
  }

  const normalizedPath = path.replace(/\/+$/, "") || "/";
  if (normalizedPath === "/simulator") {
    return true;
  }

  const pathParts = normalizedPath.split("/").slice(1);

  return pathParts.length === 2 && pathParts[0] === "project";
}
