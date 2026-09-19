FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
ENV VITE_API_BASE_URL=http://100.90.10.13:5000/api
RUN npm run build
EXPOSE 5173
CMD ["npm", "run", "preview"]
