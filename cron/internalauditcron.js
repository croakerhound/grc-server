process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0' // Avoids DEPTH_ZERO_SELF_SIGNED_CERT error for self-signed certs
var request = require('request')
var config = require('./config')
var date = new Date()
var year = date.getFullYear()
var month = date.getMonth() + 1
var dt = date.getDate()
if (dt < 10) {
  dt = '0' + dt
}
if (month < 10) {
  month = '0' + month
}
date = year + '_' + month + '_' + dt

var logger = require('logger').createLogger()
logger = require('logger').createLogger(config.LOG_FILE_URL + 'internalauditcron_' + date + '.log')
var Commonfile = require('../controllers/commontbfields')
var postData = {
  secretparam: config.secretparam
}
var url = config.url

var opt = {
  body: postData,
  json: true,
  url: url + '/internalaudittimelinemail'
}
request.post(opt, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Internal Audit Observations', logger)
})
var opt2 = {
  body: postData,
  json: true,
  url: url + '/externalaudittimelinemail'
}
request.post(opt2, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'External Audit Points', logger)
})
var opt3 = {
  body: postData,
  json: true,
  url: url + '/incidenttimelinemail'
}
request.post(opt3, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Incident management', logger)
})

var opt4 = {
  body: postData,
  json: true,
  url: url + '/customertimelinemail'
}
request.post(opt4, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Customer Complaints', logger)
})

var opt5 = {
  body: postData,
  json: true,
  url: url + '/compliance_non_conformitiestimelinemail'
}
request.post(opt5, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Compliance', logger)
})
