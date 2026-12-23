import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NO_IMPORT_GAPS } from "@/db/import-resolution";
import type { TodoRepository } from "@/db/repository";
import type { Task } from "@/types";
import { useTaskStore } from "./tasks";

const baseTask: Task = {
	id: "t1",
	title: "Test task",
	description: null,
	projectId: null,
	priority: "none",
	dueDate: null,
	completedAt: null,
	deletedAt: null,
	tags: [],
	sortOrder: 0,
	createdAt: "2026-04-10T10:00:00.000Z",
	updatedAt: "2026-04-10T10:00:00.000Z",
};

function makeRepo(overrides: Partial<TodoRepository> = {}): TodoRepository {
	return {
		getTasks: vi.fn().mockResolvedValue([baseTask]),
		getTask: vi.fn().mockResolvedValue(baseTask),
		createTask: vi.fn().mockResolvedValue(baseTask),
		updateTask: vi.fn().mockResolvedValue(baseTask),
		completeTask: vi.fn().mockResolvedValue({
			...baseTask,
			completedAt: "2026-04-10T11:00:00.000Z",
		}),
		uncompleteTask: vi.fn().mockResolvedValue(baseTask),
		archiveTask: vi.fn().mockResolvedValue(undefined),
		deleteTask: vi.fn().mockResolvedValue(undefined),
		unarchiveTask: vi.fn().mockResolvedValue(undefined),
		getArchivedTasks: vi.fn().mockResolvedValue([]),
		getProjects: vi.fn().mockResolvedValue([]),
		createProject: vi.fn(),
		updateProject: vi.fn(),
		deleteProject: vi.fn(),
		getTags: vi.fn().mockResolvedValue([]),
		createTag: vi.fn(),
		updateTag: vi.fn(),
		deleteTag: vi.fn(),
		isTagUsedInProjectTasks: vi.fn().mockResolvedValue(false),
		moveTasksToProject: vi.fn().mockResolvedValue(undefined),
		moveTask: vi.fn().mockResolvedValue(undefined),
		getSettings: vi.fn().mockResolvedValue({}),
		setSetting: vi.fn().mockResolvedValue(undefined),
		bulkImport: vi.fn().mockResolvedValue(undefined),
		previewImport: vi.fn().mockResolvedValue(NO_IMPORT_GAPS),
		getProjectGroups: vi.fn().mockResolvedValue([]),
		createProjectGroup: vi.fn(),
		updateProjectGroup: vi.fn(),
		deleteProjectGroup: vi.fn(),
		moveProject: vi.fn().mockResolvedValue(undefined),
		moveProjectGroup: vi.fn().mockResolvedValue(undefined),
		assignProjectToGroup: vi.fn().mockResolvedValue(undefined),
		getArchivedProjects: vi.fn().mockResolvedValue([]),
		archiveProject: vi.fn().mockResolvedValue(undefined),
		unarchiveProject: vi.fn().mockResolvedValue(undefined),
		getArchivedProjectGroups: vi.fn().mockResolvedValue([]),
		archiveProjectGroup: vi.fn().mockResolvedValue(undefined),
		unarchiveProjectGroup: vi.fn().mockResolvedValue(undefined),
		...overrides,
	};
}

