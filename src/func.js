import ImageJob from "./db/models/imagejob.js";

import { uploadFile, generateFileUrl, generateUploadFileUrl } from "./minio.js";

import { invokeLambdaImgResize } from "./lambda.js";

import nats, { jsonCodec } from "./nats.js";

const getFilenameExtension = function (filename) {
  return filename.split(".").pop();
};

const getBucketFileNames = function (jobId, filename) {
  const extension = getFilenameExtension(filename);

  return {
    original: `${jobId}_original.${extension}`,
    resized: `${jobId}_resized.${extension}`,
    thumbnail: `${jobId}_thumbnail.${extension}`,
    result: `${jobId}_result.png`,
  };
};

const attemptResize = async function (jobId, fileNames) {
  try {
    const resizeResult = await invokeLambdaImgResize({
      readUrl: await generateFileUrl(fileNames.original), // https://picsum.photos/1920/1080
      writeUrl: await generateUploadFileUrl(fileNames.resized),
      writeUrlThumb: await generateUploadFileUrl(fileNames.thumbnail),
      jobId: jobId,
    });

    return resizeResult;
  } catch (error) {
    console.error("Error invoking image resize lambda:", error);
    return null;
  }
};

export const createImageJob = async function (
  userId,
  prompt,
  mimetype,
  filename,
  fileBuffer
) {
  try {
    let job = ImageJob.build({
      userId: userId,
      filename: filename,
      mimetype: mimetype,
      prompt: prompt,
    });
    job = await job.save();

    const fileNames = getBucketFileNames(job.id, filename);

    await uploadFile(fileNames.original, mimetype, fileBuffer);

    const resizeResult = await attemptResize(job.id, fileNames);

    const messageDetails = {
      jobId: job.id,
      writeUrl: await generateUploadFileUrl(fileNames.result),
    };

    if (resizeResult) {
      messageDetails.readUrl = await generateFileUrl(fileNames.resized);
      job.resized = true;
      await job.save();
    } else {
      console.error("Image resize failed for job:", job.id);
      messageDetails.readUrl = await generateFileUrl(fileNames.original);
    }

    nats.publish("jobs.process", jsonCodec.encode(messageDetails));

    return job.id;
  } catch (error) {
    console.error("Error creating image job:", error);
    throw error;
  }
};

const getBucketUrls = async function (job) {
  const urls = {
    original: null,
    resized: null,
    thumbnail: null,
    result: null,
  };

  const fileNames = getBucketFileNames(job.id, job.filename);

  if (job.resized) {
    urls.resized = await generateFileUrl(fileNames.resized);
    urls.thumbnail = await generateFileUrl(fileNames.thumbnail);
  }

  if (job.completed) {
    urls.result = await generateFileUrl(fileNames.result);
    urls.original = await generateFileUrl(fileNames.original);
  } else {
    urls.original = await generateFileUrl(fileNames.original);
  }

  return urls;
};

export const getImageJob = async function (userId, jobId) {
  try {
    const job = await ImageJob.findOne({
      where: { userId: userId, id: jobId },
    });

    if (!job) {
      return null;
    }

    const urls = await getBucketUrls(job);

    return {
      id: job.id,
      status: job.completed ? "completed" : "pending",
      resized: job.resized,
      prompt: job.prompt,
      urls: urls,
    };
  } catch (error) {
    console.error("Error getting image job:", error);
    throw error;
  }
};

export const getUserImageJobs = async function (userId) {
  try {
    const jobs = await ImageJob.findAll({
      where: { userId: userId },
    });

    const items = [];

    for (const job of jobs) {
      const urls = await getBucketUrls(job);

      items.push({
        id: job.id,
        status: job.completed ? "completed" : "pending",
        resized: job.resized,
        prompt: job.prompt,
        urls: urls,
      });
    }

    return items;
  } catch (error) {
    console.error("Error getting image job:", error);
    throw error;
  }
};
