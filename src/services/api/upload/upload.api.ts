import {convertMegabytesToBytes} from "#/utils/fileUtils.ts";
import ky from "ky";


abstract class UploadServices {
  static async uploadFileToCloudinary(
    file: File,
  ): Promise<FormattedResponse<string>> {
    if (!file)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      throw transformeResponseApi<any>(
        false,
        new Error('Le fichier est obligatoire'),
      );
    if (
      (file?.size || 0) >
      convertMegabytesToBytes(Number(process.env.VITE_MAX_FILE_SIZE))
    )
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      throw transformeResponseApi<any>(
        false,
        new Error(
          `le fichier ne doit pas dépasser ${CONFIG_ENV.NEXT_PUBLIC_MAX_FILE_SIZE}Mo`,
        ),
      );
    const formData = new FormData();
    formData.append('file', file);
    formData.append(
      'upload_preset',
      CONFIG_ENV.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET,
    );
    formData.append('folder', CONFIG_ENV.NEXT_PUBLIC_CLOUDINARY_FOLDER);
    try {
      const res: UploadCloudinaryResponse = await ky
        .post(
          `https://api.cloudinary.com/v1_1/${CONFIG_ENV.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/upload`,
          {
            timeout: 300000,
            body: formData,
          },
        )
        .json();
      return transformeResponseApi<string>(true, res.secure_url);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.name === 'HTTPError') {
        throw transformeResponseApi<ResponseErrorAPi>(
          false,
          await error.response.json(),
          error.name,
        );
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      throw transformeResponseApi<any>(false, error);
    }
  }
  static async uploadFile<T>(
    path: string,
    body: FormData,
    config?: Options,
  ): Promise<FormattedResponse<T>> {
    try {
      const res: ResponseSuccessApiModel<T> = await kyInstanceClient
        .post(path, {
          body,
          ...config,
        })
        .json();
      return transformeResponseApi<T>(true, res.data);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      if (error?.name === 'HTTPError') {
        throw transformeResponseApi<ResponseErrorAPi>(
          false,
          await error.response.json(),
          error.name,
        );
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      throw transformeResponseApi<any>(false, error);
    }
  }
}

export default UploadServices;
