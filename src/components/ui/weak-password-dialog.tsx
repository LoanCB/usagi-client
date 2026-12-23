import { useTranslation } from "react-i18next";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

interface WeakPasswordDialogProps {
	readonly open: boolean;
	readonly onConfirm: () => void;
	readonly onCancel: () => void;
}

export function WeakPasswordDialog({
	open,
	onConfirm,
	onCancel,
}: WeakPasswordDialogProps) {
	const { t } = useTranslation();
	return (
		<ConfirmDialog
			open={open}
			title={t("common.weakPasswordTitle")}
			message={t("common.weakPasswordMessage")}
			cancelLabel={t("common.weakPasswordChange")}
			confirmLabel={t("common.weakPasswordKeep")}
			onConfirm={onConfirm}
			onCancel={onCancel}
		/>
	);
}
