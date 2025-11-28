// config.js
"use strict";

const config = {
  usertypes: {},

  // security / app
  token_salt: process.env.TOKEN_SALT || "656541654asdsadpgfgi",
  api_version: "/api/v1/",
  secretparam: "djfhdjkjk32234274dssjfwjsdadnad",
  maxAge: 30 * 60 * 1000, // 30 minutes

  // Redis
  // You can set either REDISCLOUD_URL or the host/port/db/password vars below.
  REDISCLOUD_URL: process.env.REDISCLOUD_URL || "",
  REDIS_HOST: process.env.REDIS_HOST || "localhost",
  REDIS_PORT: process.env.REDIS_PORT || 6379,
  REDIS_DB: process.env.REDIS_DB ? parseInt(process.env.REDIS_DB, 10) : 0,
  REDIS_PASSWORD: process.env.REDIS_PASSWORD || "",

  // MSSQL (use environment variables in production)
  DB_USER: process.env.DB_USER || "sa",
  DB_PWD: process.env.DB_PWD || "essl",
  DB_SERVER: process.env.DB_SERVER || "localhost",
  DB_DBNAME: process.env.DB_DBNAME || "testingbdodb3",

  // emails
  from_email: process.env.FROM_EMAIL || "BDO Support<grc-connect@bdo.mu>",
  to_email: process.env.TO_EMAIL || "chaitan.purmessur@bdo.mu",

  // smtp
  smtp_setting:
    process.env.SMTP_SETTING ||
    "smtp://grc-connect@bdo.mu:vdvzcnfjwkxsqnnm@smtp.office365.com",

  // other
  db_name: process.env.DB_INDEX_NAME || "bdotest",
  url: process.env.API_URL || "http://192.168.3.41:2244/api/v1",
  fileuploadpath:
    process.env.FILE_UPLOAD_PATH || "/var/www/html/bdo/public/files/",
  LOG_FILE_URL: process.env.LOG_PATH || "../logs/",
};

global.perpage = 20;
module.exports = config;
