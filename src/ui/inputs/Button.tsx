import type { ComponentProps, ReactNode } from "react";
import { cn } from "#/lib/utils";

// Crownd Design System Button Variants
const variantsStyle = {
  // Primary - Crownd Blue (#1A6BFF)
  filled:
    "bg-[#1A6BFF] text-white hover:bg-[#4D8FFF] border border-[#1A6BFF] hover:border-[#4D8FFF]",
  // Outlined - Light/Dark adaptive
  outlined:
    "bg-transparent border border-gray-200 dark:border-[#2E2E2E] text-gray-900 dark:text-[#FAFAFA] hover:bg-gray-50 dark:hover:bg-[#1E1E1E]",
  // Ghost - Subtle hover
  ghost:
    "bg-transparent border-transparent text-gray-600 dark:text-[#A8A8A8] hover:bg-gray-100 dark:hover:bg-[#1E1E1E]",
  // Toned - Blue tint
  toned:
    "bg-[#1A6BFF]/10 text-[#1A6BFF] border border-[#1A6BFF]/20 hover:bg-[#1A6BFF]/20",
  // Destructive - Red for dangerous actions
  destructive:
    "bg-[#EF4444] text-white hover:bg-[#DC2626] border border-[#EF4444] hover:border-[#DC2626]",
  // Unstyled - No default styles
  unstyled: "",
};

const sizeStyle = {
  small: "text-sm h-8 px-3",
  medium: "text-sm h-10 px-4",
  large: "text-base h-12 px-6",
};

type ButtonVariant = keyof typeof variantsStyle;
type ButtonSize = keyof typeof sizeStyle;

export interface CustomButtonProps {
  variant?: ButtonVariant;
  children: ReactNode;
  size?: ButtonSize;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  isLoading?: boolean;
  rounded?: boolean;
  fullWidth?: boolean;
}

export const getButtonClassName = (
  variant: ButtonVariant,
  size: ButtonSize,
  rounded?: boolean,
  fullWidth?: boolean,
  className?: string,
) => {
  return cn(
    // Base button styles (Crownd design)
    variant === "unstyled"
      ? ""
      : "inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#1A6BFF] focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0",
    // Crownd hover effect (subtle lift)
    variant !== "unstyled" && "hover:-translate-y-0.5",
    // Variant styles
    variantsStyle[variant],
    // Size styles
    sizeStyle[size],
    // Border radius - Crownd uses rounded-sm (2px)
    rounded ? "rounded-full" : "rounded-sm",
    // Full width
    fullWidth ? "w-full" : "",
    // Custom className
    className,
  );
};

export const Button = ({
  variant = "filled",
  children,
  size = "medium",
  iconLeft,
  iconRight,
  isLoading,
  disabled,
  rounded,
  fullWidth,
  className = "",
  ...props
}: CustomButtonProps & ComponentProps<"button">) => {
  const usableClassName = getButtonClassName(
    variant,
    size,
    rounded,
    fullWidth,
    className,
  );
  const disabledState = isLoading !== undefined ? isLoading : disabled;

  return (
    <button
      type='button'
      {...props}
      disabled={disabledState}
      className={cn(
        usableClassName,
        className,
        isLoading && "opacity-50 cursor-not-allowed",
      )}
    >
      {isLoading && (
        <svg className='mr-3 size-5 animate-spin' viewBox='0 0 24 24'>
          <circle
            cx='12'
            cy='12'
            r='10'
            fill='none'
            stroke='currentColor'
            strokeWidth='4'
            className='opacity-25'
          />
          <path
            fill='currentColor'
            d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
          />
        </svg>
      )}
      <ButtonContent
        iconLeft={iconLeft}
        iconRight={iconRight}
        isLoading={isLoading}
      >
        {children}
      </ButtonContent>
    </button>
  );
};

export const ButtonContent = ({
  children,
  iconLeft,
  iconRight,
}: Pick<
  CustomButtonProps,
  "iconLeft" | "iconRight" | "children" | "isLoading"
>) => {
  return (
    <>
      {iconLeft && <span className='mr-2'>{iconLeft}</span>}
      {children}
      {iconRight && <span className='ml-2'>{iconRight}</span>}
    </>
  );
};
