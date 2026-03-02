import { Eye, EyeOff, Lock } from "lucide-react";
import {
  type ComponentPropsWithRef,
  type RefObject,
  useId,
  useState,
} from "react";
import type {
  FieldError,
  FieldErrorsImpl,
  Merge,
  RefCallBack,
} from "react-hook-form";
import ErrorMessageField from "#/components/ErrorMessageField";
import { cn } from "#/lib/utils";

interface PasswordInputProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type"
> {
  inputClassName?: string;
  label?: string;
  error?: FieldError | Merge<FieldError, FieldErrorsImpl<any>> | undefined;
  name: string;
  isRequired?: boolean;
  ref?: RefObject<HTMLInputElement> | RefCallBack;
  propsFromParent?: {
    className?: string;
  };
}

const PasswordInputDumb = ({
  label,
  error,
  className,
  isRequired,
  disabled,
  propsFromParent,
  inputClassName,
  ref,
  ...inputProps
}: PasswordInputProps) => {
  const [showPassword, setShowPassword] = useState(false);
  const id = useId();
  return (
    <div className={cn(propsFromParent?.className)}>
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
        <div className='mb-2 relative'>
          <input
            id={id}
            ref={ref}
            type={showPassword ? "text" : "password"}
            {...inputProps}
            disabled={disabled}
            className={cn(
              "block w-full appearance-none rounded-sm h-[37px] px-4 pr-12 border transition-colors sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed",
              "bg-white dark:bg-[#1E1E1E]",
              "text-gray-900 dark:text-[#FAFAFA]",
              "placeholder:text-gray-400 dark:placeholder:text-[#6B6B6B]",
              "border-gray-200 dark:border-[#2E2E2E]",
              "focus:border-[#1A6BFF] focus:outline-none focus:ring-1 focus:ring-[#1A6BFF]",
              error &&
                "border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]",
              inputClassName,
            )}
          />
          <button
            type='button'
            onClick={() => setShowPassword(!showPassword)}
            className='absolute z-20 cursor-pointer right-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-[#6B6B6B] hover:text-gray-600 dark:hover:text-[#A8A8A8] transition-colors focus:outline-none'
            // tabIndex={-1}
            aria-label={
              showPassword
                ? "Masquer le mot de passe"
                : "Afficher le mot de passe"
            }
          >
            {showPassword ? (
              <EyeOff className='w-5 h-5' />
            ) : (
              <Eye className='w-5 h-5' />
            )}
          </button>
        </div>
        <ErrorMessageField error={error} />
      </div>
    </div>
  );
};

export default PasswordInputDumb;
