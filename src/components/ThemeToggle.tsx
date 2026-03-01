import { Moon, Sun, SunMoon } from "lucide-react";
import { useEffect, useState } from "react";
import {
	type Animation,
	type AnimationStart,
	type AnimationVariant,
	createAnimation,
} from "#/lib/theme-animations";

type ThemeMode = "light" | "dark" | "auto";

function getInitialMode(): ThemeMode {
	if (typeof window === "undefined") {
		return "auto";
	}

	const stored = window.localStorage.getItem("theme");
	if (stored === "light" || stored === "dark" || stored === "auto") {
		return stored;
	}

	return "auto";
}

function applyThemeMode(mode: ThemeMode) {
	const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
	const resolved = mode === "auto" ? (prefersDark ? "dark" : "light") : mode;

	document.documentElement.classList.remove("light", "dark");
	document.documentElement.classList.add(resolved);

	if (mode === "auto") {
		document.documentElement.removeAttribute("data-theme");
	} else {
		document.documentElement.setAttribute("data-theme", mode);
	}

	document.documentElement.style.colorScheme = resolved;
}

interface ThemeToggleProps {
	variant?: AnimationVariant;
	start?: AnimationStart;
	showLabel?: boolean;
}

export default function ThemeToggle({
	variant = "circle-blur",
	start = "top-right",
	showLabel = false,
}: ThemeToggleProps) {
	const [mode, setMode] = useState<ThemeMode>("auto");
	const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");
	const styleId = "theme-transition-styles";

	useEffect(() => {
		const initialMode = getInitialMode();
		setMode(initialMode);
		applyThemeMode(initialMode);

		// Set initial resolved theme
		const prefersDark = window.matchMedia(
			"(prefers-color-scheme: dark)",
		).matches;
		const resolved =
			initialMode === "auto" ? (prefersDark ? "dark" : "light") : initialMode;
		setResolvedTheme(resolved);
	}, []);

	useEffect(() => {
		if (mode !== "auto") {
			return;
		}

		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const onChange = () => {
			applyThemeMode("auto");
			setResolvedTheme(media.matches ? "dark" : "light");
		};

		media.addEventListener("change", onChange);
		return () => {
			media.removeEventListener("change", onChange);
		};
	}, [mode]);

	const updateStyles = (css: string) => {
		if (typeof window === "undefined") return;

		let styleElement = document.getElementById(styleId) as HTMLStyleElement;

		if (!styleElement) {
			styleElement = document.createElement("style");
			styleElement.id = styleId;
			document.head.appendChild(styleElement);
		}

		styleElement.textContent = css;
	};

	function toggleTheme() {
		const nextMode: ThemeMode =
			mode === "light" ? "dark" : mode === "dark" ? "auto" : "light";

		// Create animation
		let animation: Animation;
		if (variant === "circle-blur" || variant === "circle") {
			const startAnimation: AnimationStart =
				resolvedTheme === "dark" ? start : "bottom-left";
			animation = createAnimation(variant, startAnimation);
		} else {
			animation = createAnimation(variant, start);
		}

		updateStyles(animation.css);

		const switchTheme = () => {
			setMode(nextMode);
			applyThemeMode(nextMode);
			window.localStorage.setItem("theme", nextMode);

			const prefersDark = window.matchMedia(
				"(prefers-color-scheme: dark)",
			).matches;
			const resolved =
				nextMode === "auto" ? (prefersDark ? "dark" : "light") : nextMode;
			setResolvedTheme(resolved);
		};

		// Use View Transitions API if available
		if (
			typeof window !== "undefined" &&
			"startViewTransition" in document &&
			// @ts-expect-error
			document.startViewTransition
		) {
			// @ts-expect-error
			document.startViewTransition(switchTheme);
		} else {
			switchTheme();
		}
	}

	const getIcon = () => {
		if (mode === "auto") return <SunMoon className="w-5 h-5" />;
		if (mode === "dark") return <Moon className="w-5 h-5" />;
		return <Sun className="w-5 h-5" />;
	};

	const getLabel = () => {
		if (mode === "auto") return "Auto";
		if (mode === "dark") return "Dark";
		return "Light";
	};

	const label =
		mode === "auto"
			? "Theme mode: auto (system). Click to switch to light mode."
			: `Theme mode: ${mode}. Click to switch mode.`;

	return (
		<button
			type="button"
			onClick={toggleTheme}
			aria-label={label}
			title={label}
			className="inline-flex items-center gap-2 rounded-full border border-gray-200 dark:border-[var(--chip-line)] bg-white dark:bg-[var(--chip-bg)] px-3 py-1.5 text-sm font-semibold text-gray-700 dark:text-[var(--sea-ink)] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
		>
			{getIcon()}
			{showLabel && <span className="hidden sm:inline">{getLabel()}</span>}
		</button>
	);
}
