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
  url: url + '/cmopenforcontrolstatus'
}
request.post(opt, function (err, resp, body) {
  // This is intentional
})

var opt2 = {
  body: postData,
  json: true,
  url: url + '/cmtest_openforcontrolstatus'
}
request.post(opt2, function (err, resp, body) {
  // This is intentional
})

var opt3 = {
  body: postData,
  json: true,
  url: url + '/policies_openforcontrolstatus'
}
request.post(opt3, function (err, resp, body) {
  // This is intentional
})

var opt4 = {
  body: postData,
  json: true,
  url: url + '/policiestest_openforcontrolstatus'
}
request.post(opt4, function (err, resp, body) {
  // This is intentional
})

var opt5 = {
  body: postData,
  json: true,
  url: url + '/clause_openforcontrolstatus'
}
request.post(opt5, function (err, resp, body) {
  // This is intentional
})

var opt6 = {
  body: postData,
  json: true,
  url: url + '/clausetest_openforcontrolstatus'
}
request.post(opt6, function (err, resp, body) {
  // This is intentional
})
