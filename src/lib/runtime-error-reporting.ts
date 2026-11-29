export function reportRuntimeError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  console.error("Application error", error, {
    source: "react_error_boundary",
    route: window.location.pathname,
    ...context,
  });
}
