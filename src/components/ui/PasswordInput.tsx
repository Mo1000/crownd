import { Eye, EyeOff } from "lucide-react";
import { forwardRef, useState } from "react";
import type { InputHTMLAttributes } from "react";

interface PasswordInputProps extends InputHTMLAttributes<HTMLInputElement> {
	error?: boolean;
}

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
	({ className = "", error, ...props }, ref) => {
		const [showPassword, setShowPassword] = useState(false);

		const togglePasswordVisibility = () => {
			setShowPassword((prev) => !prev);
		};

		return (
			<div className="relative">
				<input
					ref={ref}
					type={showPassword ? "text" : "password"}
					className={`w-full px-4 py-2.5 pr-12 bg-[#1E1E1E] border ${
						error ? "border-[#EF4444]" : "border-[#2E2E2E]"
					} rounded-sm text-[#FAFAFA] placeholder:text-[#6B6B6B] focus:outline-none focus:border-[#1A6BFF] transition-colors ${className}`}
					{...props}
				/>
				<button
					type="button"
					onClick={togglePasswordVisibility}
					className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#A8A8A8] transition-colors focus:outline-none"
					tabIndex={-1}
					aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
				>
					{showPassword ? (
						<EyeOff className="w-5 h-5" />
					) : (
						<Eye className="w-5 h-5" />
					)}
				</button>
			</div>
		);
	},
);

PasswordInput.displayName = "PasswordInput";
