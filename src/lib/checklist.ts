import type { ChecklistProgress } from "./checklist-types";

// Tiptap's TaskItem serialises every checkbox as <li data-type="taskItem" data-checked="…">.
const TASK_ITEM = /<li\b[^>]*\bdata-type="taskItem"[^>]*>/g;
const CHECKED = /\bdata-checked="true"/;

/** null when the description holds no checkbox. */
export function checklistProgress(
	description: string | null,
): ChecklistProgress | null {
	if (!description) return null;
	const items = description.match(TASK_ITEM);
	if (!items) return null;
	return {
		done: items.filter((item) => CHECKED.test(item)).length,
		total: items.length,
	};
}
