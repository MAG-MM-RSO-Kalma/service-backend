FROM node:24-alpine AS base_img
WORKDIR /app
COPY package*.json ./
COPY server.js ./
COPY . /app

FROM base_img AS base_pnpm_img
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
RUN corepack enable pnpm

FROM base_pnpm_img AS prod_deps_img
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --prod --frozen-lockfile

FROM base_img
COPY --from=prod_deps_img /app/node_modules /app/node_modules

EXPOSE 3000
CMD ["npm", "run", "start"]

# Build: docker build -t xpld/rso-kalma-svc-backend:latest .
# Push: docker push xpld/rso-kalma-svc-backend:latest
#Run: docker run --name backend --env-file ./.env -d xpld/rso-kalma-svc-backend:latest