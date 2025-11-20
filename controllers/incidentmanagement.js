var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Incidentmanagement = require('../models/incidentmanagement')
var Organisationcontrol = require('../models/organisationcontrol')
var config = require('../config')

var btoa = require('btoa')
var InternalauditController = require('../controllers/internalaudit')
var Commonfile = require('../controllers/commontbfields')
function incidentmanagementmappingelm (req, res) {
  var departments = []
  var request = new Request('dbo.Incidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(departments)
    }
  })
  request.on('row', function (columns) {
    departments.push(new Incidentmanagement.incidentmanagementmappingelm(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'incidentmanagementmappingelm')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function saveincidentdetails (req, res, spName, statementName) {
  var departments = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(departments)
      if (req.body.notifymoderator === true && req.body.riskmoderator) {
        if (spName === 'dbo.Gdprincidentmanagements') {
          linkwithermemail(req, res, departments[0].id, 'dbo.Incidentmanagements', 'gdprSelectemaildetails')
        } else if (spName === 'dbo.Complaint_details') {
          linkwithermemail(req, res, departments[0].id, 'dbo.Complaint_details', 'Selectemaildetails')
        } else {
          linkwithermemail(req, res, departments[0].id, 'dbo.Incidentmanagements', 'Selectemaildetails')
        }
      }
      for(var i in req.body.categoryReviewers){
        if (req.body.categoryReviewers[i].reviewer && req.body.categoryReviewers[i].reviewer.id) {
            console.log("req.body.categoryReviewers[i].reviewer.id",req.body.categoryReviewers[i].reviewer.id)
            InternalauditController.mailtovalidated_by_user(req, res, req.body.categoryReviewers[i].reviewer.id, req.body.title, 'RISK_TRACKER_REVIEWER')
          
        }
      }
      


    }
  })
  request.on('row', function (columns) {
    departments.push(new Incidentmanagement.saveincidentdetails(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)

  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  if (spName === 'dbo.Complaint_details') {
    request.addParameter('complianttitle', TYPES.VarChar, req.body.title)
    request.addParameter('detail', TYPES.VarChar, req.body.details)
    request.addParameter('datereceived', TYPES.VarChar, req.body.datereceived)
    request.addParameter('recordedby', TYPES.Int, req.body.recordedby.id)
  } else {
    request.addParameter('title', TYPES.VarChar, req.body.title)
    request.addParameter('summary', TYPES.VarChar, req.body.summary)
    request.addParameter('dateoccured', TYPES.VarChar, req.body.dateoccured)
    request.addParameter('location', TYPES.Int, req.body.Location)
  }
  request.addParameter('dateresolved', TYPES.VarChar, req.body.dateresolved)
  request.addParameter('daterecorded', TYPES.VarChar, req.body.daterecorded)
  request.addParameter('consequences', TYPES.VarChar, req.body.consequences)
  request.addParameter('rootcause', TYPES.VarChar, req.body.rootcause)

  request.addParameter('department', TYPES.Int, req.body.Departments)
  if (spName === 'dbo.Gdprincidentmanagements') {
    request.addParameter('Incidenttype', TYPES.Int, req.body.Incidenttype)
    request.addParameter('assertions', TYPES.Int, req.body.Assertions)
    request.addParameter('trackerriskrating', TYPES.Int, req.body.Trackerriskrating)
    request.addParameter('framework', TYPES.Int, req.body.Framework)
    request.addParameter('linkedto', TYPES.Int, req.body.Linkedto)
    request.addParameter('frameworkreferences', TYPES.Int, req.body.Frameworkreferences)
    request.addParameter('lodgedby', TYPES.Int, req.body.Lodgedby)
    request.addParameter('category', TYPES.Int, req.body.Category)
    request.addParameter('sourceofcompliant', TYPES.Int, req.body.Sourceofcompliant)
    request.addParameter('Name', TYPES.VarChar, 'gdprincidentmanagement')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '- ')
    request.addParameter('action', TYPES.VarChar, req.body.action)
  } else if (spName === 'dbo.Complaint_details') {
    request.addParameter('Name', TYPES.VarChar, 'customercomplaint')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '-' + config.bdo_cc_prefix + '-')
    request.addParameter('type', TYPES.VarChar, req.body.type.reference_id)
    request.addParameter('sourceofcompliant', TYPES.Int, req.body.Sourceofcompliant)
    request.addParameter('lodgeby', TYPES.Int, req.body.Lodgedby)
    request.addParameter('linkedto', TYPES.Int, req.body.Linkedto)
    request.addParameter('locations', TYPES.Int, req.body.Location)
  } else {
    request.addParameter('incidenttype', TYPES.Int, req.body.Incidenttype)
    request.addParameter('type', TYPES.VarChar, req.body.type.reference_id)
    request.addParameter('Name', TYPES.VarChar, 'incidentmanagement')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '-' + config.bdo_im_prefix + '-')
  }
  if (req.body.risk) {
    request.addParameter('risk', TYPES.Int, req.body.risk.id)
  }
  if (req.body.control) {
    request.addParameter('control', TYPES.Int, req.body.control.control_id)
  }

  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.Int, req.body.languageid)

  request.addParameter('financial', TYPES.VarChar, req.body.financial)
  if (req.body.financial) {
    request.addParameter('financialinput', TYPES.VarChar, req.body.financialinput)
  }
  request.addParameter('regulatory', TYPES.VarChar, req.body.regulatory)
  if (req.body.regulatory) {
    request.addParameter('regulatoryinput', TYPES.VarChar, req.body.regulatoryinput)
  }
  if (req.body.reports_filed) {
    request.addParameter('reports_filed', TYPES.VarChar, req.body.reports_filed.id)
  }
  request.addParameter('otherimpacts', TYPES.VarChar, req.body.other)
  if (req.body.other) {
    request.addParameter('otherimpactsinput', TYPES.VarChar, req.body.otherimpactsinput)
  }
  request.addParameter('link_to_erm', TYPES.VarChar, req.body.linktoerm)
  if (req.body.riskmoderator) {
    request.addParameter('risk_moderator', TYPES.Int, req.body.riskmoderator.id)
  }
  request.addParameter('notify_moderator', TYPES.VarChar, req.body.notifymoderator)

  if (spName === 'dbo.Complaint_details' || spName === 'dbo.Incidentmanagements') {
    if (req.body.complaint_category) {
      request.addParameter('complaint_category', TYPES.Int, req.body.complaint_category.id)
    }
    request.addParameter('linktotracker', TYPES.VarChar, req.body.linktotracker)
    if (req.body.tracker_option) {
      request.addParameter('tracker_option', TYPES.Int, req.body.tracker_option.reference_id)
    }
    if (req.body.tracker_element) {
      request.addParameter('tracker_element', TYPES.Int, req.body.tracker_element.id)
    }
  }

  dbConnector.callProcedure(request)
}

