import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";
import {
	type LegacyRef,
	type TextareaHTMLAttributes,
	forwardRef,
	useId,
} from "react";
import type { FieldError, FieldErrorsImpl, Merge } from "react-hook-form";

export interface TextareaProps
	extends TextareaHTMLAttributes<HTMLTextAreaElement> {
	label?: string;
	error?: FieldError | Merge<FieldError, FieldErrorsImpl<unknown>> | undefined;
	name: string;
	inputClassName?: string;
	isRequired?: boolean;
}

const TextareaDumb = (
	{
		label,
		error,
		inputClassName = "",
		className,
		isRequired,
		...inputProps
	}: TextareaProps,
	ref: LegacyRef<HTMLTextAreaElement>,
) => {
	const id = useId();

	return (
		<div className={cn("mt-2", className)}>
			{label && (
				<label htmlFor={id} className="mb-2 block text-sm font-medium text-[#FAFAFA]">
					<span>
						{label} {isRequired && <span className="text-[#EF4444] pl-1">*</span>}
					</span>
				</label>
			)}
			<div className="mb-2">
				<textarea
					ref={ref}
					id={id}
					className={cn(
						"block w-full appearance-none rounded-sm bg-[#1E1E1E] p-3 text-[#FAFAFA] placeholder:text-[#6B6B6B] border border-[#2E2E2E] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF] transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed min-h-[100px]",
						error && "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
						inputClassName,
					)}
					{...inputProps}
				/>
			</div>
			<ErrorMessageField error={error} />
		</div>
	);
};

export default forwardRef(TextareaDumb);
