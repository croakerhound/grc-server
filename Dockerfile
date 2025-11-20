#FROM node:8-slim
#FROM node:6.11.2-slim
FROM node:14-slim
RUN apt-get -o Acquire::Check-Valid-Until=false update && apt-get -y install wget bzip2 xz-utils libfontconfig1 libxrender1 libxext6
RUN mkdir -p /tmp/phantomjs && cd /tmp/phantomjs && wget -q https://github.com/Medium/phantomjs/releases/download/v2.1.1/phantomjs-2.1.1-linux-x86_64.tar.bz2
RUN tar xjf /tmp/phantomjs/phantomjs-2.1.1-linux-x86_64.tar.bz2
RUN cp -a phantomjs-2.1.1-linux-x86_64/bin/phantomjs /usr/bin/
ADD package.json /tmp/package.json
RUN cd /tmp && npm install
RUN mkdir -p /src && cp -a /tmp/node_modules /src
COPY . /src
EXPOSE  5000
#ENV NODE_ENV production
RUN mkdir -p /opt/logs
WORKDIR /src
#CMD ["node", "/src/app.js"]
CMD node /src/app.js >> /src/logs/api.log 2>> /src/logs/api-error.log

