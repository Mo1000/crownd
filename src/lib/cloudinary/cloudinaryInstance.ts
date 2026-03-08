import { Cloudinary } from "@cloudinary/url-gen";
import { auto } from "@cloudinary/url-gen/actions/resize";
import { autoGravity } from "@cloudinary/url-gen/qualifiers/gravity";

const cloudName =
	typeof import.meta !== "undefined"
		? import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
		: process.env.VITE_CLOUDINARY_CLOUD_NAME;

export const cloudinaryInstance = new Cloudinary({
	cloud: { cloudName },
	url: { secure: true },
});

/**
 * Build an optimized, WebP URL from a Cloudinary public ID or full URL.
 * Usage: getCloudinaryUrl("crownd/my-image") or getCloudinaryUrl(fullCloudinaryUrl)
 */
export function getCloudinaryUrl(publicIdOrUrl: string, widthPx?: number): string {
	// Extract public ID if a full URL is passed
	const publicId = publicIdOrUrl.includes("upload/")
		? publicIdOrUrl.split("upload/")[1].replace(/^v\d+\//, "")
		: publicIdOrUrl;

	const image = cloudinaryInstance.image(publicId).format("auto").quality("auto");

	if (widthPx) {
		image.resize(auto().width(widthPx).gravity(autoGravity()));
	}

	return image.toURL();
}
