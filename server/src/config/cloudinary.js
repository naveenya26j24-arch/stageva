import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export function isCloudinaryConfigured() {
  return Boolean(
    env.cloudinaryCloudName && env.cloudinaryApiKey && env.cloudinaryApiSecret
  );
}

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

export async function uploadProfileImage(buffer, mimetype = 'image/png', folder = 'stageva/avatars') {
  if (!isCloudinaryConfigured()) {
    const base64 = buffer.toString('base64');
    return {
      url: `data:${mimetype};base64,${base64}`,
      publicId: `local_${Date.now()}`,
      provider: 'local-data-uri',
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 320, height: 320, crop: 'fill', gravity: 'face' }],
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          provider: 'cloudinary',
        });
      }
    );
    stream.end(buffer);
  });
}
