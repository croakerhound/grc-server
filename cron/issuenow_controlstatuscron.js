process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0' // Avoids DEPTH_ZERO_SELF_SIGNED_CERT error for self-signed certs
var request = require('request')
var config = require('./config')
var postData = {
  secretparam: config.secretparam
}
var url = config.url


var opt = {
  body: postData,
  json: true,
  url: url + '/issuenow_controlstatus'
}
request.post(opt, function (err, resp, body) {
  // This is intentional
})

var opt2 = {
  body: postData,
  json: true,
  url: url + '/issuenowtest_controlstatus'
}
request.post(opt2, function (err, resp, body) {
  // This is intentional
})

var opt3 = {
  body: postData,
  json: true,
  url: url + '/cmissuenow_controlstatus'
}
request.post(opt3, function (err, resp, body) {
  // This is intentional
})

var opt4 = {
  body: postData,
  json: true,
  url: url + '/policiesissuenow_controlstatus'
}
request.post(opt4, function (err, resp, body) {
  // This is intentional
})
var opt5 = {
  body: postData,
  json: true,
  url: url + '/policiestestissuenow_controlstatus'
}
request.post(opt5, function (err, resp, body) {
  // This is intentional
})
var opt6 = {
  body: postData,
  json: true,
  url: url + '/clauseissuenow_controlstatus'
}
request.post(opt6, function (err, resp, body) {
  // This is intentional
})

var opt7 = {
  body: postData,
  json: true,
  url: url + '/clausetestissuenow_controlstatus'
}
request.post(opt7, function (err, resp, body) {
   // This is intentional
})
