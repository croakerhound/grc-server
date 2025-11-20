var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var async = require('async')
var Risktrackerdashboard = require('../models/risktrackerdashboard')
var Commonfile = require('../controllers/commontbfields')
var complaintdetails = require('../models/complaint_details')
function risktrackerdashboarddetails (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.risktrackerdashboarddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function saverisktrackerdashboard (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.userid)
  request.addParameter('risk_tracker_dashboard_id', TYPES.VarChar, req.body.risk_tracker_dashboard_id)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function userriskTrackerdashboarddetails (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.userrisk_trackerdashboarddetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Selectuserdetails')
  request.addParameter('id', TYPES.VarChar, req.body.userid)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function numberofIaObservation (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.numberof_ia_observation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function popupNumberofIaObservation (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.popup_numberof_ia_observation(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('id_array', TYPES.VarChar, (req.body.id_array).toString())
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function numberofCncObservation (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.numberof_cnc_observation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'numberof_cnc_observation')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function iaImplementationReport (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.BoardreportRt', 'savefilterdetails_rt', function (count) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            console.log('Success')
          }
        })
      }
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.ia_implementation_report(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('role', TYPES.VarChar, req.body.role)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}

function reportTitles (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.report_titles(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'report_titles')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function complaintStatus (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.complaint_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'complaint_status')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function incidentStatus (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.incident_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'incident_status')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function incidentAgeing (req, res) {
  console.log('call have come to function')
  var buildertable = []
  var request = new Request('dbo.Incidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new complaintdetails.complaint_ageing(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'incident_ageing')
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  console.log('checking values coming', req.body.orgid)
  dbConnector.callProcedure(request)
}

function numberofComplaintsPerDepartment (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err10, rowCount) {
    if (err10) {
      console.log(err10)
      res.status(500).json({ error: err10 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.numberof_complaints_per_department(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'numberof_complaints_per_department')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function remedialActionStatus (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err11, rowCount) {
    if (err11) {
      console.log(err11)
      res.status(500).json({ error: err11 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.remedial_action_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function popupremedialActionStatus (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err12, rowCount) {
    if (err12) {
      console.log(err12)
      res.status(500).json({ error: err12 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.popup_numberof_ia_observation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'popupremedial_action_status')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function overdueRemedialActions (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err13, rowCount) {
    if (err13) {
      console.log(err13)
      res.status(500).json({ error: err13 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.overdue_remedial_actions(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)

  dbConnector.callProcedure(request)
}
function popupoverdueRemedialActions (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err14, rowCount) {
    if (err14) {
      console.log(err14)
      res.status(500).json({ error: err14 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.popup_numberof_ia_observation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'popupoverdue_remedial_actions')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('actionowner_id', TYPES.Int, req.body.actionowner_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function complaintRemedialActionPerUser (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err15, rowCount) {
    if (err15) {
      console.log(err15)
      res.status(500).json({ error: err15 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.complaint_remedial_action_per_user(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'complaint_remedial_action_per_user')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function complaintRemedialActionPerUserMobile (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      complaintRemedialActionPerUserMobileCal(req, res, buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.complaint_remedial_action_per_user(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'complaint_remedial_action_per_user')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function complaintRemedialActionPerUserMobileCal (req, res, buildertable) {
  var arraycustomer = [['', 'Yes', 'No', 'Null']]
  if (buildertable.length > 0) {
    for (var i in buildertable) {
      if (buildertable[i].action_owner) {
        var flag = false
        for (var j in arraycustomer) {
          if (arraycustomer[j][0] === buildertable[i].action_ownername) {
            if (buildertable[i].track === 'yes') {
              arraycustomer[j][1] = (arraycustomer[j][1]) + 1
            } else if (buildertable[i].track === 'no') {
              arraycustomer[j][2] = (arraycustomer[j][2]) + 1
            } else if (buildertable[i].track == null || buildertable[i].track == '') {
              arraycustomer[j][3] = (arraycustomer[j][3]) + 1
            }
            flag = true
            break
          }
        }
        if (flag === false) {
          var ontrack = 0
          var offtrack = 0
          var pending = 0
          if (buildertable[i].track === 'yes') {
            ontrack = 1
          }
          if (buildertable[i].track === 'no') {
            offtrack = 1
          }
          if (buildertable[i].track == null || buildertable[i].track == '') {
            pending = 1
          }
          arraycustomer.push([buildertable[i].action_ownername, ontrack, offtrack, pending])
        }
      }
    }
    var arraycustomer2 = []
    for (i in arraycustomer) {
      arraycustomer2.push({ Name: arraycustomer[i][0], Yes: arraycustomer[i][1], No: arraycustomer[i][2], Null: arraycustomer[i][3] })
    }
    arraycustomer2 = arraycustomer2.slice(1)
    res.send(arraycustomer2)
  } else {
    res.send(buildertable)
  }
}

function numberPerDepartment (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err16, rowCount) {
    if (err16) {
      console.log(err16)
      res.status(500).json({ error: err16 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.number_per_department(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function issueStatusPerReview (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err17, rowCount) {
    if (err17) {
      console.log(err17)
      res.status(500).json({ error: err17 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.issue_status_per_review(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'issue_status_per_review')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function numberofIncidentPerDepartment (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err18, rowCount) {
    if (err18) {
      console.log(err18)
      res.status(500).json({ error: err18 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.numberof_complaints_per_department(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'numberof_incident_per_department')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function incidentRemedialActionPerUser (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err19, rowCount) {
    if (err19) {
      console.log(err19)
      res.status(500).json({ error: err19 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.incident_remedial_action_per_user(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'incident_remedial_action_per_user')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function incidentRemedialActionPerUserMobile (req, res) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      incidentRemedialActionMobile(req, res, buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.incident_remedial_action_per_user(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'incident_remedial_action_per_user')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function incidentRemedialActionMobile (req, res, buildertable) {
  if (buildertable.length > 0) {
    var arrayincident = []
    for (var i in buildertable) {
      if (buildertable[i].action_owner) {
        var flagincident = false
        for (var j in arrayincident) {
          if (arrayincident[j][0] === buildertable[i].action_ownername) {
            if (buildertable[i].track === 'yes') {
              arrayincident[j][1] = (arrayincident[j][1]) + 1
            } else if (buildertable[i].track === 'no') {
              arrayincident[j][2] = (arrayincident[j][2]) + 1
            } else if (buildertable[i].track == null || buildertable[i].track == '') {
              arrayincident[j][3] = (arrayincident[j][3]) + 1
            }
            flagincident = true
            break
          }
        }
        if (flagincident === false) {
          var ontrackincident = 0
          var offtrackincident = 0
          var pendingincident = 0
          if (buildertable[i].track === 'yes') {
            ontrackincident = 1
          }
          if (buildertable[i].track === 'no') {
            offtrackincident = 1
          }
          if (buildertable[i].track == null || buildertable[i].track == '') {
            pendingincident = 1
          }
          arrayincident.push([buildertable[i].action_ownername,
            ontrackincident, offtrackincident, pendingincident])
        }
      }
    }
    var arrayincident2 = []
    for (i in arrayincident) {
      arrayincident2.push({ Name: arrayincident[i][0], Yes: arrayincident[i][1], No: arrayincident[i][2], Null: arrayincident[i][3] })
    }
    res.send(arrayincident2)
  } else {
    res.send(buildertable)
  }
}

function followUpStatusIa (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Risktrackerdashboards', function (erro19, rowCount) {
    if (erro19) {
      console.log(erro19)
      res.status(500).json({ error: erro19 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Risktrackerdashboard.follow_up_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)

  dbConnector.callProcedure(request)
}
var controller = {
  risktrackerdashboarddetails: function (req, res) {
    risktrackerdashboarddetails(req, res)
  },
  saverisktrackerdashboard: function (req, res) {
    saverisktrackerdashboard(req, res, 'saverisktrackerdashboard')
  },
  removerisktrackerdetails: function (req, res) {
    saverisktrackerdashboard(req, res, 'removerisktrackerdetails')
  },
  numberof_ia_observation: function (req, res) {
    numberofIaObservation(req, res, 'numberof_ia_observation')
  },
  popup_numberof_ia_observation: function (req, res) {
    popupNumberofIaObservation(req, res, 'popup_numberof_ia_observation')
  },
  numberof_cnc_observation: function (req, res) {
    numberofCncObservation(req, res)
  },
  ia_implementation_report: function (req, res) {
    iaImplementationReport(req, res, 'ia_implementation_report')
  },
  cnc_implementation_report: function (req, res) {
    iaImplementationReport(req, res, 'cnc_implementation_report')
  },
  numberof_ea_observation: function (req, res) {
    numberofIaObservation(req, res, 'numberof_ea_observation')
  },
  numberof_complaints_per_department: function (req, res) {
    numberofComplaintsPerDepartment(req, res)
  },
  userrisk_trackerdashboarddetails: function (req, res) {
    userriskTrackerdashboarddetails(req, res)
  },
  remedial_action_status: function (req, res) {
    remedialActionStatus(req, res, 'remedial_action_status')
  },
  popupremedial_action_status: function (req, res) {
    popupremedialActionStatus(req, res)
  },

  remedial_action_status_cnc: function (req, res) {
    remedialActionStatus(req, res, 'remedial_action_status_cnc')
  },
  remedial_action_status_ea: function (req, res) {
    remedialActionStatus(req, res, 'remedial_action_status_ea')
  },
  overdue_remedial_actions: function (req, res) {
    overdueRemedialActions(req, res, 'overdue_remedial_actions')
  },
  overdue_remedial_actions_ea: function (req, res) {
    overdueRemedialActions(req, res, 'overdue_remedial_actions_ea')
  },
  number_per_department: function (req, res) {
    numberPerDepartment(req, res, 'number_per_department')
  },
  issue_status_per_review: function (req, res) {
    issueStatusPerReview(req, res)
  },
  number_per_department_ea: function (req, res) {
    numberPerDepartment(req, res, 'number_per_department_ea')
  },
  complaint_status: function (req, res) {
    complaintStatus(req, res)
  },
  complaint_remedial_action_per_user: function (req, res) {
    complaintRemedialActionPerUser(req, res)
  },
  complaint_remedial_action_per_user_mobile: function (req, res) {
    complaintRemedialActionPerUserMobile(req, res)
  },
  incident_status: function (req, res) {
    incidentStatus(req, res)
  },
  numberof_incident_per_department: function (req, res) {
    numberofIncidentPerDepartment(req, res)
  },
  incident_remedial_action_per_user: function (req, res) {
    incidentRemedialActionPerUser(req, res)
  },
  incident_remedial_action_per_user_mobile: function (req, res) {
    incidentRemedialActionPerUserMobile(req, res)
  },
  incident_ageing: function (req, res) {
    incidentAgeing(req, res)
  },
  report_titles: function (req, res) {
    reportTitles(req, res)
  },
  popupoverdue_remedial_actions: function (req, res) {
    popupoverdueRemedialActions(req, res)
  },
  follow_up_status_ia: function (req, res) {
    followUpStatusIa(req, res, 'follow_up_status_ia')
  },
  follow_up_status_popup: function (req, res) {
    popupNumberofIaObservation(req, res, 'follow_up_status_popup')
  },
  follow_up_status_ea: function (req, res) {
    followUpStatusIa(req, res, 'follow_up_status_ea')
  },
  follow_up_status_cnc: function (req, res) {
    followUpStatusIa(req, res, 'follow_up_status_cnc')
  }
}
module.exports = controller
