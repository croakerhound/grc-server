var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Internalaudit = require('../models/internalaudit')

var async = require('async')
var recordcount = require('../models/recordcount')
var fs = require('fs')
var config = require('../config')
var Organisationcontrol = require('../models/organisationcontrol')

var btoa = require('btoa')

var Commonfile = require('../controllers/commontbfields')
function readpdf (req, res) {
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
  date = dt + '/' + month + '/' + year
  var pdfpath = config.fileuploadpath + 'boardreport/' + req.params.org_id + '/' + req.params.userid + '/generatedpdf.pdf'
  var file = fs.createReadStream(pdfpath)
  var stat = fs.statSync(pdfpath)
  res.setHeader('Content-Length', stat.size)
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename=' + date + '-' + 'report.pdf')
  file.pipe(res)
}

function readpdf2 (req, res) {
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
  date = dt + '/' + month + '/' + year
  var file = fs.createReadStream('fonts/absolute.pdf')
  var stat = fs.statSync('fonts/absolute.pdf')
  res.setHeader('Content-Length', stat.size)
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename=' + date + '-' + 'policy.pdf')
  file.pipe(res)
}
function departmentriskandcontrols (req, res) {
  var risk = []
  var request = new Request('dbo.Internalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      departmentcontrols(req, res, function (controls) {
        res.json([{ risk: risk, controls: controls }])
      })
    }
  })
  request.on('row', function (columns) {
    risk.push(new Internalaudit.organisationusers(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'organisationusers')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function departmentcontrols (req, res, cb) {
  var controls = []
  var request = new Request('dbo.Internalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(controls)
    }
  })
  request.on('row', function (columns) {
    controls.push(new Internalaudit.organisationcontrolowners(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'organisationcontrolowners')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)

  dbConnector.callProcedure(request)
}
function mailtovalidatedByUser (req, res, riskmoderator, title, identifier) {
  console.log('reached')
  if (req.session.user[0].email_setting != 'no_email') {
    
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        if (identifier === 'VALIDATE_OBSERVATION' || identifier === 'VALIDATE_OBSERVATION_EXTERNAL' || identifier === 'VALIDATE_OBSERVATION_COMPLIANCE' || identifier === 'RISK_TRACKER_REVIEWER' || identifier === 'RISK_TRACKER_QUERY_USER' || identifier === 'RISK_TRACKER_QUERY_NOTIFY') {
          content = content.replace('[title]', title)
        }
        if(identifier === 'RISK_TRACKER_QUERY_NOTIFY'){
          content = content.replace('[reference_no]', req.body.reference_no)
        }
        content = content.replace('[name]', products[1].firstname)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskmoderator)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function saveinternalaudit (req, res, spName, statementName, identifier) {
  var risk = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risk)
      if (!req.body.id) {
        mailtovalidatedByUser(req, res, req.body.validatedby.id, req.body.title, identifier)
      }
      if (req.body.notifymoderator === true && req.body.riskmoderator) {
        linkwithermemail(req, res, risk[0].id, spName, statementName)
      }
    }
  })
  request.on('row', function (columns) {
    risk.push(new Internalaudit.saveinternalaudit(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  if (statementName === 'savecompliance') {
    request.addParameter('linkwith', TYPES.VarChar, req.body.linkwith)
    request.addParameter('non_conformity', TYPES.VarChar, req.body.non_conformity)
    request.addParameter('Name', TYPES.VarChar, 'compliance_non_conformities')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '-' + config.bdo_cnc_prefix + '-')
  } else {
    request.addParameter('reporttitle', TYPES.VarChar, req.body.reporttitle)
    request.addParameter('detailedobservation', TYPES.VarChar, req.body.detailedobservation)
    request.addParameter('Name', TYPES.VarChar, 'internalaudit')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '-' + config.bdo_ia_prefix + '-')
  }
  if (req.body.riskrating) {
    request.addParameter('riskrating', TYPES.Int, req.body.riskrating.id)
  }
  request.addParameter('departmenthead', TYPES.Int, req.body.departmenthead.id)

  request.addParameter('rootcause', TYPES.VarChar, req.body.rootcause)
  request.addParameter('designdeficiency', TYPES.VarChar, req.body.designdeficiency)
  request.addParameter('operationdeficiency', TYPES.VarChar, req.body.operationdeficiency)
  request.addParameter('externals', TYPES.VarChar, req.body.externals)
  request.addParameter('implications', TYPES.VarChar, req.body.implications)
  request.addParameter('operational', TYPES.VarChar, req.body.operational)
  request.addParameter('financial', TYPES.VarChar, req.body.financial)
  request.addParameter('strategic', TYPES.VarChar, req.body.strategic)
  request.addParameter('compliance', TYPES.VarChar, req.body.compliance)
  request.addParameter('recommendations', TYPES.VarChar, req.body.recommendations)
  request.addParameter('remedialactionplan', TYPES.VarChar, req.body.remedialactionplan)
  request.addParameter('actionowner', TYPES.Int, req.body.actionowner.id)
  request.addParameter('timelineagreed', TYPES.VarChar, req.body.timelineagreed)
  request.addParameter('cost', TYPES.VarChar, req.body.cost)
  request.addParameter('validatedby', TYPES.Int, req.body.validatedby.id)
  if (req.body.risk) {
    request.addParameter('risk', TYPES.Int, req.body.risk.id)
  }
  if (req.body.control) {
    request.addParameter('control', TYPES.Int, req.body.control.control_id)
  }
  request.addParameter('type', TYPES.Int, req.body.trackeroption.reference_id)
  request.addParameter('assertion', TYPES.Int, req.body.Assertions)
  request.addParameter('frameworkreference', TYPES.Int, req.body.Frameworkreferences)
  request.addParameter('framework', TYPES.Int, req.body.Framework)
  request.addParameter('riskcategory', TYPES.Int, req.body.Category)
  request.addParameter('department', TYPES.Int, req.body.Departments)
  request.addParameter('location', TYPES.Int, req.body.Location)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)

  request.addParameter('link_to_erm', TYPES.VarChar, req.body.linktoerm)
  if (req.body.riskmoderator) {
    request.addParameter('risk_moderator', TYPES.Int, req.body.riskmoderator.id)
  }
  request.addParameter('notify_moderator', TYPES.VarChar, req.body.notifymoderator)
  dbConnector.callProcedure(request)
}

function trackerlisting (req, res, spName, statementName) {
  var trackerlist = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.searchkey !== '') {
        getRecordCount(req, res, 'dbo.Internalaudit', 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: trackerlist, count: count, perpage: req.session.perpage }])
        })
      } else {
        if (spName === 'dbo.Internalaudit') {
          getRecordCount(req, res, 'dbo.Internalaudit', 'Count', function (count) { // calls for getting the row count
            res.json([{ standards: trackerlist, count: count, perpage: req.session.perpage }]) // sending the response
          })
        } else {
          getRecordCount(req, res, 'dbo.Remedialaction', 'Count', function (count) { // calls for getting the row count
            res.json([{ standards: trackerlist, count: count, perpage: req.session.perpage }]) // sending the response
          })
        }
      }
    }
  })
  request.on('row', function (columns) {
    trackerlist.push(new Internalaudit.trackerlisting(columns))
  })

  var where = ''
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined) {
      if (req.body.details[p].tabledetails.managerisk_field === 'identifier') {
        where += ' AND ' + req.body.details[p].tabledetails.managerisk_field + "='" + req.body.details[p].selectedfilter.identifier + "'"
      } else {
        where += ' AND ' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
      }
    }
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.org_id)
  request.addParameter('pagenumber', TYPES.VarChar, req.body.pageno)
  request.addParameter('pagesize', TYPES.VarChar, req.session.perpage)
  if (req.body.sort) {
    request.addParameter('sort', TYPES.VarChar, req.body.sort)
  }
  request.addParameter('sorder', TYPES.VarChar, req.body.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  request.addParameter('filtertype', TYPES.VarChar, req.body.filtertype)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, spName, statementName, cb) {
  var record = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  var where = ''
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined) {
      if (req.body.details[p].tabledetails.managerisk_field === 'identifier') {
        where += ' AND ' + req.body.details[p].tabledetails.managerisk_field + "='" + req.body.details[p].selectedfilter.identifier + "'"
      } else {
        where += ' AND ' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
      }
    }
  }
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (req.body.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('id', TYPES.VarChar, req.body.org_id)
  request.addParameter('filtertype', TYPES.VarChar, req.body.filtertype)
  dbConnector.callProcedure(request)
}

