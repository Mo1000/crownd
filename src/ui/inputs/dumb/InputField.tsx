import { Lock } from "lucide-react";
import { type ComponentPropsWithRef, type RefObject, useId } from "react";
import type {
  FieldError,
  FieldErrorsImpl,
  Merge,
  RefCallBack,
} from "react-hook-form";
import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";

export interface InputFieldProps extends ComponentPropsWithRef<"input"> {
  inputClassName?: string;
  label?: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>> | undefined;
  name: string;
  isRequired?: boolean;
  prefix?: string;
  ref?: RefObject<HTMLInputElement> | RefCallBack;
}

const InputFieldDumb = ({
  inputClassName,
  label,
  error,
  className,
  isRequired,
  disabled,
  prefix,
  ref,
  ...inputProps
}: InputFieldProps) => {
  const id = useId();

  return (
    <div className={cn("mt-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className='mb-2 block text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'
        >
          <span className='flex flex-row items-center gap-x-1'>
            {label}
            {isRequired && <span className='text-[#EF4444] pl-1'>*</span>}
            {disabled && (
              <Lock className='w-4 h-4 text-gray-400 dark:text-[#6B6B6B]' />
            )}
          </span>
        </label>
      )}
      <div className={cn("mb-2", prefix && "flex items-center justify-center")}>
        {prefix && (
          <span className='shadow text-gray-600 dark:text-[#A8A8A8] h-[37px] px-2 bg-white dark:bg-[#1E1E1E] inline-flex items-center rounded-l-sm border border-r-0 border-gray-200 dark:border-[#2E2E2E] text-sm'>
            {prefix}
          </span>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            "block w-full appearance-none rounded-sm h-[37px] px-4 border transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed",
            "bg-white dark:bg-[#1E1E1E]",
            "text-gray-900 dark:text-[#FAFAFA]",
            "placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B]",
            "border-gray-200 dark:border-[#2E2E2E]",
            "focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]",
            error &&
              "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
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

export default InputFieldDumb;
