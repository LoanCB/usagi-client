import type { FormEvent, ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { SecurityForm } from "./types";

interface PasswordFormProps {
	readonly form: Exclude<SecurityForm, null>;
	readonly current: string;
	readonly next: string;
	readonly confirm: string;
	readonly onCurrentChange: (value: string) => void;
	readonly onNextChange: (value: string) => void;
	readonly onConfirmChange: (value: string) => void;
	readonly error: string | null;
	readonly busy: boolean;
	/** The weak-password confirmation, rendered inside the form. */
	readonly dialog: ReactNode;
	readonly onSubmit: (e: FormEvent) => void;
	readonly onCancel: () => void;
}

function PasswordField({
	id,
	label,
	autoComplete,
	value,
	onChange,
}: {
	readonly id: string;
	readonly label: string;
	readonly autoComplete: string;
	readonly value: string;
	readonly onChange: (value: string) => void;
}) {
	return (
		<label className="flex flex-col gap-1.5 text-sm" htmlFor={id}>
			{label}
			<Input
				id={id}
				type="password"
				autoComplete={autoComplete}
				value={value}
				onChange={(e) => onChange(e.target.value)}
			/>
		</label>
	);
}

/** "remove" and "require" only prove the current password; they set no new one. */
export function isCurrentOnly(form: SecurityForm): boolean {
	return form === "remove" || form === "require";
}

export function PasswordForm({
	form,
	current,
	next,
	confirm,
	onCurrentChange,
	onNextChange,
	onConfirmChange,
	error,
	busy,
	dialog,
	onSubmit,
	onCancel,
}: PasswordFormProps) {
	const { t } = useTranslation();
	const currentOnly = isCurrentOnly(form);
	const missingRequired =
		(form !== "set" && current === "") || (!currentOnly && next === "");

	return (
		<form
			onSubmit={onSubmit}
			className="flex max-w-sm flex-col gap-3 border-t border-border pt-4"
		>
			{form !== "set" && (
				<PasswordField
					id="security-current"
					label={t("vault.currentPassword")}
					autoComplete="current-password"
					value={current}
					onChange={onCurrentChange}
				/>
			)}
			{!currentOnly && (
				<>
					<PasswordField
						id="security-new"
						label={t("vault.newPassword")}
						autoComplete="new-password"
						value={next}
						onChange={onNextChange}
					/>
					<PasswordField
						id="security-confirm"
						label={t("vault.confirmPassword")}
						autoComplete="new-password"
						value={confirm}
						onChange={onConfirmChange}
					/>
				</>
			)}
			{form === "remove" && (
				<p className="text-xs text-muted-foreground">
					{t("vault.noPasswordHint")}
				</p>
			)}
			{error && <p className="text-xs text-destructive">{error}</p>}
			{dialog}
			<div className="flex gap-2">
				<Button type="submit" disabled={busy || missingRequired}>
					{t("vault.save")}
				</Button>
				<Button type="button" variant="ghost" onClick={onCancel}>
					{t("vault.cancel")}
				</Button>
			</div>
		</form>
	);
}
