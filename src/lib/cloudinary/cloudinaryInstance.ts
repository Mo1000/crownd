import { Cloudinary, CloudinaryImage } from '@cloudinary/url-gen';

export const cloudinaryInstance = new Cloudinary({
  cloud: {
    cloudName: process.env.VITE_CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.VITE_CLOUDINARY_API_KEY,
    apiSecret: process.env.VITE_CLOUDINARY_API_SECRET,
  },
  url: {
    secure: true,
  },
});

export const optimizeUrl = (image: string): CloudinaryImage => {
  // if (!image?.includes('https://res.cloudinary.com')) return image;
  return cloudinaryInstance
    .image(image.split('upload/')[1])
    .quality('auto')
    .format('webp');
};
