process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var nodemailer = require('nodemailer')
var config = require('../config')

var forEach = require('async-foreach').forEach
var Treatment = require('../models/treatment')
function riskreviewstatusclearing (req, res, controllerType) {
  var riskdetails = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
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
      var today = month + '/' + dt + '/' + year
      var today1 = year + '-' + month + '-' + dt

      for (var k in riskdetails) {
        if (riskdetails[k].riskreviewfrequency) {
          var i
          var now = new Date()
          var now2 = new Date(riskdetails[k].riskreviewdate)
          if (riskdetails[k].riskreviewfrequency === 'Monthly') {
            i = 30
          }
          if (riskdetails[k].riskreviewfrequency === 'Quarterly') {
            i = 90
          }
          if (riskdetails[k].riskreviewfrequency === 'Half-yearly') {
            i = 180
          }
          if (riskdetails[k].riskreviewfrequency === 'Yearly') {
            i = 365
          }
          for (var d = now2; d <= now; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i)) {
         
            var dd = d.getDate()
            var mm = d.getMonth() + 1 // January is 0!
            var yyyy = d.getFullYear()
            if (dd < 10) {
              dd = '0' + dd
            }
            if (mm < 10) {
              mm = '0' + mm
            }
            var questiondate = mm + '/' + dd + '/' + yyyy
            var questionlastdate = new Date(questiondate) // Now
            questionlastdate.setDate(questionlastdate.getDate() + (i - 1))
            var questionlastdatedd = questionlastdate.getDate()
            var questionlastdatemm = questionlastdate.getMonth() + 1 // January is 0!
            var questionlastdateyyyy = questionlastdate.getFullYear()
            if (questionlastdatedd < 10) {
              questionlastdatedd = '0' + questionlastdatedd
            }
            if (questionlastdatemm < 10) {
              questionlastdatemm = '0' + questionlastdatemm
            }
            questionlastdate = questionlastdatemm + '/' + questionlastdatedd + '/' + questionlastdateyyyy

            if (today == questiondate) {
              riskdetails[k].date = questiondate
            }
            if (today == questionlastdate) {
              riskdetails[k].lastdate = questiondate
            }
          }
        } else {
          if (today1 == riskdetails[k].riskreviewdate) {
            riskdetails[k].date = questiondate
          }
        }
      }
      var riskdetailsreview = []
      var riskdetailslastreview = []
      for (i in riskdetails) {
        if (riskdetails[i].date) {
          riskdetailsreview.push(riskdetails[i])
        }
        if (riskdetails[i].lastdate) {
          riskdetailslastreview.push(riskdetails[i].id)
        }
      }
      if (controllerType === 'riskreviewstatus') {
        riskreviewstatusnull(req, res, riskdetailsreview, riskdetailslastreview)
      } else {
        riskreviewemailidentifier(req, res, riskdetailsreview, riskdetailslastreview)
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Treatment.riskreviewfrequencyemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskreviewfrequencyemail')
  dbConnector.callProcedure(request)
}

function riskreviewstatusnull (req, res, riskdetailsreview, riskdetailslastreview) {
  var emailtem = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(emailtem)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskreviewstatusnull')
  request.addParameter('Createddate', TYPES.VarChar, (new Date().toISOString().slice(0, 19).replace('T', ' ')))
  request.addParameter('riskdetailslastreview', TYPES.VarChar, (riskdetailslastreview).toString())

  dbConnector.callProcedure(request)
}
function emailtoreviewer (riskdetailsreview, emailtem, cb) {
  var content = emailtem[0].description
  content = content.replace('[risk_ref]', riskdetailsreview.riskreferenceno)
  content = content.replace('[risk_title]', riskdetailsreview.title)
  content = content.replace('[name]', riskdetailsreview.assignedtoname)
  var output = []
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
  logger = require('logger').createLogger('logs/riskreview_' + date + '.log')
  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = emailtem[0].subject
  var mailOptions = {
    from: config.from_email, // sender address
    to: riskdetailsreview.email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('error', error)
      logger.info('Email:', riskdetailsreview.email, 'Time:', new Date(), 'Success:', 'false', 'Details:', riskdetailsreview, 'Error:', error)
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      logger.info('Email:', riskdetailsreview.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', riskdetailsreview)
      return cb(output)
    }
  })
}
function riskreviewemailidentifier (req, res, riskdetailsreview, riskdetailslastreview) {
  var emailtem = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(emailtem)
      forEach(riskdetailsreview, function (details, index, arr) {
        var done = this.async();
        (function addItem (details2) {
          emailtoreviewer(details2, emailtem, function (count) {
            if (count) {
              done()
            }
          })
        })(details)
      }, function (notAborted, arr) {
        console.log('completed10')
      })
    }
  })
  request.on('row', function (columns) {
    emailtem.push(new Treatment.frequencyemailcontent(columns))
  })
  var identifier = 'RISK_REVIEWER'
  request.addParameter('StatementType', TYPES.VarChar, 'riskreviewemailidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}

var controller = {
  riskreviewstatusclearing: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      riskreviewstatusclearing(req, res, 'riskreviewstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  riskreviewfrequencyemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      riskreviewstatusclearing(req, res, 'frequencyemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  }
}
module.exports = controller
