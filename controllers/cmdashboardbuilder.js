var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var CMDashboardbuilder = require('../models/cmdashboardbuilder')
var Bdorisk = require('../models/bdorisk')
function cmdashboardbuilder (req, res) {
  var cmbuildertable = []
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(cmbuildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    cmbuildertable.push(new CMDashboardbuilder.cmbuilderdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}

function cmuserdashboarddetails (req, res) {
  var cmbuildertable = []
  var request = new Request('dbo.CMDashboardbuilders', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(cmbuildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    cmbuildertable.push(new CMDashboardbuilder.cmuserdashboarddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectuserdetails')
  request.addParameter('id', TYPES.VarChar, req.body.userid)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}

function cmsavebuilderdetails (req, res, statementName) {
  var cmbuildertable = []

  var request = new Request('dbo.CMDashboardbuilders', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.send(cmbuildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.userid)
  request.addParameter('dashboardbuilderid', TYPES.VarChar, req.body.dashboardbuilderid)
  dbConnector.callProcedure(request)
}
function overallcontrolhealthstatus (req, res) {
  var controlfailed = []
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      dashboardControlFailed(req, res, '', function (response) {
        controlresult(response, controlfailed, function (controls) {
          res.json(controls)
        })
        res.json(req.body.array_clause)
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new CMDashboardbuilder.dashboardcmassessmentcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessmentcontrolfailedstatus')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function dashboardControlFailed (req, res, manageriskId, cb) {
  var answerdetails = []
  var j
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      for (j in answerdetails) {
        if (!answerdetails[j].status && answerdetails[j].questioncreateddate) {
          answerdetails[j].status = 'fail'
        }
      }
      return cb(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'dashboard_control_failed')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function controlresult (getanswersstatus, control, cb) {
  var i
  for (i in control) {
    var flag = false
    for (var m in getanswersstatus) {
      if (getanswersstatus[m].control_id === control[i].id && getanswersstatus[m].type === control[i].type) {
        if (getanswersstatus[m].status === 'minor_fail' || getanswersstatus[m].status === 'major_fail' || getanswersstatus[m].status === 'fail') {
          control[i].fail = 'Failed'
          break
        } else {
          if (getanswersstatus[m].status === 'pass') {
            control[i].fail = 'Passed'
          } else {
            flag = true
          }
        }
      }
    }
    if (flag === true && control[i].fail !== 'Failed') {
      control[i].fail = 'Pending'
    }
    if (control[i].fail === 'Passed') {
      if (control[i].linkwith_control_status) {
        control[i].fail = control[i].linkwith_control_status
      }
    } else if (control[i].fail === 'Pending' && control[i].linkwith_control_status === 'Failed') {
      control[i].fail = 'Failed'
    } else if (!control[i].fail) {
      control[i].fail = control[i].linkwith_control_status
    }
  }

  return cb(control)
}

function overallactionstatus (req, res) {
  var products = []
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new CMDashboardbuilder.cmoverallactiochart(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'overallactiochart')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

var controller = {
  cmdashboardbuilder: function (req, res) {
    cmdashboardbuilder(req, res)
  },
  cmuserdashboarddetails: function (req, res) {
    cmuserdashboarddetails(req, res)
  },
  cmsavebuilderdetails: function (req, res) {
    cmsavebuilderdetails(req, res, 'Savebuilderdetails')
  },
  cmremovebuilderdetails: function (req, res) {
    cmsavebuilderdetails(req, res, 'Removebuilderdetails')
  },
  overallcontrolhealthstatus: function (req, res) {
    overallcontrolhealthstatus(req, res)
  },
  overallactionstatus: function (req, res) {
    overallactionstatus(req, res)
  }

}
module.exports = controller
