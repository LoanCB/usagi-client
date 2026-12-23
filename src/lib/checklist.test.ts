import { checklistProgress } from "./checklist";

describe("checklistProgress", () => {
	it("returns null without a description or a checkbox", () => {
		expect(checklistProgress(null)).toBeNull();
		expect(checklistProgress("<p>Plain text</p>")).toBeNull();
	});

	it("counts checked boxes over all boxes, nested ones included", () => {
		const html =
			'<ul data-type="taskList">' +
			'<li data-checked="true" data-type="taskItem"><p>a</p></li>' +
			'<li data-checked="false" data-type="taskItem"><p>b</p>' +
			'<ul data-type="taskList"><li data-type="taskItem" data-checked="true"><p>c</p></li></ul>' +
			"</li></ul>";
		expect(checklistProgress(html)).toEqual({ done: 2, total: 3 });
	});
});
