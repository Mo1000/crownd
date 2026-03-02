import { ChevronDown } from "lucide-react";
import {
  type ReactNode,
  type RefObject,
  type SelectHTMLAttributes,
  useId,
} from "react";
import type {
  FieldError,
  FieldErrorsImpl,
  Merge,
  RefCallBack,
} from "react-hook-form";
import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";

export interface SelectFieldProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "className"
> {
  label?: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>> | undefined;
  name: string;
  selectClassName?: string;
  children: ReactNode;
  isRequired?: boolean;
  className?: string;
  ref?: RefObject<HTMLSelectElement> | RefCallBack;
}

const SelectFieldDumb = ({
  label,
  error,
  selectClassName = "",
  className,
  children,
  isRequired,
  ref,
  ...inputProps
}: SelectFieldProps) => {
  const id = useId();

  return (
    <div className={cn("mt-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className='mb-2 block text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'
        >
          {label} {isRequired && <span className='text-[#EF4444] pl-1'>*</span>}
        </label>
      )}
      <div className='relative flex items-center'>
        <select
          {...inputProps}
          id={id}
          ref={ref}
          className={cn(
            "block w-full appearance-none rounded-sm h-[37px] px-4 pr-10 border transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed",
            "bg-white dark:bg-[#1E1E1E]",
            "text-gray-900 dark:text-[#FAFAFA]",
            "border-gray-200 dark:border-[#2E2E2E]",
            "focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]",
            error &&
              "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
            selectClassName,
          )}
        >
          {children}
        </select>
        <div className='absolute right-3 pointer-events-none'>
          <ChevronDown className='w-5 h-5 text-gray-400 dark:text-[#6B6B6B]' />
        </div>
      </div>
      <ErrorMessageField error={error} />
    </div>
  );
};

export default SelectFieldDumb;
