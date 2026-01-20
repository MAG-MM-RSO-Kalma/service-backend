import { registerUser } from "./req.js";

import { createImageJob, getImageJob, getUserImageJobs } from "./func.js";

export default function (fastify, opts, done) {
  fastify.get(
    "/",
    {
      schema: {
        description: "A route to test the server",
        tags: ["test"],
        summary: "Initial test route",
        response: {
          200: {
            description: "Successful response",
            type: "object",
            properties: {
              status: { type: "string" },
              documentation: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      return { status: "OK", documentation: "/docs" };
    }
  );

  fastify.get("/health", async (request, reply) => {
    return { status: "ok" };
  });

  fastify.post(
    "/v1/register",
    {
      schema: {
        description: "Register",
        tags: ["auth"],
        summary: "Register",
        body: {
          type: "object",
          required: ["email", "password", "firstName", "lastName"],
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            email: { type: "string" },
            password: { type: "string" },
          },
        },
        response: {
          201: {
            description: "User registered successfully",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
          400: {
            description: "Some error occurred",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const user = await registerUser(
        request.body.firstName,
        request.body.lastName,
        request.body.email,
        request.body.password
      );

      if (!user) {
        reply.code(400);
        return { status: "Error" };
      }

      return { status: "Ok" };
    }
  );

  fastify.post(
    "/v1/upload",
    {
      //preHandler: upload.single("image"),
      schema: {
        description: "Upload a file",
        tags: ["images"],
        summary: "Upload a file",
        consumes: ["multipart/form-data"],
        body: {
          type: "object",
          required: ["userId", "image", "prompt"],
          properties: {
            userId: { type: "object" },
            prompt: { type: "object" },
            image: { isFile: true },
          },
        },
        response: {
          201: {
            description: "Image uploaded successfully",
            type: "object",
            properties: {
              status: { type: "string" },
              jobId: { type: "string" },
            },
          },
          400: {
            description: "Some error occurred",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const userId = request.body.userId.value;
        const prompt = request.body.prompt.value;

        const mimetype = request.body.image.mimetype;
        const filename = request.body.image.filename;

        const jobId = await createImageJob(
          userId,
          prompt,
          mimetype,
          filename,
          await request.body.image.toBuffer()
        );

        reply.code(201).send({ status: "Ok", jobId: jobId });
      } catch (e) {
        console.error("Upload error:", e);
        reply.code(400);
        return { status: "Error" };
      }
    }
  );

  fastify.get(
    "/v1/users/:user_id/jobs/:job_id",
    {
      schema: {
        description: "Get job",
        tags: ["images"],
        summary: "Get job",
        params: {
          type: "object",
          properties: {
            user_id: {
              type: "string",
              description: "user id",
            },
            job_id: {
              type: "string",
              description: "job id",
            },
          },
        },
        response: {
          200: {
            description: "Successful response",
            type: "object",
            properties: {
              status: { type: "string" },
              job: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  status: { type: "string" },
                  resized: { type: "boolean" },
                  prompt: { type: "string" },
                  urls: {
                    type: "object",
                    properties: {
                      original: { type: "string" },
                      resized: { type: "string" },
                      thumbnail: { type: "string" },
                      result: { type: "string" },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Error",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
          404: {
            description: "Not Found",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const job = await getImageJob(
        request.params.user_id,
        request.params.job_id
      );

      if (!job) {
        reply.code(404);
        return { status: "Not Found" };
      }

      return {
        status: "Ok",
        job: job,
      };
    }
  );

  fastify.get(
    "/v1/users/:user_id/jobs",
    {
      schema: {
        description: "Get job",
        tags: ["images"],
        summary: "Get job",
        params: {
          type: "object",
          properties: {
            user_id: {
              type: "string",
              description: "user id",
            },
          },
        },
        response: {
          200: {
            description: "Successful response",
            type: "object",
            properties: {
              status: { type: "string" },
              items: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    status: { type: "string" },
                    resized: { type: "boolean" },
                    prompt: { type: "string" },
                    urls: {
                      type: "object",
                      properties: {
                        original: { type: "string" },
                        resized: { type: "string" },
                        thumbnail: { type: "string" },
                        result: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          400: {
            description: "Error",
            type: "object",
            properties: {
              status: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const items = await getUserImageJobs(request.params.user_id);

      return {
        status: "Ok",
        items: items,
      };
    }
  );

  done();
}
