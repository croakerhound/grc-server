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

logger = require('logger').createLogger(config.LOG_FILE_URL + 'aml_know_your_customercron_' + date + '.log')
var forEach = require('async-foreach').forEach
var nodemailer = require('nodemailer')
var postData = {
  secretparam: config.secretparam,
  module: 'aml'
}
var url = config.url

var opt = {
  body: postData,
  json: true,
  url: url + '/bcmvalidationemail'
}
request.post(opt, function (err, resp, body) {
  forEach(body[0].details, function (details, index, arr) {
    var done = this.async();
    (function addItem (details2) {
      cntrlassmentMail(details2, body[0].products, function (count) {
        if (count) {
          done()
        }
      })
    })(details)
  }, function (notAborted, arr) {
    forEach(body[1].details, function (details, index, arr3) {
      var done = this.async();
      (function addItem (details2) {
        cntrlassmentMail(details2, body[1].products, function (count2) {
          if (count2) {
            done()
          }
        })
      })(details)
    }, function (notAborted2, arr2) {
      console.log('completed2')
    })
  })
})

function cntrlassmentMail (body, products, cb) {
  var content = products.description
  content = content.replace('[name]', body.firstname)
  content = content.replace('[title]', body.title)
  if (body.identifier2) {
    content = content.replace('[document_name]', body.identifier2)
  }

  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = products.subject
  var output = []
  var mailOptions = {
    from: config.from_email, // sender address
    to: body.email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('error', error)
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'false', 'Details:', body)
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', body)
      return cb(output)
    }
  })
}

var postData2 = {
  secretparam: config.secretparam,
  module: 'aml_policies'
}
var opt2 = {
  body: postData2,
  json: true,
  url: url + '/bcmvalidationemail'
}
request.post(opt2, function (err, resp, body) {
  forEach(body[0].details, function (details, index, arr) {
    var done = this.async();
    (function addItem (details2) {
      cntrlassmentMail(details2, body[0].products, function (count3) {
        if (count3) {
          done()
        }
      })
    })(details)
  }, function (notAborted, arr) {
    forEach(body[1].details, function (details, index, arr3) {
      var done = this.async();
      (function addItem (details2) {
        cntrlassmentMail(details2, body[1].products, function (count4) {
          if (count4) {
            done()
          }
        })
      })(details)
    }, function (notAborted2, arr2) {
      console.log('completed2')
    })
  })
})