function modifyaudit (req, res, spName, statementName) {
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
    if (statementName === 'modifycompliance') {
      audit.push(new Internalaudit.modifyaudit(columns, 'compliancenonconformities'))
    } else {
      audit.push(new Internalaudit.modifyaudit(columns, 'internalaudit'))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function deleteaudit (req, res, details) {
  var deleteaudit2 = []
  var request = new Request('dbo.Internalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(deleteaudit2)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deleteaudit')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('archive', TYPES.VarChar, req.body.archive)
  request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  dbConnector.callProcedure(request)
}

function uploadinternalaudit (req, res, result, cb) {
  if (result.observation_title && result.department_head && result.detailed_observation && result.recommendations && result.action_owner && result.timeline_agreed && result.validated_by) {
    uploadinternalauditcommon(req, res, result, 'dbo.Internalaudit', 'uploadinternalaudit', function (count2) {
      return cb(count2)
    })
  } else {
    var count = 0
    return cb(count)
  }
}
function uploadinternalauditcommon (req, res, result, spName, statementName, cb) {
  var count
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      count = 0
      return cb(count)
    } else {
      count = 1
      dbConnector.closeConnection(request.__connection)
      return cb(count)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  if (spName === 'dbo.Internalaudit') {
    request.addParameter('title', TYPES.VarChar, result.observation_title)
    request.addParameter('Name', TYPES.VarChar, 'internalaudit')
  } else {
    request.addParameter('title', TYPES.VarChar, result.title)
    request.addParameter('linkwith', TYPES.VarChar, result.link_with)
    request.addParameter('non_conformity', TYPES.VarChar, result.description)
    request.addParameter('Name', TYPES.VarChar, 'compliance_non_conformities')
  }
  request.addParameter('reporttitle', TYPES.VarChar, result.reporttitle)
  request.addParameter('riskratingname', TYPES.VarChar, result.risk_rating)
  request.addParameter('riskcategoryname', TYPES.VarChar, result.risk_category)
  request.addParameter('departmentname', TYPES.VarChar, result.department_function)
  request.addParameter('departmentheadname', TYPES.VarChar, result.department_head)
  request.addParameter('detailedobservation', TYPES.VarChar, result.detailed_observation)
  request.addParameter('rootcause', TYPES.VarChar, result.root_cause)
  request.addParameter('implications', TYPES.VarChar, result.implications)
  request.addParameter('recommendations', TYPES.VarChar, result.recommendations)
  request.addParameter('remedialactionplan', TYPES.VarChar, result.remedial_action_plan)
  request.addParameter('actionownername', TYPES.VarChar, result.action_owner)
  var d = new Date((result.timeline_agreed).split('/').reverse().join('-'))
  var dd = d.getDate()
  var mm = d.getMonth() + 1
  var yy = d.getFullYear()
  result.timeline_agreed = yy + '-' + mm + '-' + dd
  request.addParameter('timelineagreed', TYPES.VarChar, result.timeline_agreed)
  request.addParameter('cost', TYPES.VarChar, result.cost)
  request.addParameter('validatedbyname', TYPES.VarChar, result.validated_by)
  request.addParameter('assertionname', TYPES.VarChar, result.assertion)
  request.addParameter('frameworkreferencename', TYPES.VarChar, result.framework_reference)
  request.addParameter('frameworkname', TYPES.VarChar, result.financial_statement_element)

  if (result.risk) {
    request.addParameter('riskname', TYPES.VarChar, result.risk)
  }
  if (result.control) {
    request.addParameter('controlname', TYPES.VarChar, result.control)
  }
  request.addParameter('type', TYPES.Int, req.body.type)
  request.addParameter('designdeficiency', TYPES.VarChar, result.design_deficiency)
  request.addParameter('operationdeficiency', TYPES.VarChar, result.operational_deficiency)
  request.addParameter('externals', TYPES.VarChar, result.external)
  request.addParameter('operational', TYPES.VarChar, result.operational)
  request.addParameter('financial', TYPES.VarChar, result.financial)
  request.addParameter('strategic', TYPES.VarChar, result.strategic)
  request.addParameter('compliance', TYPES.VarChar, result.compliance)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)

  request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '- ')
  request.addParameter('locationname', TYPES.VarChar, result.location)
  if (req.session.user[0].role === 'risk_tracker_moderator') {
    var followupstatus = result.followupstatus.toLowerCase()
    if (followupstatus === 'open' || followupstatus === 'close') {
      // This is intentional
    } else {
      followupstatus = 'partially_close'
    }
    request.addParameter('followupstatus', TYPES.VarChar, followupstatus)
    request.addParameter('followupcomments', TYPES.VarChar, result.followupcomments)
    var d2 = new Date((result.followupdate).split('/').reverse().join('-'))
    var dd2 = d2.getDate()
    var mm2 = d2.getMonth() + 1
    var yy2 = d2.getFullYear()
    result.followupdate = yy2 + '-' + mm2 + '-' + dd2
    request.addParameter('followupdate', TYPES.VarChar, result.followupdate)
    request.addParameter('followupbyname', TYPES.VarChar, result.followupby)
  }
  dbConnector.callProcedure(request)
}
function uploadcomplianceNonConformities (req, res, result, cb) {
  if (result.title && result.risk_rating && result.link_with && result.description && result.action_owner && result.timeline_agreed && result.validated_by) {
    uploadinternalauditcommon(req, res, result, 'dbo.Compliance_non_conformities', 'uploadcompliance_non_conformities', function (count2) {
      return cb(count2)
    })
  }	else {
    var count = 0
    return cb(count)
  }
}

