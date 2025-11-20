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
logger = require('logger').createLogger(config.LOG_FILE_URL + 'internalauditfollowcron_' + date + '.log')

var Commonfile = require('../controllers/commontbfields')
var postData = {
  secretparam: config.secretparam
}
var url = config.url

var opt6 = {
  body: postData,
  json: true,
  url: url + '/internalauditfollowupmail'
}
request.post(opt6, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Internal Audit Observations', logger)
})
var opt1 = {
  body: postData,
  json: true,
  url: url + '/externalauditfollowupmail'
}
request.post(opt1, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'External Audit', logger)
})
var opt2 = {
  body: postData,
  json: true,
  url: url + '/compliancefollowupmail'
}
request.post(opt2, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Compliance', logger)
})