describe("useTaskStore", () => {
	beforeEach(() => {
		useTaskStore.setState({ tasks: [], archivedTasks: [], loading: false });
	});

	it("loadTasks populates tasks from repository", async () => {
		const repo = makeRepo();
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.loadTasks(repo);
		});
		expect(result.current.tasks).toHaveLength(1);
		expect(result.current.tasks[0].title).toBe("Test task");
	});

	it("createTask appends new task to state", async () => {
		const newTask: Task = { ...baseTask, id: "t2", title: "New task" };
		const repo = makeRepo({ createTask: vi.fn().mockResolvedValue(newTask) });
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.createTask(repo, { title: "New task" });
		});
		expect(result.current.tasks.some((t) => t.id === "t2")).toBe(true);
	});

	it("duplicateTask copies into the target project, keeping only tags valid there", async () => {
		const source: Task = {
			...baseTask,
			title: "Source",
			description: "<p>notes</p>",
			projectId: "p1",
			priority: "high",
			dueDate: "2026-05-01",
			completedAt: "2026-04-11T10:00:00.000Z",
			tags: [
				{ id: "global", name: "g", color: null, projectId: null },
				{ id: "p1-only", name: "x", color: null, projectId: "p1" },
				{ id: "p2-only", name: "y", color: null, projectId: "p2" },
			],
		};
		const copy: Task = { ...baseTask, id: "copy", projectId: "p2" };
		const createTask = vi.fn().mockResolvedValue(copy);
		const repo = makeRepo({ createTask });
		useTaskStore.setState({ tasks: [source] });

		await useTaskStore.getState().duplicateTask(repo, source, "p2", false);

		expect(createTask).toHaveBeenCalledWith({
			title: "Source",
			description: "<p>notes</p>",
			projectId: "p2",
			priority: "high",
			dueDate: "2026-05-01",
			tagIds: ["global", "p2-only"],
		});
		expect(useTaskStore.getState().tasks).toEqual([source]);
	});

	it("duplicateTask shows the copy when the list on screen holds it", async () => {
		const copy: Task = { ...baseTask, id: "copy" };
		const repo = makeRepo({ createTask: vi.fn().mockResolvedValue(copy) });

		await useTaskStore.getState().duplicateTask(repo, baseTask, null, true);

		expect(useTaskStore.getState().tasks.map((t) => t.id)).toEqual(["copy"]);
	});

	it("deleteTask drops the purged task from tasks state", async () => {
		useTaskStore.setState({
			tasks: [baseTask],
			archivedTasks: [],
			loading: false,
		});
		const repo = makeRepo({ deleteTask: vi.fn().mockResolvedValue(undefined) });
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.deleteTask(repo, "t1");
		});
		expect(result.current.tasks).toHaveLength(0);
	});

	it("completeTask updates task in state", async () => {
		useTaskStore.setState({ tasks: [baseTask], loading: false });
		const completed = { ...baseTask, completedAt: "2026-04-10T11:00:00.000Z" };
		const repo = makeRepo({
			completeTask: vi.fn().mockResolvedValue(completed),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.completeTask(repo, "t1");
		});
		expect(result.current.tasks[0].completedAt).not.toBeNull();
	});

	it("updateTask replaces the updated task in state", async () => {
		useTaskStore.setState({ tasks: [baseTask], loading: false });
		const updated: Task = { ...baseTask, title: "Updated title" };
		const repo = makeRepo({ updateTask: vi.fn().mockResolvedValue(updated) });
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.updateTask(repo, "t1", { title: "Updated title" });
		});
		expect(result.current.tasks[0].title).toBe("Updated title");
	});

	it("uncompleteTask sets completedAt back to null", async () => {
		const completed: Task = {
			...baseTask,
			completedAt: "2026-04-10T11:00:00.000Z",
		};
		useTaskStore.setState({ tasks: [completed], loading: false });
		const repo = makeRepo({
			uncompleteTask: vi.fn().mockResolvedValue(baseTask),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.uncompleteTask(repo, "t1");
		});
		expect(result.current.tasks[0].completedAt).toBeNull();
	});

	it("archiveTask removes task from tasks array", async () => {
		useTaskStore.setState({
			tasks: [baseTask],
			archivedTasks: [],
			loading: false,
		});
		const repo = makeRepo({
			archiveTask: vi.fn().mockResolvedValue(undefined),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.archiveTask(repo, "t1");
		});
		expect(result.current.tasks).toHaveLength(0);
	});

	it("loadArchivedTasks populates archivedTasks from repository", async () => {
		const archivedTask: Task = {
			...baseTask,
			id: "t2",
			deletedAt: "2026-05-01T10:00:00.000Z",
		};
		const repo = makeRepo({
			getArchivedTasks: vi.fn().mockResolvedValue([archivedTask]),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.loadArchivedTasks(repo);
		});
		expect(result.current.archivedTasks).toHaveLength(1);
		expect(result.current.archivedTasks[0].id).toBe("t2");
	});

	it("unarchiveTask removes task from archivedTasks", async () => {
		const archivedTask: Task = {
			...baseTask,
			id: "t2",
			deletedAt: "2026-05-01T10:00:00.000Z",
		};
		useTaskStore.setState({
			tasks: [],
			archivedTasks: [archivedTask],
			loading: false,
		});
		const repo = makeRepo({
			unarchiveTask: vi.fn().mockResolvedValue(undefined),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.unarchiveTask(repo, "t2");
		});
		expect(result.current.archivedTasks).toHaveLength(0);
	});

	it("moveTask applies optimistic in-memory reorder immediately", async () => {
		// t3 moves between t1 and t2, not to the top: a store that ignored prevId
		// and always inserted at index 0 would also pass a top-of-list move, so
		// this needs a move whose result depends on prevId actually being read.
		const t1: Task = { ...baseTask, id: "t1", sortOrder: 0 };
		const t2: Task = { ...baseTask, id: "t2", sortOrder: 1 };
		const t3: Task = { ...baseTask, id: "t3", sortOrder: 2 };
		useTaskStore.setState({ tasks: [t1, t2, t3], loading: false });
		const repo = makeRepo({
			moveTask: vi.fn().mockResolvedValue(undefined),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await result.current.moveTask(repo, "t3", "t1", "t2");
		});
		expect(result.current.tasks.map((t) => t.id)).toEqual(["t1", "t3", "t2"]);
	});

	it("moveTask rolls back to previous state when repo throws", async () => {
		const t1: Task = { ...baseTask, id: "t1", sortOrder: 0 };
		const t2: Task = { ...baseTask, id: "t2", sortOrder: 1 };
		useTaskStore.setState({ tasks: [t1, t2], loading: false });
		const repo = makeRepo({
			moveTask: vi.fn().mockRejectedValue(new Error("DB error")),
		});
		const { result } = renderHook(() => useTaskStore());
		await act(async () => {
			await expect(
				result.current.moveTask(repo, "t2", null, "t1"),
			).rejects.toThrow("DB error");
		});
		expect(result.current.tasks[0].id).toBe("t1");
		expect(result.current.tasks[1].id).toBe("t2");
	});
});
