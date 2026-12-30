FROM node:26.15.0-bookworm-slim

WORKDIR /app

COPY docker/entrypoint.sh /usr/local/bin/entrypoint
RUN chmod +x /usr/local/bin/entrypoint

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

EXPOSE 3000

ENTRYPOINT ["entrypoint"]
CMD ["npm", "run", "dev", "--", "--hostname", "0.0.0.0", "--port", "3000"]
