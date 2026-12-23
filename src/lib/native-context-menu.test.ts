import { disableNativeContextMenu } from "./native-context-menu";

function rightClick(element: Element): boolean {
	const event = new MouseEvent("contextmenu", {
		bubbles: true,
		cancelable: true,
	});
	element.dispatchEvent(event);
	return event.defaultPrevented;
}

describe("disableNativeContextMenu", () => {
	disableNativeContextMenu();

	it("blocks the native menu on ordinary content", () => {
		const div = document.createElement("div");
		document.body.append(div);
		expect(rightClick(div)).toBe(true);
	});

	it("keeps it in inputs and in the rich-text editor", () => {
		const input = document.createElement("input");
		const editor = document.createElement("div");
		editor.setAttribute("contenteditable", "true");
		const paragraph = document.createElement("p");
		editor.append(paragraph);
		document.body.append(input, editor);
		expect(rightClick(input)).toBe(false);
		expect(rightClick(paragraph)).toBe(false);
	});
});
