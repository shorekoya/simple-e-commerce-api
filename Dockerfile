FROM node:20

# Set working directory
WORKDIR /app

# Copy dependency files first
COPY package*.json ./

# Install dependencies (include devDependencies for TypeScript build)
RUN npm install

# Copy the rest of your source code
COPY . .

# Build TypeScript
RUN npm run build

# Expose the port from .env or default
EXPOSE 1337

# Preload dotenv and start compiled app
CMD ["node", "-r", "dotenv/config", "dist/src/app.js"]