function linkwithermemail (req, res, incidentdetailsId, spName, statementName) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'LINK_WITH_ERM'
    var products = []
    var request = new Request(spName, function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (products != '') {
          var content = products[0].description
          content = content.replace('[name]', products[1].firstname)
          Commonfile.nodeMailerFun(products, content)
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, statementName)
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.riskmoderator.id)
    if (spName === 'dbo.Incidentmanagements') {
      request.addParameter('incidentdetails_id', TYPES.VarChar, incidentdetailsId)
    } else {
      request.addParameter('complaintdetails_id', TYPES.VarChar, incidentdetailsId)
    }
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function modifyincidentDetail (req, res, spName) {
  var audit = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.on('row', function (columns) {
    audit.push(new Incidentmanagement.modifyincident_detail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'modifyincident_detail')
  request.addParameter('org_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function saveattachmentinremarksim (req, res) {
  var audit = []
  var request = new Request('dbo.Incidentmanagements', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'saveattachmentinremarksim')
  request.addParameter('incident_id', TYPES.Int, req.body.incidentid)
  request.addParameter('incidentmanagementid', TYPES.Int, req.body.incidentmanagementid)
  dbConnector.callProcedure(request)
}
function saveincidentmanagementdetails (req, res) {
  var request = new Request('dbo.Incidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ status: true }])
      if (req.body.validatedby2) {
        if (!req.body.incidentmanagementid && req.session.user[0].id !== req.body.validatedby2.id) {
          InternalauditController.mailtovalidated_by_user(req, res, req.body.validatedby2.id, req.body.title, 'VALIDATE_OBSERVATION_INCIDENT')
        }
      }
      if (req.body.status === '100') {
        InternalauditController.mailtovalidated_by_useraftercompleted(req, res, req.body.validatedby.id, req.body.title)
      }
      if (req.body.validate2 === 'true' && !req.body.incidentmanagementid && req.body.actionowner) {
        mailtoActionowner(req, res, req.body.actionowner.id, req.body.referenceno, 'incident', 'incident')
      }
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'saveincidentmanagementdetails')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('incident_id', TYPES.Int, req.body.incidentid)
  request.addParameter('incident_classified', TYPES.VarChar, req.body.incident_classified)
  request.addParameter('date_closed', TYPES.VarChar, req.body.dateclosed)
  request.addParameter('action_tracking', TYPES.VarChar, req.body.actiontracking)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  if (req.body.closedby) {
    request.addParameter('closed_by', TYPES.Int, req.body.closedby.id)
  }
  request.addParameter('remedial_action_plan', TYPES.VarChar, req.body.remedialactionplan)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('follow_up', TYPES.VarChar, req.body.followup)
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.Int, req.body.languageid)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  if (req.body.incidentmanagementid) {
    request.addParameter('incidentmanagementid', TYPES.Int, req.body.incidentmanagementid)
  }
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
  dbConnector.callProcedure(request)
}
function decode (str, salt1, salt2) {
  var res1 = salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}

function mailtoActionowner (req, res, actionowner, referenceno, title, identifierlink) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'ACTION_OWNER_VALIDATE_OBSERVATION'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[name]', products[1].firstname)
        content = content.replace('[title]', title)
        content = content.replace('[ref_no]', referenceno)
        content = content.replace('[id]', decode(req.body.id, 'GTYR997FFDG', 'MNH887JGT'))
        content = content.replace('[identifier]', identifierlink)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })

    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, actionowner)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

