# ==============================================================================
# KaryaVaani (कार्यवाणी) 2.0 — Production Dockerfile
# Multilingual Voice-First AI Platform for Essential Digital Services in India
# ==============================================================================

FROM node:22-alpine

# Set working directory
WORKDIR /app

# Install wget for container healthcheck
RUN apk add --no-cache wget

# Copy package manifests first for optimal layer caching
COPY package*.json ./

# Install production dependencies only
RUN npm ci --omit=dev && npm cache clean --force

# Copy application source code and web assets
COPY . .

# Ensure data directory exists with write permissions for SQLite database persistence
RUN mkdir -p /app/data && chown -R node:node /app

# Run as non-root user for container security
USER node

# Container environment configuration
ENV PORT=3000 \
    HOST=0.0.0.0 \
    NODE_ENV=production \
    DB_TYPE=sqlite \
    DB_SQLITE_PATH=/app/data/karyavaani.sqlite

# Expose application port
EXPOSE 3000

# Container healthcheck verifying API responsiveness
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://127.0.0.1:3000/api/health || exit 1

# Start the application via npm start (node server.js)
CMD ["npm", "start"]
