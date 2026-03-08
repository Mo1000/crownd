import ky from "ky";
import { env } from "#/lib/env";
import {convertMegabytesToBytes} from "#/utils/fileUtils.ts";

const { cloudName: CLOUD_NAME, uploadPreset: UPLOAD_PRESET, folder: FOLDER, maxFileSizeMb: MAX_FILE_SIZE_MB } = env.cloudinary;

interface CloudinaryUploadResponse {
	secure_url: string;
	public_id: string;
	format: string;
	width: number;
	height: number;
}

/**
 * Upload a file to Cloudinary using the unsigned upload preset.
 * Returns the secure URL of the uploaded file.
 */
export async function uploadFileToCloudinary(file: File): Promise<string> {
	if (!file) throw new Error("Aucun fichier sélectionné.");

	const maxBytes = convertMegabytesToBytes(MAX_FILE_SIZE_MB) ;
	if (file.size > maxBytes) {
		throw new Error(`Le fichier ne doit pas dépasser ${MAX_FILE_SIZE_MB} Mo.`);
	}

	if (!file.type.startsWith("image/")) {
		throw new Error("Seules les images sont acceptées.");
	}

	const formData = new FormData();
	formData.append("file", file);
	formData.append("upload_preset", UPLOAD_PRESET);
	formData.append("folder", FOLDER);

	const res = await ky
		.post(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
			body: formData,
			timeout: 60_000,
		})
		.json<CloudinaryUploadResponse>();

	return res.secure_url;
}
