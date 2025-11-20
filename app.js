'use strict'; 
var session = require('express-session'),
    cookieParser = require('cookie-parser'),
    bodyParser = require('body-parser'),
    express = require('express'),
    app = express(),
	url = require('url'),
    redis = require("redis"),
    //modified
    RedisStore = require('connect-redis')(session),
    sessionStore,
    signature = require('cookie-signature'),
	//supertest =require('supertest'),

    client,
    redisUrl,
    redisAuth;
	var Raven = require('raven');
	var env = process.env.NODE_ENV || 'local';
	var config = require('./config');
	var path = require('path');
	var server = require('http').createServer(app);
	

	//Raven configure

if(env == 'production') {
Raven.config('https://d5bb20a6925d4dd8b2a9cf8d3b722756@o494445.ingest.sentry.io/5783881', {
    tags: {
        application: 'bdo-api'
    },
    environment: env
}).install();
}
//log error
function logErrors(err, req, res, next) {
    console.log('logError');
    console.error(err);
    //http://en.wikipedia.org/wiki/List_of_HTTP_status_codes
    if (err.stack) {
        console.error(err.stack);
    }
    next(err);
}

//error
function getErrorCode(err) {
    return 405;
}

// Client error handler
function clientErrorHandler(err, req, res, next) {
    console.log('clientErrorHandler');
    
    res.set('Connection', 'close');
	var d = { 
        status: err.status,
        info: err.message || 'Something went really wrong!!!',
        code: err.code || 400
    };
	if (err.data) {
		d.data = err.data;
	}

	if(env == process.env.NODE_ENV) {
    Raven.captureException(err, function (sendErr, eventId) {
			//This callback fires once the report has been sent to Sentry
        if (sendErr) {
            console.error('Failed to send captured exception to Sentry');
        } else {
            console.log('Captured exception and send to Sentry successfully');
            Raven.captureMessage(err.message, function (err2, eventId2) {
                //// The message has now been sent to Sentry
            });
        }
    });
	}
    
    res.status(200).send(d);
}

//To handle requests from valid domains.
var allowCrossDomain = function (req, res, next) {
	
	res.header('Access-Control-Allow-Origin', '*');
	res.header('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS');
	res.header('Access-Control-Allow-Headers', 'Content-Type, sessionID, Content-Length, X-Requested-With');	 
	res.header('X-Frame-Options', 'DENY');	 
	res.header('X-Content-Type-Options', 'nosniff');	
	//res.header('cache-control', 'no-cache, no-store, must-revalidate'),
	res.header('cache-control', 'no-cache');
	res.header('X-XSS-Protection', '1');	
	next();
};

app.use(bodyParser.json({limit: '50mb'}));
app.use(bodyParser.urlencoded({limit: '50mb', extended: true}));

//Authorization check for Request Header 
var authHeader = function (req, res, next) {
    
    var sessionHeader = req.headers.sessionid;
	req.cookies.sessionID = '';
    
    if (sessionHeader) {
		req.cookies.sessionID = decodeURIComponent(sessionHeader);
    }
    
    next();
};

//set env
env = app.get('env') || 'dev';
console.log('env',env);

//settings for development env
if (env == 'development' || env  == 'production') {

	console.log('development', env);
	redisUrl = url.parse(config.REDISCLOUD_URL);
    redisAuth = redisUrl.auth.split(':');
    app.set('redisHost', redisUrl.hostname);
    app.set('redisPort', redisUrl.port);
    app.set('redisDb', redisAuth[0]);
	app.set('redisPass', redisAuth[1]);

     
	client = redis.createClient(app.get('redisPort'), app.get('redisHost'));
    client.auth(app.get('redisPass'), function() {
        console.log("Connected!*****");
        app.set('client', client);
    });
    app.set('client', client);
	app.use(allowCrossDomain);  
}



// use cookie
app.use(cookieParser());

//use auth header
app.use(authHeader);

//set session store
sessionStore = new RedisStore({
    host: app.get('redisHost') || 'localhost',
    port: app.get('redisPort'),
    pass: app.get('redisPass')
});

//app.set('trust proxy', 0) // trust first proxy
app.use(session({
    secret: config.token_salt,
    key: 'sessionID',
    rolling: true,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
		maxAge : config.maxAge, // 30 mins
   cookie : {
        maxAge : config.maxAge // 30 mins
    }
}));



app.use(bodyParser.urlencoded({extended: true}));
app.use(bodyParser.json());



require('./routes')(app);
app.use(logErrors);
app.use(clientErrorHandler);


var port = (process.env.PORT || 5556);
server.listen(port);
console.log('listening on: ' + port) ;

module.exports = {
    server : server,
  //  api : api,
    app : app
};

//export module
//module.exports = app;

process.on('uncaughtException', function (err) {
    //log the error
    console.error(err);
    console.log('uncaughtException ***', err);
    //sessionStore.client.quit();
    //client.quit();
    //let's tell our master we need to be disconnected
    //in a worker process, this will signal the master that something is wrong
    //the master will immediately spawn a new worker
    //and the master will disconnect our server, allowing all existing traffic to end naturally
    //but not allowing this process to accept any new traffic
});
