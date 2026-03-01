import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorStateProps {
	title?: string;
	message?: string;
	error?: Error | string;
	onRetry?: () => void;
	fullScreen?: boolean;
}

export function ErrorState({
	title = "Une erreur est survenue",
	message = "Nous n'avons pas pu charger cette page. Veuillez réessayer.",
	error,
	onRetry,
	fullScreen = false,
}: ErrorStateProps) {
	const containerClasses = fullScreen
		? "min-h-screen flex items-center justify-center bg-[#0A0A0A]"
		: "flex items-center justify-center py-16";

	const errorMessage =
		error instanceof Error
			? error.message
			: typeof error === "string"
				? error
				: null;

	return (
		<div className={containerClasses}>
			<div className="text-center max-w-md px-6">
				{/* Error Icon */}
				<div className="mb-6">
					<div className="w-16 h-16 bg-[#EF4444]/10 rounded-full flex items-center justify-center mx-auto">
						<AlertCircle className="w-8 h-8 text-[#EF4444]" />
					</div>
				</div>

				{/* Error Title */}
				<h3 className="text-xl font-semibold text-[#FAFAFA] mb-3">{title}</h3>

				{/* Error Message */}
				<p className="text-[#A8A8A8] mb-2">{message}</p>

				{/* Technical Error Details (only in dev or if provided) */}
				{errorMessage && (
					<div className="mt-4 p-3 bg-[#141414] border border-[#1E1E1E] rounded-lg">
						<p className="text-xs text-[#EF4444] font-mono break-all">
							{errorMessage}
						</p>
					</div>
				)}

				{/* Retry Button */}
				{onRetry && (
					<button
						type="button"
						onClick={onRetry}
						className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#1A6BFF] text-white font-medium rounded-sm hover:bg-[#4D8FFF] transition-all duration-150 hover:-translate-y-0.5"
					>
						<RefreshCw className="w-4 h-4" />
						Réessayer
					</button>
				)}
			</div>
		</div>
	);
}
