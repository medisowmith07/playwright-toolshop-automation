# Official Playwright image: browsers and OS dependencies pre-installed
FROM mcr.microsoft.com/playwright:v1.66.0-noble

WORKDIR /app
ENV CI=true

COPY package*.json ./
RUN npm ci

COPY . .

CMD ["npx", "playwright", "test"]
