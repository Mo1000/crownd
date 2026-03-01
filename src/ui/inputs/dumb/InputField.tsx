import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";
import { Lock } from "lucide-react";
import {
	type ComponentPropsWithRef,
	type LegacyRef,
	forwardRef,
	useId,
} from "react";
import type { FieldError, FieldErrorsImpl, Merge } from "react-hook-form";

export interface InputFieldProps extends ComponentPropsWithRef<"input"> {
	inputClassName?: string;
	label?: string;
	error?: FieldError | Merge<FieldError, FieldErrorsImpl<unknown>> | undefined;
	name: string;
	isRequired?: boolean;
	prefix?: string;
}

const InputFieldDumb = (
	{
		inputClassName,
		label,
		error,
		className,
		isRequired,
		disabled,
		prefix,
		...inputProps
	}: InputFieldProps,
	ref: LegacyRef<HTMLInputElement>,
) => {
	const id = useId();

	return (
		<div className={cn("mt-2", className)}>
			{label && (
				<label htmlFor={id} className="mb-2 block text-sm font-medium text-[#FAFAFA]">
					<span className="flex flex-row items-center gap-x-1">
						{label}
						{isRequired && <span className="text-[#EF4444] pl-1">*</span>}
						{disabled && <Lock className="w-4 h-4 text-[#6B6B6B]" />}
					</span>
				</label>
			)}
			<div className={cn("mb-2", prefix && "flex items-center justify-center")}>
				{prefix && (
					<span className="shadow text-[#A8A8A8] h-[37px] px-2 bg-[#1E1E1E] inline-flex items-center rounded-l-sm border border-r-0 border-[#2E2E2E] text-sm">
						{prefix}
					</span>
				)}
				<input
					id={id}
					ref={ref}
					className={cn(
						"block w-full appearance-none rounded-sm bg-[#1E1E1E] h-[37px] px-4 text-[#FAFAFA] placeholder:text-[#6B6B6B] border border-[#2E2E2E] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF] transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed",
						error && "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
						inputClassName,
						prefix && "rounded-l-none",
					)}
					{...inputProps}
					disabled={disabled}
				/>
			</div>
			<ErrorMessageField error={error} />
		</div>
	);
};

export default forwardRef(InputFieldDumb);
