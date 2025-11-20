var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var complaintdetails = require('../models/complaint_details')
var InternalauditController = require('../controllers/internalaudit')
var IncidentmanagementController = require('../controllers/incidentmanagement')
function complaintmappingelem (req, res) {
  var departments = []
  var request = new Request('dbo.Complaint_details', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(departments)
    }
  })
  request.on('row', function (columns) {
    departments.push(new complaintdetails.complaintmappingelem(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'complaintmappingelem')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function modifycomplaintDetail (req, res) {
  var audit = []
  var request = new Request('dbo.Complaint_details', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.on('row', function (columns) {
    audit.push(new complaintdetails.modifycomplaint_detail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'modifycomplaint_detail')
  request.addParameter('org_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}

function savecomplaintmanagementdetails (req, res) {
  var departments = []
  var request = new Request('dbo.Complaint_details', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      departments[0].status = true
      res.json(departments)
      
      if (req.body.validatedby2 && !req.body.complaintmanagementid && req.session.user[0].id !== req.body.validatedby2.id) {
        InternalauditController.mailtovalidated_by_user(req, res, req.body.validatedby2.id, req.body.title, 'VALIDATE_OBSERVATION_COMPLAINT')
      }
      
      if (req.body.status === '100') {
        InternalauditController.mailtovalidated_by_useraftercompleted(req, res, req.body.validatedby.id, req.body.title)
      }
      if (req.body.validate2 === 'true' && !req.body.complaintmanagementid && req.body.actionowner) {
        IncidentmanagementController.mailto_actionowner(req, res, req.body.actionowner.id, req.body.referenceno, 'customer complaint', 'customer_complants')
      }
    }
  })
  request.on('row', function (columns) {
    departments.push(new complaintdetails.savecomplaintmanagementdetails(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'savecomplaintmanagementdetails')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('complaint_id', TYPES.Int, req.body.complaintid)
  request.addParameter('complaint_classified', TYPES.VarChar, req.body.complaint_classified)
  request.addParameter('date_closed', TYPES.VarChar, req.body.dateclosed)
  request.addParameter('action_tracking', TYPES.VarChar, req.body.actiontracking)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  if (req.body.closedby) {
    request.addParameter('closed_by', TYPES.Int, req.body.closedby.id)
  }
  request.addParameter('remedial_action_plan', TYPES.VarChar, req.body.remedialactionplan)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('follow_up', TYPES.VarChar, req.body.followup)
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.Int, req.body.languageid)
  request.addParameter('complaintmanagementid', TYPES.Int, req.body.complaintmanagementid)
  if (req.body.actionowner) {
    request.addParameter('actionowner', TYPES.Int, req.body.actionowner.id)
  }
  request.addParameter('timelineagreed', TYPES.VarChar, req.body.timelineagreed)
  if (req.body.validatedby2) {
    request.addParameter('validatedby', TYPES.Int, req.body.validatedby2.id)
  }
  request.addParameter('validate', TYPES.VarChar, req.body.validate2)
  request.addParameter('status_update', TYPES.VarChar, req.body.status_update)
  request.addParameter('update_date1', TYPES.VarChar, req.body.updatedate1)
  request.addParameter('update_date2', TYPES.VarChar, req.body.updatedate2)
  request.addParameter('update_date3', TYPES.VarChar, req.body.updatedate3)
  request.addParameter('action', TYPES.VarChar, req.body.action)
  request.addParameter('query', TYPES.VarChar, req.body.query)
  request.addParameter('query_comment', TYPES.VarChar, req.body.query_comment)
  if (req.body.queryuser) {
    request.addParameter('queryuser', TYPES.VarChar, req.body.queryuser.id)
  }

  dbConnector.callProcedure(request)
}

function saveattachmentinremarks (req, res) {
  var audit = []
  var request = new Request('dbo.Complaint_details', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'saveattachmentinremarks')
  request.addParameter('complaint_id', TYPES.Int, req.body.complaintid)
  request.addParameter('complaintmanagementid', TYPES.Int, req.body.complaintmanagementid)

  dbConnector.callProcedure(request)
}

function language (req, res) {
  var audit = []
  var request = new Request('dbo.Complaint_details', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.on('row', function (columns) {
    audit.push(new complaintdetails.language(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'language')
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function complaintAgeing (req, res) {
  var complaintAgeing2 = []
  var request = new Request('dbo.Complaint_details', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(complaintAgeing2)
    }
  })
  request.on('row', function (columns) {
    complaintAgeing2.push(new complaintdetails.complaint_ageing(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'complaint_ageing')
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
var controller = {
  complaintmappingelem: function (req, res) {
    complaintmappingelem(req, res)
  },
  /* savecomplaintdetails: function (req, res) {
    savecomplaintdetails(req, res)
  }, */
  modifycomplaint_detail: function (req, res) {
    modifycomplaintDetail(req, res)
  },
  savecomplaintmanagementdetails: function (req, res) {
    savecomplaintmanagementdetails(req, res)
  },
  language: function (req, res) {
    language(req, res)
  },
  complaint_ageing: function (req, res) {
    complaintAgeing(req, res)
  },
  saveattachmentinremarks: function (req, res) {
    saveattachmentinremarks(req, res)
  }
}
module.exports = controller
