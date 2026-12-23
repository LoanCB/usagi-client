import { create } from "zustand";
import type { TodoRepository } from "@/db/repository";
import { todayIso } from "@/lib/utils";
import type { CreateTaskInput, Task, TaskFilters } from "@/types";

interface TaskStore {
	tasks: Task[];
	archivedTasks: Task[];
	loading: boolean;
	allCount: number;
	todayCount: number;
	loadTasks(repo: TodoRepository, filters?: TaskFilters): Promise<void>;
	loadArchivedTasks(repo: TodoRepository): Promise<void>;
	refreshCounts(repo: TodoRepository): Promise<void>;
	createTask(repo: TodoRepository, input: CreateTaskInput): Promise<Task>;
	/**
	 * Copies a task into `projectId` (null = Inbox), uncompleted. `showInList`
	 * says whether the list on screen is one the copy belongs to.
	 */
	duplicateTask(
		repo: TodoRepository,
		task: Task,
		projectId: string | null,
		showInList: boolean,
	): Promise<Task>;
	updateTask(
		repo: TodoRepository,
		id: string,
		patch: Partial<CreateTaskInput>,
	): Promise<void>;
	completeTask(repo: TodoRepository, id: string): Promise<void>;
	uncompleteTask(repo: TodoRepository, id: string): Promise<void>;
	archiveTask(repo: TodoRepository, id: string): Promise<void>;
	deleteTask(repo: TodoRepository, id: string): Promise<void>;
	unarchiveTask(repo: TodoRepository, id: string): Promise<void>;
	moveTask(
		repo: TodoRepository,
		id: string,
		prevId: string | null,
		nextId: string | null,
	): Promise<void>;
}

export const useTaskStore = create<TaskStore>((set, get) => ({
	tasks: [],
	archivedTasks: [],
	loading: false,
	allCount: 0,
	todayCount: 0,

	async refreshCounts(repo) {
		const [all, today] = await Promise.all([
			repo.getTasks(),
			repo.getTasks({ dueBefore: todayIso() }),
		]);
		set({ allCount: all.length, todayCount: today.length });
	},

	async loadTasks(repo, filters) {
		set({ loading: true });
		const [tasks] = await Promise.all([
			repo.getTasks(filters),
			get().refreshCounts(repo),
		]);
		set({ tasks, loading: false });
	},

	async loadArchivedTasks(repo) {
		const archivedTasks = await repo.getArchivedTasks();
		set({ archivedTasks });
	},

	async createTask(repo, input) {
		const task = await repo.createTask(input);
		set((s) => ({ tasks: [task, ...s.tasks] }));
		get().refreshCounts(repo);
		return task;
	},

	async duplicateTask(repo, task, projectId, showInList) {
		const copy = await repo.createTask({
			title: task.title,
			description: task.description,
			projectId,
			priority: task.priority,
			dueDate: task.dueDate,
			// A project's own tags do not exist in another project.
			tagIds: task.tags
				.filter((tag) => tag.projectId === null || tag.projectId === projectId)
				.map((tag) => tag.id),
		});
		if (showInList) set((s) => ({ tasks: [copy, ...s.tasks] }));
		get().refreshCounts(repo);
		return copy;
	},

	async updateTask(repo, id, patch) {
		const updated = await repo.updateTask(id, patch);
		set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
		get().refreshCounts(repo);
	},

	async completeTask(repo, id) {
		const updated = await repo.completeTask(id);
		set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
		get().refreshCounts(repo);
	},

	async uncompleteTask(repo, id) {
		const updated = await repo.uncompleteTask(id);
		set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
		get().refreshCounts(repo);
	},

	async archiveTask(repo, id) {
		await repo.archiveTask(id);
		set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
		get().refreshCounts(repo);
	},

	async deleteTask(repo, id) {
		await repo.deleteTask(id);
		set((s) => ({
			tasks: s.tasks.filter((t) => t.id !== id),
			archivedTasks: s.archivedTasks.filter((t) => t.id !== id),
		}));
		get().refreshCounts(repo);
	},

	async unarchiveTask(repo, id) {
		await repo.unarchiveTask(id);
		set((s) => {
			const task = s.archivedTasks.find((t) => t.id === id);
			return {
				archivedTasks: s.archivedTasks.filter((t) => t.id !== id),
				tasks: task ? [...s.tasks, { ...task, deletedAt: null }] : s.tasks,
			};
		});
	},

	async moveTask(repo, id, prevId, nextId) {
		const prev = get().tasks;
		set((s) => {
			const moved = s.tasks.find((t) => t.id === id);
			if (!moved) return s;
			const rest = s.tasks.filter((t) => t.id !== id);
			// prevId anchors the insertion point; nextId is only ever its neighbour
			// in the same list, so it needs no separate lookup.
			const insertAt = prevId ? rest.findIndex((t) => t.id === prevId) + 1 : 0;
			const reordered = [...rest];
			reordered.splice(insertAt, 0, moved);
			return { tasks: reordered };
		});
		try {
			await repo.moveTask(id, prevId, nextId);
		} catch (e) {
			set({ tasks: prev });
			throw e;
		}
	},
}));
