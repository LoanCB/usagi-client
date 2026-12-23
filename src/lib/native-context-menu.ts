const EDITABLE =
	'input, textarea, [contenteditable=""], [contenteditable="true"]';

/**
 * Hides the webview's own menu (reload, inspect…) everywhere except in text
 * fields, where it still carries copy/paste and spell-check. The app's own
 * context menus are unaffected: they open from their trigger's handler.
 */
export function disableNativeContextMenu(target: Document = document): void {
	target.addEventListener("contextmenu", (event) => {
		const element = event.target;
		if (element instanceof Element && element.closest(EDITABLE)) return;
		event.preventDefault();
	});
}