function uploadexternalaudit (req, res, result, cb) {
  var count
  if (result.observation_title && result.department_head && result.detailed_observation && result.recommendations && result.action_owner && result.timeline_agreed && result.validated_by) {
    var request = new Request('dbo.Externalaudit', function (err3, rowCount) {
      if (err3) {
        count = 0
        return cb(count)
      } else {
        count = 1
        dbConnector.closeConnection(request.__connection)
        return cb(count)
      }
    })
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('StatementType', TYPES.VarChar, 'uploadexternalaudit')
    request.addParameter('orgid', TYPES.Int, req.body.orgid)
    request.addParameter('Languageid', TYPES.Int, req.body.languageid)
    request.addParameter('title', TYPES.VarChar, result.observation_title)
    request.addParameter('riskratingname', TYPES.VarChar, result.risk_rating)
    request.addParameter('riskcategoryname', TYPES.VarChar, result.risk_category)
    request.addParameter('departmentname', TYPES.VarChar, result.department_function)
    request.addParameter('departmentheadname', TYPES.VarChar, result.department_head)
    request.addParameter('detailedobservation', TYPES.VarChar, result.detailed_observation)
    request.addParameter('impact', TYPES.VarChar, result.impact)
    request.addParameter('recommendations', TYPES.VarChar, result.recommendations)
    request.addParameter('remedialactionplan', TYPES.VarChar, result.remedial_action_plan)
    request.addParameter('actionownername', TYPES.VarChar, result.action_owner)
    var d = new Date((result.timeline_agreed).split('/').reverse().join('-'))
    var dd = d.getDate()
    var mm = d.getMonth() + 1
    var yy = d.getFullYear()
    result.timeline_agreed = yy + '-' + mm + '-' + dd
    request.addParameter('timelineagreed', TYPES.VarChar, result.timeline_agreed)
    request.addParameter('cost', TYPES.VarChar, result.cost)
    request.addParameter('validatedbyname', TYPES.VarChar, result.validated_by)
    request.addParameter('assertionname', TYPES.VarChar, result.assertion)
    request.addParameter('frameworkreferencename', TYPES.VarChar, result.framework_reference)
    request.addParameter('frameworkname', TYPES.VarChar, result.financial_statement_element)
    if (result.risk) {
      request.addParameter('riskname', TYPES.VarChar, result.risk)
    }
    if (result.control) {
      request.addParameter('controlname', TYPES.VarChar, result.control)
    }
    request.addParameter('type', TYPES.VarChar, req.body.type)
    request.addParameter('createddate', TYPES.VarChar, isodate)
    request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('createdip', TYPES.VarChar, ip)
    request.addParameter('Name', TYPES.VarChar, 'externalaudit')
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '- ')
    request.addParameter('locationname', TYPES.VarChar, result.location)
    if (req.session.user[0].role === 'risk_tracker_moderator') {
      var followupstatus = result.followupstatus.toLowerCase()
      if (followupstatus === 'open' || followupstatus === 'close') {
        // This is intentional
      } else {
        followupstatus = 'partially_close'
      }
      request.addParameter('followupstatus', TYPES.VarChar, followupstatus)
      request.addParameter('followupcomments', TYPES.VarChar, result.followupcomments)
      var d2 = new Date((result.followupdate).split('/').reverse().join('-'))
      var dd2 = d2.getDate()
      var mm2 = d2.getMonth() + 1
      var yy2 = d2.getFullYear()
      result.followupdate = yy2 + '-' + mm2 + '-' + dd2
      request.addParameter('followupdate', TYPES.VarChar, result.followupdate)
      request.addParameter('followupbyname', TYPES.VarChar, result.followupby)
    }
    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}

