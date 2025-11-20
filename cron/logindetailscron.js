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
  url: url + '/deletelogindetails'
}
request.post(opt, function (err, resp, body) {
  console.log('111111111111111111111111', body)
})
