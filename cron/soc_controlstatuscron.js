process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0' // Avoids DEPTH_ZERO_SELF_SIGNED_CERT error for self-signed certs
var request = require('request')
var config = require('./config')

var postData = {
  secretparam: config.secretparam
}

var url = config.url

var opt3 = {
  body: postData,
  json: true,
  url: url + '/socopenforcontrolstatus'
}
request.post(opt3, function (err, resp, body) {
  if (err) {
    console.log('err', err)
  }
})
var opt4 = {
  body: postData,
  json: true,
  url: url + '/soctest_openforcontrolstatus'
}
request.post(opt4, function (err2, resp, body) {
  if (err2) {
    console.log('err', err2)
  }
})
