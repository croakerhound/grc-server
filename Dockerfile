
# FROM node:18-slim

# # Install dependencies
# RUN apt-get -o Acquire::Check-Valid-Until=false update && \
#     apt-get -y install wget bzip2 xz-utils libfontconfig1 libxrender1 libxext6 && \
#     apt-get clean && rm -rf /var/lib/apt/lists/*

# # Install PhantomJS
# RUN mkdir -p /tmp/phantomjs && \
#     cd /tmp/phantomjs && \
#     wget -q https://github.com/Medium/phantomjs/releases/download/v2.1.1/phantomjs-2.1.1-linux-x86_64.tar.bz2 && \
#     tar xjf phantomjs-2.1.1-linux-x86_64.tar.bz2 && \
#     cp phantomjs-2.1.1-linux-x86_64/bin/phantomjs /usr/bin/ && \
#     rm -rf /tmp/phantomjs

# # Install dependencies
# WORKDIR /src
# COPY package.json ./
# RUN npm install

# # Copy application
# COPY . .

# # Create logs directory
# RUN mkdir -p /src/logs

# EXPOSE 5000

# CMD ["node", "/src/app.js"]
#
FROM node:10

WORKDIR /app
COPY . .
RUN npm install

CMD ["npm", "run", "dev"]

EXPOSE 5556
