import { Crown, Loader2 } from "lucide-react";

interface LoadingStateProps {
	message?: string;
	fullScreen?: boolean;
	size?: "sm" | "md" | "lg";
}

export function LoadingState({
	message = "Chargement...",
	fullScreen = false,
	size = "md",
}: LoadingStateProps) {
	const sizeClasses = {
		sm: "w-6 h-6",
		md: "w-10 h-10",
		lg: "w-16 h-16",
	};

	const containerClasses = fullScreen
		? "min-h-screen flex items-center justify-center bg-[#0A0A0A]"
		: "flex items-center justify-center py-16";

	return (
		<div className={containerClasses}>
			<div className="text-center">
				{/* Animated Crown Icon */}
				<div className="relative mb-6">
					<Crown
						className={`${sizeClasses[size]} text-[#1A6BFF] mx-auto animate-pulse`}
					/>
					<Loader2
						className={`${sizeClasses[size]} text-[#1A6BFF]/30 absolute top-0 left-1/2 -translate-x-1/2 animate-spin`}
					/>
				</div>

				{/* Loading Message */}
				{message && (
					<p className="text-[#A8A8A8] text-sm font-medium">{message}</p>
				)}
			</div>
		</div>
	);
}

// Alternative spinner-only component
export function Spinner({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
	const sizeClasses = {
		sm: "w-4 h-4",
		md: "w-6 h-6",
		lg: "w-8 h-8",
	};

	return (
		<Loader2
			className={`${sizeClasses[size]} text-[#1A6BFF] animate-spin`}
		/>
	);
}
