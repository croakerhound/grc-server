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
logger = require('logger').createLogger(config.LOG_FILE_URL + 'soc_schedulercron_' + date + '.log')

var forEach = require('async-foreach').forEach
var nodemailer = require('nodemailer')
var postData = {
  secretparam: config.secretparam
}

var url = config.url
var opt = {
  body: postData,
  json: true,
  url: url + '/soc_controlassessmentschedular'
}
request.post(opt, function (err, resp, body) {
  if (err) {
    console.log('err', err)
  }
  commonForLoops(body, 'soccontrols')
})

var opt2 = {
  body: postData,
  json: true,
  url: url + '/soctestcontrolassessmentschedular'
}
request.post(opt2, function (err, resp, body) {
  if (err) {
    console.log('err', err)
  }
  commonForLoops(body, 'soc_test')
})
var opt8 = {
  body: postData,
  json: true,
  url: url + '/soc_issuenow_controlstatus'
}
request.post(opt8, function (err, resp, body) {
  if (err) {
    console.log('err', err)
  }
})
var opt9 = {
  body: postData,
  json: true,
  url: url + '/soc_issuenowtest_controlstatus'
}
request.post(opt9, function (err2, resp, body) {
  if (err2) {
    console.log('err', err2)
  }
})

function commonForLoops (body, type) {
  forEach(body[0].details, function (details, index, arr) {
    var done = this.async();
    (function addItem (details2) {
      cntrlassmentMail(details2, body[0].emailtemplatedetails, 'Control Assessment Scheduled', 'assessment_scheduled', type, function (count) {
        if (count) {
          done()
        }
      })
    })(details)
  }, function (notAborted, arr2) {
    console.log('completed1')
    forEach(body[1].details, function (details, index, arr3) {
      var done = this.async();
      (function addItem (details2) {
        cntrlassmentMail(details2, body[1].emailtemplatedetails, 'Question not answered', 'question_not_answered', type, function (count2) {
          if (count2) {
            done()
          }
        })
      })(details)
    }, function (notAborted2, arr4) {
      console.log('completed2')
      forEach(body[2].details, function (details, index, arr5) {
        var done = this.async();
        (function addItem (details2) {
          cntrlassmentMail(details2, body[2].emailtemplatedetails, 'Control Assessment Reminder', 'reminder_email', type, function (count3) {
            if (count3) {
              done()
            }
          })
        })(details)
      }, function (notAborted3, arr6) {
        console.log('completed3')
        forEach(body[3].details, function (details, index, arr7) {
          var done = this.async();
          (function addItem (details2) {
            cntrlassmentMail(details2, body[3].emailtemplatedetails, 'Grouped Email', 'grouped_email', type, function (count4) {
              if (count4) {
                done()
              }
            })
          })(details)
        }, function (notAborted4, arr8) {
          console.log('completed4')
        })
      })
    })
  })
}
function cntrlassmentMail (body, emailtemplatedetails, type, typeId, emailtype, cb) {
  var content = emailtemplatedetails.description
  content = content.replace('[question]', body.question)
  content = content.replace('[name]', body.firstname)
  if (body.referenceno) {
    content = content.replace('[control_ref]', body.referenceno)
  }
  var output = [{ status: true }]

  if (typeId === 'reminder_email') {
    content = content.replace('[no_of_days]', body.no_ofdays_left)
  }
  if (typeId === 'assessment_scheduled') {
    content = content.replace('[openfor]', body.openfor)
  }
  if (emailtype ==='soc_test'){
    content = content.replace('[entity_id]', body.entity_id)
  }
  content = content.replace('[date]', body.questiondatelink)

  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = emailtemplatedetails.subject
  var mailOptions = {
    from: config.from_email, // sender address
    to: body.email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('error soc', error)
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'false', 'Type:', type, 'emailtype:', emailtype, 'Details:', body)
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'true', 'Type:', type, 'emailtype:', emailtype, 'Details:', body)
      return cb(output)
    }
  })
}
