import { Link } from "@tanstack/react-router";
import { Crown } from "lucide-react";

const Logo = () => {
	return (
		<Link to="/" className="flex items-center justify-center gap-2 mb-3">
			<Crown className="w-8 h-8 text-[#1A6BFF]" />
			<h1 className="text-3xl font-light tracking-tight font-['Cormorant_Garamond'] text-gray-900 dark:text-[#FAFAFA]">
				Crow<em className="not-italic font-semibold text-[#1A6BFF]">nd</em>
			</h1>
		</Link>
	);
};

export default Logo;
