import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";
import { ChevronDown } from "lucide-react";
import {
	type LegacyRef,
	type ReactNode,
	type SelectHTMLAttributes,
	forwardRef,
	useId,
} from "react";
import type { FieldError, FieldErrorsImpl, Merge } from "react-hook-form";

export interface SelectFieldProps
	extends SelectHTMLAttributes<HTMLSelectElement> {
	label?: string;
	error?: FieldError | Merge<FieldError, FieldErrorsImpl<unknown>> | undefined;
	name: string;
	selectClassName?: string;
	children: ReactNode;
	isRequired?: boolean;
}

const SelectFieldDumb = (
	{
		label,
		error,
		selectClassName = "",
		className,
		children,
		isRequired,
		...inputProps
	}: SelectFieldProps,
	ref: LegacyRef<HTMLSelectElement>,
) => {
	const id = useId();

	return (
		<div className={cn("mt-2", className)}>
			{label && (
				<label htmlFor={id} className="mb-2 block text-sm font-medium text-[#FAFAFA]">
					{label} {isRequired && <span className="text-[#EF4444] pl-1">*</span>}
				</label>
			)}
			<div className="relative flex items-center">
				<select
					{...inputProps}
					id={id}
					ref={ref}
					className={cn(
						"block w-full appearance-none rounded-sm bg-[#1E1E1E] h-[37px] px-4 pr-10 text-[#FAFAFA] border border-[#2E2E2E] focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF] transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed",
						error && "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
						selectClassName,
					)}
				>
					{children}
				</select>
				<div className="absolute right-3 pointer-events-none">
					<ChevronDown className="w-5 h-5 text-[#6B6B6B]" />
				</div>
			</div>
			<ErrorMessageField error={error} />
		</div>
	);
};

export default forwardRef(SelectFieldDumb);