var controller = {
  incidentmanagementmappingelm: function (req, res) {
    incidentmanagementmappingelm(req, res)
  },
  saveincidentdetails: function (req, res) {
    saveincidentdetails(req, res, 'dbo.Incidentmanagements', 'saveincidentdetails')
  },
  gdprsaveincidentdetails: function (req, res) {
    saveincidentdetails(req, res, 'dbo.Gdprincidentmanagements', 'saveincidentdetails')
  },
  savecomplaintdetails: function (req, res) {
    saveincidentdetails(req, res, 'dbo.Complaint_details', 'savecomplaintdetails')
  },
  saveincidentmanagementdetails: function (req, res) {
    saveincidentmanagementdetails(req, res)
  },
  modifyincident_detail: function (req, res) {
    modifyincidentDetail(req, res, 'dbo.Incidentmanagements')
  },
  gdprmodifyincident_detail: function (req, res) {
    modifyincidentDetail(req, res, 'dbo.Gdprincidentmanagements')
  },
  /* s3upload: function (req, res) {
    s3upload(req, res)
  }, */
  saveattachmentinremarksim: function (req, res) {
    saveattachmentinremarksim(req, res)
  },
  linkwithermemail: function (req, res, incidentdetailsId, spName) {
    linkwithermemail(req, res, incidentdetailsId, spName, 'Selectemaildetails')
  },
  mailto_actionowner: function (req, res, actionowner, referenceno, title, identifierlink) {
    mailtoActionowner(req, res, actionowner, referenceno, title, identifierlink)
  }
}
module.exports = controller
