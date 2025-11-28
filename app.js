"use strict";

var session = require("express-session");
var cookieParser = require("cookie-parser");
var bodyParser = require("body-parser");
var express = require("express");
var app = express();
var url = require("url");
var redis = require("redis");
var RedisStore = require("connect-redis")(session);
var signature = require("cookie-signature");
var Raven = require("raven");
var config = require("./config");
var path = require("path");
var http = require("http");
var server = http.createServer(app);

var env = process.env.NODE_ENV || "development";
console.log("ENV:", env);

const { Connection } = require("tedious");

const testConn = new Connection({
  userName: config.DB_USER,
  password: config.DB_PWD,
  server: config.DB_SERVER,
  options: {
    database: config.DB_DBNAME,
    encrypt: false,
    trustServerCertificate: true,
  },
});

console.log("Testing MSSQL connection...");

testConn.on("connect", function (err) {
  if (err) {
    console.error("❌ MSSQL connection FAILED");
    console.error("Reason:", err);
  } else {
    console.log("✔ MSSQL connected successfully");
  }
  testConn.close();
});

// --- SENTRY ---
if (env === "production") {
  Raven.config(
    "https://d5bb20a6925d4dd8b2a9cf8d3b722756@o494445.ingest.sentry.io/5783881",
    { tags: { application: "bdo-api" }, environment: env },
  ).install();
}

// --- ERROR HANDLERS ---
function logErrors(err, req, res, next) {
  console.error(err);
  if (err.stack) console.error(err.stack);
  next(err);
}
function clientErrorHandler(err, req, res, next) {
  res.set("Connection", "close");
  res.status(200).send({
    status: err.status,
    info: err.message || "Something went wrong!",
    code: err.code || 400,
    data: err.data || null,
  });
}

// --- CORS ---
var allowCrossDomain = function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Methods", "GET,PUT,POST,DELETE,OPTIONS");
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, sessionID, Content-Length, X-Requested-With",
  );
  res.header("X-Frame-Options", "DENY");
  res.header("X-Content-Type-Options", "nosniff");
  res.header("cache-control", "no-cache");
  res.header("X-XSS-Protection", "1");
  next();
};

app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));
app.use(cookieParser());
app.use(allowCrossDomain);

// --- SESSION HEADER ---
app.use(function (req, res, next) {
  var sessionHeader = req.headers.sessionid;
  req.cookies.sessionID = sessionHeader
    ? decodeURIComponent(sessionHeader)
    : "";
  next();
});

// ==========================
//   REDIS INITIALIZATION
// ==========================
let redisHost, redisPort, redisPass, redisDb;

// CASE 1: REDISCLOUD_URL provided
if (config.REDISCLOUD_URL) {
  const parsed = url.parse(config.REDISCLOUD_URL);

  redisHost = parsed.hostname;
  redisPort = parsed.port || 6379;

  // extract ":password"
  if (parsed.auth && parsed.auth.includes(":")) {
    redisPass = parsed.auth.split(":")[1]; // password only
  }

  // extract db from /0 or /1 at end
  if (parsed.pathname && parsed.pathname.length > 1) {
    redisDb = parseInt(parsed.pathname.substring(1)) || 0;
  } else {
    redisDb = 0;
  }
}
// CASE 2: Local docker redis (DEFAULT)
else {
  redisHost = process.env.REDIS_HOST || config.REDIS_HOST || "localhost";
  redisPort = process.env.REDIS_PORT || config.REDIS_PORT || 6379;
  redisPass = process.env.REDIS_PASSWORD || config.REDIS_PASSWORD || null;
  redisDb = process.env.REDIS_DB || config.REDIS_DB || 0;
}

console.log("Using Redis:", { redisHost, redisPort, redisDb });

// --- Create Redis client (OLD v2 syntax) ---
var client = redis.createClient(redisPort, redisHost);

// Add AUTH if password exists
if (redisPass) {
  client.auth(redisPass, function (err) {
    if (err) console.error("Redis auth error:", err);
    else console.log("Redis AUTH ok");
  });
}

// Select DB index
client.select(redisDb, function (err) {
  if (err) console.error("Redis DB select error:", err);
  else console.log("Redis DB", redisDb, "selected");
});

client.on("error", function (err) {
  console.error("REDIS ERROR:", err);
});

client.on("connect", function () {
  console.log("Redis connected ✔");
});

// --- Session store ---
var sessionStore = new RedisStore({
  client: client,
  host: redisHost,
  port: redisPort,
  pass: redisPass,
  db: redisDb,
  prefix: "sess:",
});

// --- express-session ---
app.use(
  session({
    secret: config.token_salt,
    key: "sessionID",
    rolling: true,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: { maxAge: config.maxAge },
  }),
);

// --- ROUTES ---
require("./routes")(app);

// --- ERRORS ---
app.use(logErrors);
app.use(clientErrorHandler);

// --- START SERVER ---
var port = process.env.PORT || 5556;
server.listen(port);
console.log("Listening on port:", port);

module.exports = { server, app };
