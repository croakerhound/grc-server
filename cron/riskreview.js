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
logger = require('logger').createLogger(config.LOG_FILE_URL + 'riskreview_' + date + '.log')
var forEach = require('async-foreach').forEach
var Commonfile = require('../controllers/commontbfields')
var postData = {
  secretparam: config.secretparam
}
var url = config.url

var opt = {
  body: postData,
  json: true,
  url: url + '/riskreviewemail'
}
request.post(opt, function (err, resp, body) {
  forEach(body[0].details, function (details, index, arr) {
    var done = this.async();
    (function addItem (details2) {
      Commonfile.cronNodeMailFun(details2, body[0].products, 'riskreview', logger, function (count) {
        if (count) {
          done()
        }
      })
    })(details)
  }, function (notAborted, arr2) {
    console.log('completed')

    forEach(body[1].details, function (details, index, arr3) {
      var done = this.async();
      (function addItem (details2) {
        Commonfile.cronNodeMailFun(details2, body[1].products, 'riskreview', logger, function (count2) {
          if (count2) {
            done()
          }
        })
      })(details)
    }, function (notAborted2, arr4) {
      console.log('completed2')
    })
  })
})