function uploadcustomer (req, res, result, cb) {
  var count
  if (result.complaint_title && result.details && result.date_recorded && result.date_received && result.date_resolved && result.recorded_by && result.assigned_to && result.department && result.linked_to && result.location && result.lodge_by && result.source_of_complaints) {
    var request = new Request('dbo.Complaint_details', function (err5, rowCount) {
      if (err5) {
        count = 0
        return cb(count)
      } else {
        count = 1
        dbConnector.closeConnection(request.__connection)
        return cb(count)
      }
    })

    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('StatementType', TYPES.VarChar, 'uploadcustomerdetails')
    request.addParameter('org_id', TYPES.VarChar, req.body.orgid)
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '- ')
    request.addParameter('title', TYPES.VarChar, result.complaint_title)
    request.addParameter('detail_info', TYPES.VarChar, result.details)
    var d = new Date((result.date_recorded).split('/').reverse().join('-'))
    var dd = d.getDate()
    var mm = d.getMonth() + 1
    var yy = d.getFullYear()
    result.date_recorded = yy + '/' + mm + '/' + dd
    request.addParameter('daterecorded', TYPES.VarChar, result.date_recorded)
    d = new Date((result.date_received).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_received = yy + '/' + mm + '/' + dd
    request.addParameter('datereceived', TYPES.VarChar, result.date_received)
    d = new Date((result.date_resolved).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_resolved = yy + '/' + mm + '/' + dd
    request.addParameter('dateresolved', TYPES.VarChar, result.date_resolved)
    request.addParameter('recordedbyname', TYPES.VarChar, result.recorded_by)
    request.addParameter('assignedtoname', TYPES.VarChar, result.assigned_to)
    request.addParameter('departmentname', TYPES.VarChar, result.department)
    request.addParameter('linkedtoname', TYPES.VarChar, result.linked_to)
    request.addParameter('locationname', TYPES.VarChar, result.location)
    request.addParameter('lodgebyname', TYPES.VarChar, result.lodge_by)
    request.addParameter('sourceofcompliant', TYPES.VarChar, result.source_of_complaints)
    if (result.risk) {
      request.addParameter('riskname', TYPES.VarChar, result.risk)
    }
    if (result.control) {
      request.addParameter('controlname', TYPES.VarChar, result.control)
    }
    request.addParameter('complaint_classified', TYPES.VarChar, result.complaint_classified)
    d = new Date((result.date_closed).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_closed = yy + '/' + mm + '/' + dd
    request.addParameter('date_closed', TYPES.VarChar, result.date_closed)
    request.addParameter('closedbyname', TYPES.VarChar, result.closed_by)
    request.addParameter('follow_up', TYPES.VarChar, result.follow_up)
    if (result.action_tracking === 'TRUE') {
      result.action_tracking = true
    }
    if (result.action_tracking === 'FALSE') {
      result.action_tracking = false
    }
    request.addParameter('action_tracking', TYPES.VarChar, result.action_tracking)
    request.addParameter('remedial_action_plan', TYPES.VarChar, result.remedial_action_plan)
    request.addParameter('actionownername', TYPES.VarChar, result.actionowner)
    request.addParameter('validatedbyname', TYPES.VarChar, result.validatedby)

    d = new Date((result.timelineagreed).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.timelineagreed = yy + '/' + mm + '/' + dd
    request.addParameter('timelineagreed', TYPES.VarChar, result.timelineagreed)
    request.addParameter('type', TYPES.Int, req.body.type)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Name', TYPES.VarChar, 'customercomplaint')
    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}

function uploadincident (req, res, result, statementName, name, cb) {
  var count
  if (result.incident_title && result.summary && result.date_occured && result.date_resolved && result.date_recorded && result.consequences && result.root_cause && result.action_taken && result.department && result.incident_type && result.location) {
    var request = new Request('dbo.Incidentmanagements', function (err, rowCount) {
      if (err) {
        console.log(err)
        count = 0
        return cb(count)
      } else {
        count = 1
        dbConnector.closeConnection(request.__connection)
        return cb(count)
      }
    })
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('StatementType', TYPES.VarChar, statementName)
    request.addParameter('org_id', TYPES.VarChar, req.body.orgid)
    request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '- ')
    request.addParameter('title', TYPES.VarChar, result.incident_title)
    request.addParameter('summary', TYPES.VarChar, result.summary)
    var d = new Date((result.date_occured).split('/').reverse().join('-'))
    var dd = d.getDate()
    var mm = d.getMonth() + 1
    var yy = d.getFullYear()
    result.date_occured = yy + '/' + mm + '/' + dd
    request.addParameter('dateoccured', TYPES.VarChar, result.date_occured)
    d = new Date((result.date_resolved).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_resolved = yy + '/' + mm + '/' + dd
    request.addParameter('dateresolved', TYPES.VarChar, result.date_resolved)
    d = new Date((result.date_recorded).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_recorded = yy + '/' + mm + '/' + dd
    request.addParameter('daterecorded', TYPES.VarChar, result.date_recorded)
    request.addParameter('consequences', TYPES.VarChar, result.consequences)
    request.addParameter('rootcause', TYPES.VarChar, result.root_cause)
    if (result.financial === 'TRUE') {
      result.financial = 1
    } else {
      result.financial = 0
    }
    request.addParameter('financial', TYPES.Int, result.financial)
    request.addParameter('financialinput', TYPES.VarChar, result.financial_input)

    if (result.regulatory === 'TRUE') {
      result.regulatory = 1
    } else {
      result.regulatory = 0
    }
    request.addParameter('regulatory', TYPES.Int, result.regulatory)
    request.addParameter('regulatoryinput', TYPES.VarChar, result.regulatory_input)
    request.addParameter('reports_filed', TYPES.VarChar, result.reports_filed)

    if (result.other_impacts === 'TRUE') {
      result.other_impacts = 1
    } else {
      result.other_impacts = 0
    }
    request.addParameter('otherimpacts', TYPES.Int, result.other_impacts)
    request.addParameter('otherimpactsinput', TYPES.VarChar, result.other_impacts_input)
    request.addParameter('action', TYPES.VarChar, result.action_taken)
    request.addParameter('departmentname', TYPES.VarChar, result.department)
    request.addParameter('incidenttypename', TYPES.VarChar, result.incident_type)
    request.addParameter('locationname', TYPES.VarChar, result.location)
    if (result.risk) {
      request.addParameter('riskname', TYPES.VarChar, result.risk)
    }
    if (result.control) {
      request.addParameter('controlname', TYPES.VarChar, result.control)
    }
    request.addParameter('incident_classified', TYPES.VarChar, result.incident_classified)

    d = new Date((result.date_closed).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.date_closed = yy + '/' + mm + '/' + dd
    request.addParameter('date_closed', TYPES.VarChar, result.date_closed)

    request.addParameter('closedbyname', TYPES.VarChar, result.closed_by)
    request.addParameter('follow_up', TYPES.VarChar, result.follow_up)
    if (result.action_tracking === 'TRUE') {
      result.action_tracking = true
    }
    if (result.action_tracking === 'FALSE') {
      result.action_tracking = false
    }
    request.addParameter('action_tracking', TYPES.VarChar, result.action_tracking)
    request.addParameter('remedial_action_plan', TYPES.VarChar, result.remedial_action_plan)
    request.addParameter('actionownername', TYPES.VarChar, result.actionowner)
    request.addParameter('validatedbyname', TYPES.VarChar, result.validatedby)
    d = new Date((result.timelineagreed).split('/').reverse().join('-'))
    dd = d.getDate()
    mm = d.getMonth() + 1
    yy = d.getFullYear()
    result.timelineagreed = yy + '/' + mm + '/' + dd
    request.addParameter('timelineagreed', TYPES.VarChar, result.timelineagreed)
    request.addParameter('type', TYPES.Int, req.body.type)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Name', TYPES.VarChar, name)
    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}

function validateinternalaudit (req, res, spName) {
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([])
      mailto_actionowner(req, res, req.body.actionowner.id, req.body.referenceno, spName)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Validatedetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('validate', TYPES.VarChar, req.body.validate)
  request.addParameter('statusupdate', TYPES.VarChar, req.body.statusupdate)
  request.addParameter('update_date1', TYPES.VarChar, req.body.update_date1)
  request.addParameter('update_date2', TYPES.VarChar, req.body.update_date2)
  request.addParameter('update_date3', TYPES.VarChar, req.body.update_date3)
  if (spName == 'dbo.Internalaudit') {
    request.addParameter('table', TYPES.VarChar, req.body.table)
  }
  dbConnector.callProcedure(request)
}
function decode (str, salt1, salt2) {
  var res1 =	salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}
function mailto_actionowner (req, res, actionowner, referenceno, spName) {
  if (req.session.user[0].email_setting != 'no_email') {
    var identifier = 'ACTION_OWNER_VALIDATE_OBSERVATION'
    var products = []
    var title
    var identifierlink
    if (spName === 'dbo.Externalaudit') {
      title = 'external audit'
      identifierlink = 'external_audit'
    } else {
      if (req.body.table === 'internalaudit') {
        title = 'internal audit'
        identifierlink = 'internal_audit_observations'
      } else if (req.body.table === 'complaint') {
        title = 'customer complaint'
        identifierlink = 'customer_complants'
      } else if (req.body.table === 'incident') {
        title = 'incident'
        identifierlink = 'incident'
      } else if (req.body.table === 'Compliance_non_conformity') {
        title = 'compliance non-conformities'
        identifierlink = 'compliance_non_conformities'
      }
    }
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

function saveremedialactiondetails (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      if (req.body.status === '100') {
        mailtovalidatedByUseraftercompleted(req, res, req.body.validatedby, req.body.title)
      }
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  if (statementName === 'saveexternalactiondetails') {
    request.addParameter('external_audit_id', TYPES.Int, req.body.externalaudit_id)
  } else {
    request.addParameter('internal_audit_id', TYPES.Int, req.body.internal_audit_id)
  }

  request.addParameter('remedialactionid', TYPES.Int, req.body.remedialactionid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function mailtovalidatedByUseraftercompleted (req, res, riskmoderator, title) {
  if (req.session.user[0].email_setting != 'no_email') {
    var identifier = 'RISK_TRACKER_STATUS'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[Observation_ref]', req.body.referenceno)
        content = content.replace('[Observation_title]', title)
        content = content.replace('[name]', products[1].firstname)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskmoderator)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function savefollowupdetails (req, res, spName, statementName) {
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json([])
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  if (spName === 'dbo.Internalaudit') {
    request.addParameter('internal_audit_id', TYPES.Int, req.body.internal_audit_id)
  } else if (spName === 'dbo.Externalaudit') {
    request.addParameter('external_audit_id', TYPES.Int, req.body.externalaudit_id)
  } else {
    request.addParameter('compliance_id', TYPES.Int, req.body.compliance_id)
  }
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('followupstatus', TYPES.VarChar, req.body.followupstatus)
  request.addParameter('comments', TYPES.VarChar, req.body.comments)
  request.addParameter('followupdate', TYPES.VarChar, req.body.followupdate)
  request.addParameter('followupby', TYPES.VarChar, req.body.followupby)
  if (req.body.followuporiginalfilename && req.body.followupfilename) {
    request.addParameter('Originalfilename', TYPES.VarChar, req.body.followuporiginalfilename)
    request.addParameter('filename', TYPES.VarChar, req.body.followupfilename)
  }
  dbConnector.callProcedure(request)
}
function remedialactiondetails (req, res, spName, statementName) {
  var details = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      followupdetails(req, res, details, spName)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Internalaudit.remedialactiondetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  if (spName === 'dbo.Internalaudit') {
    request.addParameter('internal_audit_id', TYPES.Int, req.body.internal_audit_id)
  } else if (spName === 'dbo.Externalaudit') {
    request.addParameter('external_audit_id', TYPES.Int, req.body.external_audit_id)
  } else {
    request.addParameter('compliance_id', TYPES.Int, req.body.compliance_id)
  }
  dbConnector.callProcedure(request)
}
function followupdetails (req, res, details, spName) {
  var details2 = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json([{ remedialaction: details, followup: details2 }])
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details2.push(new Internalaudit.followupdetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'followupdetails')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  if (spName === 'dbo.Internalaudit') {
    request.addParameter('internal_audit_id', TYPES.Int, req.body.internal_audit_id)
  } else if (spName === 'dbo.Externalaudit') {
    request.addParameter('external_audit_id', TYPES.Int, req.body.external_audit_id)
  } else {
    request.addParameter('compliance_id', TYPES.Int, req.body.compliance_id)
  }
  dbConnector.callProcedure(request)
}

function previousremarks (req, res, spName) {
  var details = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Internalaudit.previousremarks(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'previousremarks')
  request.addParameter('identifier_type', TYPES.VarChar, req.body.identifier_type)
  if (spName === 'dbo.Internalaudit') {
    if (req.body.action_id) {
      request.addParameter('action_id', TYPES.Int, req.body.action_id)
    }
  }
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function previousstatuses (req, res, spName, statementName) {
  var details = []
  var request = new Request(spName, function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Internalaudit.previousstatuses(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function risktrackercalendardetails (req, res, statementName) {
  var details = []
  var request = new Request('dbo.Internalaudit', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'aml_mytask_details') {
      details.push(new Internalaudit.aml_mytask_details(columns))
    } else if (statementName === 'aml_training_details' || statementName === 'aml_policies_details') {
      details.push(new Internalaudit.aml_training_details(columns))
    } else {
      details.push(new Internalaudit.risktrackercalendardetails(columns))
    }
  })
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
  date = year + '-' + month + '-' + dt

  request.addParameter('today', TYPES.VarChar, date)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.user_id)
  request.addParameter('role', TYPES.VarChar, req.body.role)
  if (req.body.monthperiod) {
    var startdate = new Date(req.body.monthperiod.start)
    year = startdate.getFullYear()
    month = startdate.getMonth() + 1
    dt = startdate.getDate()
    if (dt < 10) {
      dt = '0' + dt
    }
    if (month < 10) {
      month = '0' + month
    }
    var start = year + '-' + month + '-' + dt
    var enddate = new Date(req.body.monthperiod.enddate)
    year = enddate.getFullYear()
    month = enddate.getMonth() + 1
    dt = enddate.getDate()
    if (dt < 10) {
      dt = '0' + dt
    }
    if (month < 10) {
      month = '0' + month
    }
    var end = year + '-' + month + '-' + dt
    request.addParameter('startdate', TYPES.VarChar, start)
    request.addParameter('enddate', TYPES.VarChar, end)
  }
  if (req.body.date) {
    request.addParameter('date', TYPES.VarChar, req.body.date)
  }
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}

function updateimagepath (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('item', TYPES.VarChar, req.body.item)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('File', TYPES.VarChar, req.file.originalname)
  if (statementName === 'compliancupdateimagepath') {
    request.addParameter('id', TYPES.Int, req.body.compliance_id)
  } else {
    if (spName === 'dbo.Externalaudit') {
      request.addParameter('id', TYPES.Int, req.body.externalauditid)
    } else {
      request.addParameter('id', TYPES.Int, req.body.internalauditid)
    }
  }

  dbConnector.callProcedure(request)
}

function deleteimage (req, res) {
  var products = []
  var table
  var request = new Request('dbo.Internalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)

      if (req.body.item === 'observation' || req.body.item === 'recommendations' || req.body.item === 'followup' || req.body.item === 'remarks') {
        table = 'internalaudit'
      } else if (req.body.item === 'observation_ea' || req.body.item === 'recommendations_ea' || req.body.item === 'followup_ea' || req.body.item === 'remarks_ea') {
        table = 'externalaudit'
        if (req.body.item === 'observation_ea') {
          req.body.item = 'observation'
        }
        if (req.body.item === 'followup_ea') {
          req.body.item = 'followup'
        }
        if (req.body.item === 'remarks_ea') {
          req.body.item = 'remarks_ea'
        } else {
          req.body.item = 'recommendations'
        }
      } else if (req.body.item === 'incidentmanagement' || req.body.item === 'incidentdetails' || req.body.item === 'incidentmanagementupload' || req.body.item === 'remarks_im') {
        table = 'incidentdetails'
      } else if (req.body.item === 'gdprincidentmanagement' || req.body.item === 'gdprincidentdetails') {
        table = 'gdprincidentdetails'
      } else if (req.body.item === 'validationfollowup') {
        table = 'validation'
      } else {
        table = 'complaintdetails'
      }

      fs.unlink(config.fileuploadpath + '/' + table + '/' + req.body.orgid + '/' + req.body.id + '/' + req.body.item + '/' +
      req.body.filename, function (error) {
        if (error) {
          throw error
        }
      })
    }
  })
  request.addParameter('item', TYPES.VarChar, req.body.item)
  request.addParameter('StatementType', TYPES.VarChar, 'deleteimage')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function deleteTrackerlist (req, res, elements) {
  var products = []
  var request = new Request('dbo.Internalaudit', function (err4, rowcount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  
  request.addParameter('StatementType', TYPES.VarChar, 'deleteTrackerlist')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  dbConnector.callProcedure(request)
}
function closeTracker (req, res, elements) {
  var products = []
  var request = new Request('dbo.Internalaudit', function (err, rowcount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      if(req.body.identifier=='incident_query' || req.body.identifier=='complaint_query'){
        if(req.body.query_answer_enable && req.body.query_notify_moderator && req.body.query_answer){
          
          mailtovalidatedByUser(req, res, req.body.query_risk_moderator, req.body.follow_up, 'RISK_TRACKER_QUERY_NOTIFY')
        }
        if(!req.body.query_answer_enable && req.body.queryuser){
          mailtovalidatedByUser(req, res, req.body.queryuser.id, req.body.follow_up, 'RISK_TRACKER_QUERY_USER')
        }
      }


      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'close_tracker')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  request.addParameter('follow_up', TYPES.VarChar, req.body.follow_up)
  if(req.body.identifier=='incident_query' || req.body.identifier=='complaint_query'){
    request.addParameter('query_answer_enable', TYPES.VarChar, req.body.query_answer_enable);
    request.addParameter('query', TYPES.VarChar, req.body.query);
    if(req.body.queryuser){
      request.addParameter('queryuser', TYPES.Int, req.body.queryuser.id)
    }
    request.addParameter('query_notify_moderator', TYPES.VarChar, req.body.query_notify_moderator);
    
    request.addParameter('query_answer', TYPES.VarChar, req.body.query_answer);
  }
  dbConnector.callProcedure(request)
}
function getreporttitleIa (req, res) {
  var products = []
  var request = new Request('dbo.Internalaudit', function (err3, rowcount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Internalaudit.getreporttitle_ia(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getreporttitle_ia')
  request.addParameter('Orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function risktrackerNotification (req, res, statementName) {
  var details = []
  var request = new Request('dbo.Internalaudit', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Internalaudit.risktracker_notification(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (statementName === 'bcm_notification') {
    request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
    request.addParameter('id', TYPES.Int, req.body.id)
  } else {
    request.addParameter('id', TYPES.Int, req.body.user_id)
  }
  request.addParameter('role', TYPES.VarChar, req.body.role)
  if (req.body.date) {
    request.addParameter('date', TYPES.VarChar, req.body.date)
  }
  dbConnector.callProcedure(request)
}

function linkwithermemail (req, res, internal_audit_id, spName, statementName) {
  if (req.session.user[0].email_setting != 'no_email') {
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
    request.addParameter('StatementType', TYPES.VarChar, 'Selectemaildetails')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.riskmoderator.id)
    if (statementName === 'savecompliance') {
      request.addParameter('compliance_id', TYPES.VarChar, internal_audit_id)
    } else {
      request.addParameter('internal_audit_id', TYPES.VarChar, internal_audit_id)
    }

    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

var controller = {
  departmentriskandcontrols: function (req, res) {
    departmentriskandcontrols(req, res)
  },
  saveinternalaudit: function (req, res) {
    saveinternalaudit(req, res, 'dbo.Internalaudit', 'saveinternalaudit', 'VALIDATE_OBSERVATION')
  },
  savecompliance: function (req, res) {
    saveinternalaudit(req, res, 'dbo.Compliance_non_conformities', 'savecompliance', 'VALIDATE_OBSERVATION_COMPLIANCE')
  },
  trackerlisting: function (req, res) {
    trackerlisting(req, res, 'dbo.Internalaudit', 'trackerlisting')
  },
  gdprtrackerlisting (req, res) {
    trackerlisting(req, res, 'dbo.Remedialaction', 'gdprtrackerlisting')
  },
  modifyaudit: function (req, res) {
    modifyaudit(req, res, 'dbo.Internalaudit', 'modifyaudit')
  },
  modifycompliance: function (req, res) {
    modifyaudit(req, res, 'dbo.Compliance_non_conformities', 'modifycompliance')
  },
  deleteaudit: function (req, res) {
    var details = {
      id: req.body.id,
      archive: req.body.archive
    }
    deleteaudit(req, res, details)
  },
  uploadinternalaudit: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0

    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      if (req.body.identifier === 'internal_audit_observations') {
        uploadinternalaudit(req, res, eachresult, function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
      if (req.body.identifier === 'compliance_non_conformities') {
        uploadcomplianceNonConformities(req, res, eachresult, function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
      if (req.body.identifier === 'customer_complants') {
        uploadcustomer(req, res, eachresult, function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
      if (req.body.identifier === 'incident') {
        uploadincident(req, res, eachresult, 'uploadincidentmanagement', 'incidentmanagement', function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
      if (req.body.identifier === 'gdprincident') {
        uploadincident(req, res, eachresult, 'uploadgdprincidentmanagement', 'gdprincidentmanagement', function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
      if (req.body.identifier === 'external_audit') {
        uploadexternalaudit(req, res, eachresult, function (count) {
          originalcount = originalcount + count
          callback()
        })
      }
    }, function (err) {
      if (err) {
        console.log('err', err)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        fs.unlink('./uploads/' + req.file.filename, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted organisationreport')
        })
      }
    })
  },
  validateinternalaudit: function (req, res, result) {
    validateinternalaudit(req, res, 'dbo.Internalaudit')
  },
  validateexternalaudit: function (req, res) {
    validateinternalaudit(req, res, 'dbo.Externalaudit')
  },
  saveremedialactiondetails: function (req, res, result) {
    saveremedialactiondetails(req, res, 'dbo.Internalaudit', 'saveremedialactiondetails')
  },
  saveexternalactiondetails: function (req, res, result) {
    saveremedialactiondetails(req, res, 'dbo.Externalaudit', 'saveexternalactiondetails')
  },
  savefollowupdetails: function (req, res, result) {
    savefollowupdetails(req, res, 'dbo.Internalaudit', 'savefollowupdetails')
  },
  externalsavefollowupdetails: function (req, res) {
    savefollowupdetails(req, res, 'dbo.Externalaudit', 'externalsavefollowupdetails')
  },
  compliancesavefollowupdetails: function (req, res) {
    savefollowupdetails(req, res, 'dbo.Compliance_non_conformities', 'compliancesavefollowupdetails')
  },
  remedialactiondetails: function (req, res, result) {
    remedialactiondetails(req, res, 'dbo.Internalaudit', 'remedialactiondetails')
  },
  externalactiondetails: function (req, res, result) {
    remedialactiondetails(req, res, 'dbo.Externalaudit', 'remedialactiondetails')
  },
  compliance_remedialdetails: function (req, res, result) {
    remedialactiondetails(req, res, 'dbo.Compliance_non_conformities', 'compliance_remedialdetails')
  },
  previousremarks: function (req, res, result) {
    previousremarks(req, res, 'dbo.Internalaudit')
  },
  externalaudit_previousremarks: function (req, res, result) {
    previousremarks(req, res, 'dbo.Externalaudit')
  },
  previousstatuses: function (req, res, result) {
    previousstatuses(req, res, 'dbo.Internalaudit', 'previousstatuses')
  },
  externalpreviousstatuses: function (req, res, result) {
    previousstatuses(req, res, 'dbo.Externalaudit', 'externalpreviousstatuses')
  },
  compliancepreviousstatuses: function (req, res, result) {
    previousstatuses(req, res, 'dbo.Compliance_non_conformities', 'compliancepreviousstatuses')
  },
  risktrackercalendardetails: function (req, res, result) {
    risktrackercalendardetails(req, res, 'risktrackercalendardetails')
  },
  calendarincidentmanagement: function (req, res, result) {
    risktrackercalendardetails(req, res, 'calendarincidentmanagement')
  },
  calendarcustomercomplaints: function (req, res, result) {
    risktrackercalendardetails(req, res, 'calendarcustomercomplaints')
  },
  calendarexternal: function (req, res, result) {
    risktrackercalendardetails(req, res, 'calendarexternal')
  },
  conformitiescalendardetails: function (req, res, result) {
    risktrackercalendardetails(req, res, 'conformitiescalendardetails')
  },
  aml_mytask_details: function (req, res, result) {
    risktrackercalendardetails(req, res, 'aml_mytask_details')
  },
  aml_training_details: function (req, res, result) {
    risktrackercalendardetails(req, res, 'aml_training_details')
  },
  aml_policies_details: function (req, res, result) {
    risktrackercalendardetails(req, res, 'aml_policies_details')
  },
  updateimagepath: function (req, res) {
    updateimagepath(req, res, 'dbo.Internalaudit', 'updateimagepath')
  },
  compliancupdateimagepath: function (req, res) {
    updateimagepath(req, res, 'dbo.Compliance_non_conformities', 'compliancupdateimagepath')
  },
  external_updateimagepath: function (req, res) {
    updateimagepath(req, res, 'dbo.Externalaudit', 'updateimagepath')
  },
  deleteTrackerlist: function (req, res) {
    var details = {
      id: req.body.id,
      identifier: req.body.identifier
    }
    deleteTrackerlist(req, res, details)
  },
  risktracker_notification: function (req, res) {
    risktrackerNotification(req, res, 'risktracker_notification')
  },
  bcm_notification: function (req, res) {
    risktrackerNotification(req, res, 'bcm_notification')
  },
  deleteimage: function (req, res) {
    deleteimage(req, res)
  },
  close_tracker: function (req, res) {
    closeTracker(req, res)
  },
  getreporttitle_ia: function (req, res) {
    getreporttitleIa(req, res)
  },

  readpdf: function (req, res) {
    readpdf(req, res)
  },
  readpdf2: function (req, res) {
    readpdf2(req, res)
  },

  mailtovalidated_by_user: function (req, res, riskmoderator, title, identifier) {
    mailtovalidatedByUser(req, res, riskmoderator, title, identifier)
  },
  mailtovalidated_by_useraftercompleted: function (req, res, riskmoderator, title) {
    mailtovalidatedByUseraftercompleted(req, res, riskmoderator, title)
  }

}
module.exports = controller
