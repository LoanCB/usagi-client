import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface ConfirmDeleteDialogProps {
	readonly open: boolean;
	readonly onConfirm: () => void;
	readonly onCancel: () => void;
}

export function ConfirmDeleteDialog({
	open,
	onConfirm,
	onCancel,
}: ConfirmDeleteDialogProps) {
	const { t } = useTranslation();
	return (
		<ConfirmDialog
			open={open}
			title={t("common.deleteConfirmTitle")}
			message={t("common.deleteConfirmMessage")}
			cancelLabel={t("common.cancel")}
			confirmLabel={t("common.delete")}
			onConfirm={onConfirm}
			onCancel={onCancel}
		/>
	);
}
