/** Must match `basePath` in next.config.ts (GitHub project Pages). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "/eventTracker";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (!BASE_PATH) return normalized;
  return `${BASE_PATH}${normalized}`;
}
