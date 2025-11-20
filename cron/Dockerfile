FROM ubuntu:16.04
RUN apt-get update && apt-get -y install cron
# Copy bdo-cron file to the cron.d directory
COPY cronjobs /etc/cron.d/cronjobs
# Give execution rights on the cron job
RUN chmod 0644 /etc/cron.d/cronjobs
# Apply cron job
RUN crontab /etc/cron.d/cronjobs
# Create the log file to be able to run tail
RUN touch /var/log/cron.log

ENV NODE_VERSION=6.11.2
RUN apt-get update && \
    apt-get install wget curl ca-certificates rsync -y
RUN curl -sL https://deb.nodesource.com/setup_6.x  | bash -
RUN apt-get -y install nodejs
RUN npm install -g n
RUN n 6.11.2
ADD package.json /tmp/package.json
RUN cd /tmp && npm install
RUN mkdir -p /src && cp -a /tmp/node_modules /src
COPY . /src
EXPOSE 5000
WORKDIR /src
CMD cron && tail -f /var/log/cron.log
