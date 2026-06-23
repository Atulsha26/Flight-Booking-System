# Base image
FROM node:20

# Set working directory
WORKDIR /developer/Api-Gateway




# Copy source code
COPY . .

RUN npm ci

# Set environment variables
ENV PORT=3001

# Expose API port
EXPOSE 3001

# Start the service (development mode)
CMD ["sh", "-c", "cd src && npx sequelize db:migrate && cd .. && npm run dev"]
