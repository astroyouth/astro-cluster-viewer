# --- Base build image ---
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Ensure reliable npm fetches
RUN npm config set registry https://registry.npmjs.org/ \
 && npm config set fetch-retries 5 \
 && npm config set fetch-retry-factor 3 \
 && npm config set fetch-retry-mintimeout 20000 \
 && npm config set fetch-retry-maxtimeout 120000

# Copy package files
COPY package.json package-lock.json ./

# Install all dependencies (no ci, because ci fails if lockfile is off)
RUN npm install --no-audit --progress=false

# Copy the rest of the source
COPY . .

# --- Add vite config if missing ---
RUN test -f vite.config.ts || echo "import { defineConfig } from 'vite'; import react from '@vitejs/plugin-react'; export default defineConfig({ plugins:[react()], build:{ rollupOptions:{ external:['react-range-slider-input'] } } });" > vite.config.ts

# --- Build the frontend ---
RUN npm run build

# --- Serve built frontend (optional if you use Nginx separately) ---
CMD ["npm", "run", "preview", "--", "--port", "5173", "--host"]
