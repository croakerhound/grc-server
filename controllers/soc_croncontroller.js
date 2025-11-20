process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var config = require('../config')
var User = require('../models/user')

var async = require('async')
var forEach = require('async-foreach').forEach
function socopenforcontrolstatus (req, res, newtype) {
  var schedulardetails = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      openforcontrolstatusanswered(req, res, schedulardetails, newtype)
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'socopenforcontrolstatus')
  request.addParameter('type', TYPES.VarChar, newtype)
  dbConnector.callProcedure(request)
}

function openforcontrolstatusanswered (req, res, schedulardetails, newtype) {
  var answered = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      forEach(schedulardetails, function (details, index, arr) {
        var done = this.async();
        (function addItem (details2) {
          controlstatusfail(req, res, details2, answered, newtype, function (count) {
            if (count) {
              done()
            }
          })
        })(details)
      }, function (notAborted, arr) {
        res.json([])
      })
    }
  })
  request.on('row', function (columns) {
    answered.push(new User.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'socopenforcontrolstatusanswered')
  request.addParameter('type', TYPES.VarChar, newtype)
  dbConnector.callProcedure(request)
}
function controlstatusfail (req, res, schedulardetails, answered, newtype, cb) {
  

  if (schedulardetails.repeatfrequency === 'Daily') {
    var k = 1
    if (schedulardetails.repeatsnum) {
      k = 1 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Weekly') {
    k = 7
    if (schedulardetails.repeatsnum) {
      k = 7 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Monthly') {
    k = 30
    if (schedulardetails.repeatsnum) {
      k = 30 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Yearly') {
    k = 365
    if (schedulardetails.repeatsnum) {
      k = 365 * (schedulardetails.repeatsnum)
    }
  }
  var now = new Date()
  now.setUTCHours(0, 0, 0, 0)
  var startson = new Date(schedulardetails.startson)
  schedulardetails.status = 'pending'
  schedulardetails.answereddates = []
  var questionsarray = []
  var now2
  if (new Date(schedulardetails.endson) > now) {
    now2 = now
  } else {
    now2 = new Date(schedulardetails.endson)
  }

  
  for (var d = startson; d <= now2; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+k)) {
  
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
    var newquestiondate = yyyy + '-' + mm + '-' + dd

    questionsarray.push(newquestiondate)

    var j
    for (j in answered) {
      if (answered[j].id === schedulardetails.id) {
        if (answered[j].questioncreateddate === questiondate) {
          schedulardetails.answereddates.push(newquestiondate)
        }
      }
    }
  }

  var filtered = questionsarray.filter(function (e) { return this.indexOf(e) < 0 }, schedulardetails.answereddates)

  var emailtoriskowner = []
  if (filtered) {
    forEach(filtered, function (filteredq, index, arr) {
      var done = this.async();
      (function addItem (filteredq2) {
        updatecontrolassessmentschedule(req, res, schedulardetails, filteredq2, now, newtype, function (count) {
          if (count) {
            emailtoriskowner.push(count)
            done()
          }
        })
      })(filteredq)
    }, function (notAborted, arr) {
      return cb(emailtoriskowner)
    })
  } else {
    return cb([])
  }

  
}
function updatecontrolassessmentschedule (req, res, schedulardetails, filteredq, now, newtype, cb) {
  
  var products = []
  if (schedulardetails.openfor) {
    var qnDateOpenFieldAdded = new Date(filteredq)
    qnDateOpenFieldAdded.setDate((new Date(qnDateOpenFieldAdded)).getDate() +
    (schedulardetails.openfor))
    if (qnDateOpenFieldAdded < now) {
      var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
        if (err) {
          console.log(err)
          res.status(500).json({ error: err })
          return cb(products)
        } else {
          dbConnector.closeConnection(request.__connection)
          return cb(products)
        }
      })

      var ip = req.session.ipaddress
      var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
      request.addParameter('StatementType', TYPES.VarChar, 'socupdatecontrolassessmentschedule')
      request.addParameter('id', TYPES.Int, schedulardetails.id)
      request.addParameter('question', TYPES.VarChar, schedulardetails.question)
      request.addParameter('stype', TYPES.VarChar, 'autofail')
      request.addParameter('orgid', TYPES.Int, schedulardetails.organisation_id)
      request.addParameter('questioncreateddate', TYPES.VarChar, filteredq)
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      request.addParameter('type', TYPES.VarChar, newtype)
      dbConnector.callProcedure(request)
    } else {
      return cb(products)
    }
  } else {
    return cb(products)
  }
}
var controller = {
  socopenforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      socopenforcontrolstatus(req, res, 'question')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  soctest_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      socopenforcontrolstatus(req, res, 'test')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  }

}
module.exports = controller
