process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var config = require('../config')

var Issuenow = require('../models/user')

var forEach = require('async-foreach').forEach
function issuenow_controlstatus (req, res, statement) {
  var schedulardetails2 = []
  var request = new Request('dbo.Issuenow', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([])
      forEach(schedulardetails2, function (schedulardetails, index, arr) {
        var done = this.async();
        (function addItem (schedulardetails4) {
          if (!schedulardetails4.answerid) {
            var dateon = new Date(schedulardetails4.startson)
            var year = dateon.getFullYear()
            var month = dateon.getMonth() + 1
            var dt = dateon.getDate()
            if (dt < 10) {
              dt = '0' + dt
            }
            if (month < 10) {
              month = '0' + month
            }
            dateon = year + '-' + month + '-' + dt
            updatecontrolassessmentschedule(req, res, schedulardetails4, 'autofail', dateon, statement, function (count) {
              if (count) {
                done()
              }
            })
          } else {
            done()
          }
        })(schedulardetails)
      }, function (notAborted, arr) {
        // This is intentional
        
      })
    }
  })
  request.on('row', function (columns) {
    schedulardetails2.push(new Issuenow.issuenow_controlstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statement)
  dbConnector.callProcedure(request)
}
function updatecontrolassessmentschedule (req, res, schedulardetails, type, qnQateOpenFieldAdded, statement, cb) {
  var statement2
  var spname
  if (statement === 'issuenow_controlstatus') {
    statement2 = 'updatecontrolassessmentschedule'
    spname = 'dbo.Managerisk'
  }
  if (statement === 'issuenowtest_controlstatus') {
    statement2 = 'test_updatecontrolassessmentschedule'
    spname = 'dbo.Organisationclauses'
  }
  if (statement === 'cmissuenow_controlstatus') {
    statement2 = 'cmupdatecontrolassessmentschedule'
    spname = 'dbo.Cmclause'
  }
  if (statement === 'policiesissuenow_controlstatus') {
    statement2 = 'policies_updatecontrolassessmentschedule'
    spname = 'dbo.Policiesandprocedures'
  }

  if (statement === 'policiestestissuenow_controlstatus') {
    statement2 = 'policiestest_updatecontrolassessmentschedule'
    spname = 'dbo.Policiesandprocedures'
  }
  if (statement === 'clauseissuenow_controlstatus') {
    statement2 = 'clause_updatecontrolassessmentschedule'
    spname = 'dbo.Policiesandprocedures'
  }
  if (statement === 'clausetestissuenow_controlstatus') {
    statement2 = 'clausetest_updatecontrolassessmentschedule'
    spname = 'dbo.Policiesandprocedures'
  }
  if (statement === 'soc_issuenow_controlstatus') {
    statement2 = 'socupdatecontrolassessmentschedule'
    spname = 'dbo.Soc_assessment'
  }
  if (statement === 'soc_issuenowtest_controlstatus') {
    statement2 = 'socupdatecontrolassessmentschedule'
    spname = 'dbo.Soc_assessment'
  }

  var products = []
  var request = new Request(spname, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  var ip = req.session.ipaddress
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statement2)
  request.addParameter('id', TYPES.Int, schedulardetails.id)
  request.addParameter('question', TYPES.VarChar, schedulardetails.question)
  request.addParameter('stype', TYPES.VarChar, type)
  request.addParameter('orgid', TYPES.Int, schedulardetails.organisation_id)
  if (statement !== 'clauseissuenow_controlstatus') {
    request.addParameter('Controlid', TYPES.Int, schedulardetails.control_id)
  }
  if (statement === 'issuenowtest_controlstatus') {
    request.addParameter('type', TYPES.VarChar, schedulardetails.control_type)
  }
  if (statement === 'soc_issuenowtest_controlstatus') {
    request.addParameter('type', TYPES.VarChar, 'test')
  }
  request.addParameter('questioncreateddate', TYPES.VarChar, qnQateOpenFieldAdded)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
var controller = {
  issuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'issuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  issuenowtest_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'issuenowtest_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  cmissuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'cmissuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  policiesissuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'policiesissuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  policiestestissuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'policiestestissuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  clauseissuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'clauseissuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  clausetestissuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'clausetestissuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  soc_issuenow_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'soc_issuenow_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  soc_issuenowtest_controlstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      issuenow_controlstatus(req, res, 'soc_issuenowtest_controlstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  }

}
module.exports = controller
