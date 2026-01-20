import { connect, StringCodec, JSONCodec } from "nats";
import ImageJob from "./db/models/imagejob.js";

const nc = await connect({
  servers: process.env.NATS_HOST,
  user: process.env.NATS_USERNAME,
  pass: process.env.NATS_PASSWORD,
});

// Jetstream: https://github.com/nats-io/nats.deno/blob/main/jetstream.md for large files and to pass whole images

export default nc;

export const strCodec = StringCodec();
export const jsonCodec = JSONCodec();

const subCompleted = nc.subscribe("jobs.completed", { queue: "job-updaters" });

(async () => {
  for await (const msg of subCompleted) {
    const data = jsonCodec.decode(msg.data);

    console.log("Job completed:", data.jobId);

    const job = await ImageJob.findOne({
      where: { id: data.jobId },
    });

    if (!job) {
      return null;
    }

    job.completed = true;

    await job.save();

    //console.log(`Worker received a job: ${data.jobId}`);

    // Ack if using JetStream
    // msg.ack();
  }
})();

// we want to ensure that messages that are in flight
// get processed, so we are going to drain the
// connection. Drain is the same as close, but makes
// sure that all messages in flight get seen
// by the iterator. After calling drain on the connection
// the connection closes.
//await nc.drain();
