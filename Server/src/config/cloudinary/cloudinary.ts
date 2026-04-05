import { v2 as cloudinary } from 'cloudinary';
import dotenv from 'dotenv';

dotenv.config();


function getEnv(name: string):string {
    const value = process.env[name]

    if(!value) {
        throw new Error(`${name} is not defined`)
    }

    return value;
}

cloudinary.config({
  cloud_name: getEnv('CLOUDINARY_CLOUD_NAME'),
  api_key: getEnv('CLOUDINARY_API_KEY'),
  api_secret: getEnv('CLOUDINARY_API_SECRET'),
});

export default cloudinary;