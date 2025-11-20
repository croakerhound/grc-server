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
logger = require('logger').createLogger(config.LOG_FILE_URL + 'linkwithermcron_' + date + '.log')
var Commonfile = require('../controllers/commontbfields')
var postData = {
  secretparam: config.secretparam
}
var url = config.url

var opt = {
  body: postData,
  json: true,
  url: url + '/linkwithermcronemail'
}
request.post(opt, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Internal Audit Observations link with erm', logger)
})
var opt2 = {
  body: postData,
  json: true,
  url: url + '/customerlinkwitherm'
}
request.post(opt2, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Customer Complaints link with erm', logger)
})
var opt3 = {
  body: postData,
  json: true,
  url: url + '/incidentlinkwitherm'
}
request.post(opt3, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Incident management link with erm', logger)
})
var opt4 = {
  body: postData,
  json: true,
  url: url + '/externallinkwitherm'
}
request.post(opt4, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'External Audit Points link with erm', logger)
})
var opt5 = {
  body: postData,
  json: true,
  url: url + '/compliance_non_conformitieslinkwitherm'
}
request.post(opt5, function (err, resp, body) {
  Commonfile.commonForLoops(body, 'Compliance link with erm', logger)
})
