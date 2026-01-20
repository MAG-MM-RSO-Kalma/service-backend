import { Client } from "minio";

const minioClient = new Client({
  endPoint: process.env.MINIO_HOST,
  //port: process.env.MINIO_PORT, // we do not set the port becuase of signed urls, nginx ingress
  useSSL: true,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});

const BUCKET = process.env.MINIO_BUCKET;

export const uploadFile = async function (name, mime, buffer) {
  await minioClient.putObject(BUCKET, name, buffer, {
    "Content-Type": mime,
  });
};

export const generateFileUrl = async function (
  objectName,
  expiresInSeconds = 60 * 60 * 12 // 1 hour
) {
  return await minioClient.presignedGetObject(
    BUCKET,
    objectName,
    expiresInSeconds,
    {
      "response-content-disposition": "inline",
    }
  );
};

export const generateUploadFileUrl = async function (
  objectName,
  expiresInSeconds = 60 * 60 // 1 hour
) {
  return await minioClient.presignedPutObject(
    BUCKET,
    objectName,
    expiresInSeconds
  );
};
