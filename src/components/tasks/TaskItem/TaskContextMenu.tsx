import { Archive, Copy, CopyPlus, Inbox, Pencil, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
	ContextMenuCheckboxItem,
	ContextMenuContent,
	ContextMenuGroupLabel,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuSub,
	ContextMenuSubContent,
	ContextMenuSubTrigger,
} from "@/components/ui/context-menu";
import { GroupColorShape } from "@/components/ui/GroupColorShape";
import { PRESET_ICONS } from "@/lib/icons";
import type { Project, Tag } from "@/types";

interface TaskContextMenuProps {
	readonly taskTagIds: readonly string[];
	readonly visibleTags: readonly Tag[];
	readonly onCopyTitle: () => void;
	readonly onEditTitle: () => void;
	readonly onArchive: () => void;
	readonly onDelete: () => void;
	readonly onTagToggle: (tagId: string, checked: boolean) => void;
	readonly projects: readonly Project[];
	readonly currentProjectId: string | null;
	/** null = Inbox */
	readonly onDuplicate: (projectId: string | null) => void;
}

function DuplicateSubmenu({
	projects,
	currentProjectId,
	onDuplicate,
}: Pick<
	TaskContextMenuProps,
	"projects" | "currentProjectId" | "onDuplicate"
>) {
	const { t } = useTranslation();
	const currentLabel = (projectId: string | null) =>
		projectId === currentProjectId && (
			<span className="ml-auto pl-3 text-xs text-muted-foreground">
				{t("task.currentProject")}
			</span>
		);
	return (
		<ContextMenuSub>
			<ContextMenuSubTrigger>
				<CopyPlus className="h-4 w-4" />
				{t("task.duplicateTo")}
			</ContextMenuSubTrigger>
			<ContextMenuSubContent className="max-h-80 p-1">
				<ContextMenuItem onClick={() => onDuplicate(null)}>
					<Inbox className="h-4 w-4" />
					{t("nav.inbox")}
					{currentLabel(null)}
				</ContextMenuItem>
				{projects.map((project) => {
					const ProjectIcon = (
						PRESET_ICONS.find((i) => i.name === project.icon) ?? PRESET_ICONS[0]
					).icon;
					return (
						<ContextMenuItem
							key={project.id}
							onClick={() => onDuplicate(project.id)}
						>
							<ProjectIcon
								className="h-4 w-4"
								style={{ color: project.color ?? undefined }}
							/>
							<span className="truncate">{project.name}</span>
							{currentLabel(project.id)}
						</ContextMenuItem>
					);
				})}
			</ContextMenuSubContent>
		</ContextMenuSub>
	);
}

export function TaskContextMenu({
	taskTagIds,
	visibleTags,
	onCopyTitle,
	onEditTitle,
	onArchive,
	onDelete,
	onTagToggle,
	projects,
	currentProjectId,
	onDuplicate,
}: TaskContextMenuProps) {
	const { t } = useTranslation();
	const taskTagIdSet = new Set(taskTagIds);

	return (
		<ContextMenuContent>
			<ContextMenuItem onClick={onCopyTitle}>
				<Copy className="h-4 w-4" />
				{t("task.copyTitle")}
			</ContextMenuItem>
			<ContextMenuItem onClick={onEditTitle}>
				<Pencil className="h-4 w-4" />
				{t("task.rename")}
			</ContextMenuItem>
			<DuplicateSubmenu
				projects={projects}
				currentProjectId={currentProjectId}
				onDuplicate={onDuplicate}
			/>
			<ContextMenuSeparator />
			<ContextMenuItem onClick={onArchive}>
				<Archive className="h-4 w-4" />
				{t("task.archive")}
			</ContextMenuItem>
			<ContextMenuItem
				variant="destructive"
				closeOnClick={false}
				onClick={onDelete}
			>
				<Trash2 className="h-4 w-4" />
				{t("common.delete")}
			</ContextMenuItem>
			<ContextMenuSeparator />
			<ContextMenuGroupLabel>{t("tag.tags")}</ContextMenuGroupLabel>
			{visibleTags.length === 0 ? (
				<p className="px-1.5 py-1 text-xs text-muted-foreground">
					{t("tag.noTags")}
				</p>
			) : (
				visibleTags.map((tag) => (
					<ContextMenuCheckboxItem
						key={tag.id}
						checked={taskTagIdSet.has(tag.id)}
						onCheckedChange={(checked) => onTagToggle(tag.id, checked)}
					>
						<GroupColorShape
							color={tag.color ?? "var(--muted-foreground)"}
							size={8}
							className="shrink-0"
						/>
						<span className="truncate">{tag.name}</span>
					</ContextMenuCheckboxItem>
				))
			)}
		</ContextMenuContent>
	);
}
