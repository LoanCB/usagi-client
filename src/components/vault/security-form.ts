import type { SecurityForm } from "./types";

/** "remove" and "require" only prove the current password; they set no new one. */
export function isCurrentOnly(form: SecurityForm): boolean {
	return form === "remove" || form === "require";
}
