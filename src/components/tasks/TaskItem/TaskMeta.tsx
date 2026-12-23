import { ListChecks, TriangleAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { GroupColorShape } from "@/components/ui/GroupColorShape";
import {
	Tooltip,
	TooltipContent,
	TooltipProvider,
	TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChecklistProgress } from "@/lib/checklist-types";
import { cn, formatDate, isOverdue } from "@/lib/utils";
import type { Tag } from "@/types";

const VISIBLE_TAG_COUNT = 2;

interface TaskMetaProps {
	readonly dueDate: string | null;
	readonly tags: readonly Tag[];
	readonly checklist: ChecklistProgress | null;
	readonly colorblindMode: boolean;
}

function TagBadge({
	tag,
	colorblindMode,
}: {
	readonly tag: Tag;
	readonly colorblindMode: boolean;
}) {
	return (
		<Badge
			variant="secondary"
			className="text-xs shrink-0 h-5 flex items-center gap-1"
			style={
				tag.color
					? {
							backgroundColor: `${tag.color}28`,
							color: tag.color,
							borderColor: `${tag.color}50`,
						}
					: undefined
			}
		>
			{colorblindMode && tag.color && (
				<GroupColorShape color={tag.color} size={8} className="shrink-0" />
			)}
			{tag.name}
		</Badge>
	);
}

function HiddenTags({
	tags,
	colorblindMode,
}: {
	readonly tags: readonly Tag[];
	readonly colorblindMode: boolean;
}) {
	const { t } = useTranslation();
	return (
		<TooltipProvider delay={200}>
			<Tooltip>
				<TooltipTrigger
					render={
						<Badge
							variant="secondary"
							className="text-xs shrink-0 h-5 cursor-default"
							aria-label={t("task.moreTags", { count: tags.length })}
						/>
					}
				>
					+{tags.length}
				</TooltipTrigger>
				<TooltipContent className="flex-wrap max-w-64 bg-popover p-2 text-popover-foreground shadow-md ring-1 ring-foreground/10 **:data-[slot=tooltip-arrow]:bg-popover **:data-[slot=tooltip-arrow]:fill-popover">
					{tags.map((tag) => (
						<TagBadge key={tag.id} tag={tag} colorblindMode={colorblindMode} />
					))}
				</TooltipContent>
			</Tooltip>
		</TooltipProvider>
	);
}

export function TaskMeta({
	dueDate,
	tags,
	checklist,
	colorblindMode,
}: TaskMetaProps) {
	const { t, i18n } = useTranslation();
	const hiddenTags = tags.slice(VISIBLE_TAG_COUNT);

	return (
		<>
			{checklist && (
				<span
					className={cn(
						"flex items-center gap-1 shrink-0 text-xs tabular-nums",
						checklist.done === checklist.total
							? "text-[var(--priority-low)]"
							: "text-muted-foreground",
					)}
					title={t("task.checklistProgress", {
						done: checklist.done,
						total: checklist.total,
					})}
				>
					<ListChecks className="h-3.5 w-3.5" />
					{checklist.done}/{checklist.total}
				</span>
			)}
			{dueDate && (
				<span className="flex items-center gap-1 shrink-0">
					{isOverdue(dueDate) && (
						<TriangleAlert className="h-3.5 w-3.5 text-[var(--priority-high)]" />
					)}
					<span
						className={cn(
							"text-xs",
							isOverdue(dueDate)
								? "text-[var(--priority-high)]"
								: "text-muted-foreground",
							isOverdue(dueDate) && colorblindMode && "underline font-semibold",
						)}
					>
						{formatDate(dueDate, i18n.language)}
					</span>
				</span>
			)}
			{tags.slice(0, VISIBLE_TAG_COUNT).map((tag) => (
				<TagBadge key={tag.id} tag={tag} colorblindMode={colorblindMode} />
			))}
			{hiddenTags.length > 0 && (
				<HiddenTags tags={hiddenTags} colorblindMode={colorblindMode} />
			)}
		</>
	);
}
