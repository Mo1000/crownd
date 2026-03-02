import { type RefObject, type TextareaHTMLAttributes, useId } from "react";
import type {
  FieldError,
  FieldErrorsImpl,
  Merge,
  RefCallBack,
} from "react-hook-form";
import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>> | undefined;
  name: string;
  inputClassName?: string;
  isRequired?: boolean;
  ref?: RefObject<HTMLTextAreaElement> | RefCallBack;
}

const TextareaDumb = ({
  label,
  error,
  inputClassName = "",
  className,
  isRequired,
  ref,
  ...inputProps
}: TextareaProps) => {
  const id = useId();

  return (
    <div className={cn("mt-2", className)}>
      {label && (
        <label
          htmlFor={id}
          className='mb-2 block text-sm font-medium text-gray-900 dark:text-[#FAFAFA]'
        >
          <span>
            {label}{" "}
            {isRequired && <span className='text-[#EF4444] pl-1'>*</span>}
          </span>
        </label>
      )}
      <div className='mb-2'>
        <textarea
          ref={ref}
          id={id}
          className={cn(
            "block w-full appearance-none rounded-sm p-3 border transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed min-h-[100px]",
            "bg-white dark:bg-[#1E1E1E]",
            "text-gray-900 dark:text-[#FAFAFA]",
            "placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B]",
            "border-gray-200 dark:border-[#2E2E2E]",
            "focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]",
            error &&
              "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
            inputClassName,
          )}
          {...inputProps}
        />
      </div>
      <ErrorMessageField error={error} />
    </div>
  );
};

export default TextareaDumb;
