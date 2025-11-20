var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Managerisk = require('../models/managerisk')
var Identity = require('../models/identity')

var Governance = require('../models/governance')

var async = require('async')
var config = require('../config')
var forEach = require('async-foreach').forEach
var Commonfile = require('../controllers/commontbfields')
var Organisationclause = require('../models/organisationclause')
function myrisks (req, res) {
  var id = req.params.id
  var output = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Id', TYPES.Int, id)
  dbConnector.callProcedure(request)
}
function addopportunities (req, res, opportunities, statementtype, cb) {
  if (req.body.module === 'iso') {
    var tablename = 'ISO_Organisation_risk_opportunities'
  } else {
    tablename = 'Organisation_risk_opportunities'
  }
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementtype)
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('id', TYPES.VarChar, req.body.description)
  request.addParameter('Name', TYPES.VarChar, opportunities.name)
  request.addParameter('oppid', TYPES.VarChar, opportunities.id)
  request.addParameter('delete', TYPES.VarChar, opportunities.deleted)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Exist', TYPES.VarChar, 'Y')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  if (statementtype === 'addKeyRiskIndicator') {
    request.addParameter('lowerLimit', TYPES.VarChar, opportunities.lowerLimit)
    request.addParameter('upperLimit', TYPES.VarChar, opportunities.upperLimit)
    request.addParameter('aml_module', TYPES.VarChar, opportunities.aml_module)
    request.addParameter('key_risk_inut', TYPES.VarChar, opportunities.key_risk_inut)
    request.addParameter('Orgid', TYPES.VarChar, req.body.orgId)
  }
  if (statementtype === 'addComplaintCategoryReviewer') {
    request.addParameter('complaintCategoryId', TYPES.VarChar, opportunities.complaintCategoryId)
    request.addParameter('reviewer', TYPES.VarChar, opportunities.reviewer)
    request.addParameter('Orgid', TYPES.VarChar, req.body.orgId)
    request.addParameter('categoryType', TYPES.VarChar, req.body.categoryType)
  }
  dbConnector.callProcedure(request)
}
function mailtoriskmoderatorforvalidation (req, res, riskmoderator, orgRiskId, identifier) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[proposed_user]', req.body.firstname)
        content = content.replace('[risk_name]', products[2].title)
        content = content.replace('[name]', products[1].firstname)
        if (identifier === 'RISK_REVIEW') {
          content = content.replace('[risk_ref_number]', products[2].riskreferenceno)
        }
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Managerisk.getmoderatordetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskmoderator)
    request.addParameter('description', TYPES.VarChar, orgRiskId)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function mailtoriskowner (req, res, identifier) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        if (identifier === 'proposed_risk_validated') {
          content = content.replace('[validated_user]', req.body.firstname)
        } else if (identifier === 'NEW_RISK_BYRISK_MODERATOR') {
          content = content.replace('[risk_moderator_name]', req.body.firstname)

          content = content.replace('[risk_ref]', req.body.riskreferenceno)
        } else if (identifier === 'PROPOSED_RISK_REJECT') {
          content = content.replace('[risk_ref]', req.body.riskreferenceno)
        }
        if (products[2]) {
          content = content.replace('[risk_name]', products[2].title)
        }
        content = content.replace('[name]', products[1].firstname)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Managerisk.getmoderatordetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.riskowner)
    request.addParameter('description', TYPES.VarChar, req.body.description)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function mailtoriskmoderator (req, res, riskowner, orgRiskId, proposedUser, status) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'risk_review_validated'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (status === 'accept') {
          var statuscondition = 'accepted'
        } else {
          statuscondition = 'rejected'
        }
        var content = products[0].description
        content = content.replace('[validated_user]', proposedUser)
        content = content.replace('[risk_name]', products[2].title)
        content = content.replace('[name]', products[1].firstname)
        content = content.replace('[accept_reject]', statuscondition)
        content = content.replace('[risk_ref_number]', products[2].riskreferenceno)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Managerisk.getmoderatordetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskowner)
    request.addParameter('description', TYPES.VarChar, orgRiskId)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function addmanagerisk (req, res) {
  var output = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (var i in req.body.elemntControls) {
        if (req.body.elemntControls[i].control_owners) {
          addcontrolelements(req, res, req.body.elemntControls[i], req.body.orgId)
        }
      }
      for (var j in req.body.opportunities) {
        addopportunities(req, res, req.body.opportunities[j], 'conseoppor', function (output2) {
          // This is intentional
        })
      }
      if (req.body.rolestatus !== 'reject') {
        if (output[0].statementtype === 'insert' && req.body.role === 'risk_owner') {
          mailtoriskmoderatorforvalidation(req, res, req.body.riskmoderator, req.body.description, 'PROPOSED_RISK')
        }

        if (req.body.rolestatus === true && req.body.role === 'risk_moderator' && req.body.validatedby && req.session.emailnotification === 'true') {
          mailtoriskowner(req, res, 'proposed_risk_validated')
        }

        if (req.body.role === 'risk_moderator' && req.body.rolestatus !== true && req.session.emailnotification === 'true') {
          mailtoriskowner(req, res, 'NEW_RISK_BYRISK_MODERATOR')
        }
      }
      if (req.body.role === 'risk_moderator' && req.body.rolestatus === 'reject' && req.session.emailnotification === 'true') {
        mailtoriskowner(req, res, 'PROPOSED_RISK_REJECT')
      }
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
      var isodate2 = year + '-' + month + '-' + dt

      if (req.body.Reviewdtforemail == isodate2) {
        sendMailimmediate(req, res, 'RISK_REVIEWER')
      }
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Description', TYPES.VarChar, req.body.description)
  request.addParameter('priority', TYPES.VarChar, req.body.priority)
  request.addParameter('category', TYPES.VarChar, req.body.category)
  request.addParameter('riskowner', TYPES.VarChar, req.body.riskowner)
  request.addParameter('riskmoderator', TYPES.VarChar, req.body.riskmoderator)
  request.addParameter('areaofCompliance', TYPES.VarChar, req.body.areaofCompliance)
  request.addParameter('country', TYPES.VarChar, req.body.country)
  request.addParameter('businessunits', TYPES.VarChar, req.body.businessunits)
  request.addParameter('businessprocessArea', TYPES.VarChar, req.body.businessprocessArea)
  request.addParameter('boardObjective', TYPES.VarChar, req.body.boardObjective)
  request.addParameter('processObjective', TYPES.VarChar, req.body.processObjective)
  request.addParameter('department', TYPES.VarChar, req.body.department)
  request.addParameter('productServices', TYPES.VarChar, req.body.productServices)
  request.addParameter('assetClasses', TYPES.VarChar, req.body.assetClasses)
  request.addParameter('framework', TYPES.VarChar, req.body.framework)
  request.addParameter('frameworkReferences', TYPES.VarChar, req.body.frameworkReferences)
  request.addParameter('standards', TYPES.VarChar, req.body.standards)
  request.addParameter('strategicobjectives', TYPES.Int, req.body.strategicobjectives)
  request.addParameter('controlobjectives', TYPES.Int, req.body.controlobjectives)
  request.addParameter('processobjectives', TYPES.Int, req.body.processobjectives)
  request.addParameter('boardRisk', TYPES.Int, req.body.boardrisk)
  request.addParameter('risktreatment', TYPES.Int, req.body.risktreatment)
  request.addParameter('supplier', TYPES.Int, req.body.supplier)
  request.addParameter('assertions', TYPES.Int, req.body.assertions)
  request.addParameter('register', TYPES.VarChar, req.body.register)
  request.addParameter('services', TYPES.VarChar, req.body.services)
  request.addParameter('riskassessmentfrequency', TYPES.VarChar, req.body.riskassessmentfrequency)
  request.addParameter('keyriskIndicator', TYPES.VarChar, req.body.keyriskIndicator)
  request.addParameter('businessContinuityRisk', TYPES.VarChar, req.body.businessContinuityRisk)
  request.addParameter('potentialLoss', TYPES.VarChar, req.body.potentialLoss)
  request.addParameter('inherentLikelihoodScore', TYPES.Int, req.body.inherentLikelihoodScore)
  request.addParameter('inherentImpactScore', TYPES.Int, req.body.inherentImpactScore)
  request.addParameter('totalinherent', TYPES.Int, req.body.totalinherent)
  request.addParameter('residualLikelihoodScore', TYPES.Int, req.body.residualLikelihoodScore)
  request.addParameter('residualImpactScore', TYPES.Int, req.body.residualImpactScore)
  request.addParameter('totalresidual', TYPES.Int, req.body.totalresidual)
  request.addParameter('resultantLikelihoodScore', TYPES.Int, req.body.resultantLikelihoodScore)
  request.addParameter('resultantImpactScore', TYPES.Int, req.body.resultantImpactScore)
  request.addParameter('totalresultant', TYPES.Int, req.body.totalresultant)
  request.addParameter('targetLikelihoodScore', TYPES.Int, req.body.targetLikelihoodScore)
  request.addParameter('targetImpactScore', TYPES.Int, req.body.targetImpactScore)
  request.addParameter('totaltarget', TYPES.Int, req.body.totaltarget)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('orgid', TYPES.Int, req.body.orgId)
  request.addParameter('riskreviewdate', TYPES.VarChar, req.body.Reviewdt)
  if (req.body.Frequency) {
    request.addParameter('riskreviewfrequency', TYPES.VarChar, req.body.Frequency.name)
  }
  request.addParameter('assignedto', TYPES.Int, req.body.Assigned)
  request.addParameter('Rolestatus', TYPES.VarChar, req.body.rolestatus)
  request.addParameter('rejected_comment', TYPES.VarChar, req.body.rejectcomment)
  request.addParameter('validatedby', TYPES.VarChar, req.body.validatedby)
  request.addParameter('monetary1', TYPES.VarChar, req.body.monetary1)
  request.addParameter('monetary2', TYPES.VarChar, req.body.monetary2)
  request.addParameter('unarchive', TYPES.VarChar, req.body.unarchive)
  request.addParameter('location', TYPES.Int, req.body.location)
  request.addParameter('mission', TYPES.Int, req.body.mission)
  request.addParameter('Module', TYPES.VarChar, req.body.module)

  dbConnector.callProcedure(request)
}
function sendMailimmediate (req, res, identifier) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.session.user[0].email_setting !== 'no_email') {
        cntrlassmentMailimmediate(req, res, products)
      } else {
        console.log('email functionalty is disabled')
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.getmoderatordetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('id', TYPES.VarChar, req.body.Assigned)
  dbConnector.callProcedure(request)
}
function cntrlassmentMailimmediate (req, res, products) {
  var content = products[0].description
  content = content.replace('[risk_ref]', req.body.riskreferenceno)
  content = content.replace('[risk_title]', req.body.title)
  content = content.replace('[name]', products[1].firstname)
  Commonfile.nodeMailerFun(products, content)
}

function addproposedmanagerisk (req, res) {
  var output = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Proposedmanagerisks', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (var i in req.body.elemntControls) {
        addproposedcontrolelements(req, res, req.body.elemntControls[i], req.body.orgId, output[0].id)
      }
      if (output[0].statementtype === 'insert') {
        mailtoriskmoderatorforvalidation(req, res, req.body.Assignedto.id, req.body.riskid, 'RISK_REVIEW')
      }
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('risk_id', TYPES.Int, req.body.riskid)
  request.addParameter('orgid', TYPES.Int, req.body.orgId)
  request.addParameter('inherentLikelihoodScore', TYPES.Int, req.body.inherentlikelihoodscore)
  request.addParameter('inherentImpactScore', TYPES.Int, req.body.inherentimpactscore)
  request.addParameter('totalinherent', TYPES.Int, req.body.totalinherent)
  request.addParameter('residuallikelihoodscore', TYPES.Int, req.body.residuallikelihoodscore)
  request.addParameter('residualimpactscore', TYPES.Int, req.body.residualimpactscore)
  request.addParameter('totalresidual', TYPES.Int, req.body.totalresidual)
  request.addParameter('comments', TYPES.VarChar, req.body.comments)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('assignedto', TYPES.Int, req.body.Assignedto.id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function listmanagerisk (req, res, product, pageType) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchcom !== '') {
        getRecordCount(req, res, product, where, query, 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, product, where, query, 'Count', function (count) {
          res.json([{ standards: output, count: count, perpage: product.perpage }])
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    output.push(new Organisationclause.orgrisks1(columns, 'mytask'))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('Module', TYPES.VarChar, product.module)
  var tables = req.body.tables
  var query = ''
  var select = ''
  for (var i in tables) {
    if (tables[i].type === 'risk') {
      query += 'LEFT join ' + tables[i].tbname + 'description ON A.' + tables[i].managerisk_field + '=' + tables[i].tbname +
      'description.reference_id '
      select += ',' + tables[i].tbname + 'description.name as ' + tables[i].managerisk_field + 'name'
    }
  }
  var where = ''
  if (pageType !== 'analysis') {
    if (product.role !== 'risk_moderator' && !req.body.showallinbdm) {
      query += "LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id and (OC.type='ermcontrol' or OC.type is null ) LEFT JOIN " +
      'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC on' +
      " ODC.org_risk_id=D.id and (ODC.type='ermcontrol' or ODC.type is null ) LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id " +
      'LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
      'CAC.control_id=ODC.control_id '
      query += "LEFT JOIN Org_consequence_controls OC5 on OC5.org_risk_id=D.id and (OC5.type='cccontrol') LEFT JOIN " +
      'CM_Organisationcontrolsdescription CDD5 on CDD5.control_id=OC5.control_id LEFT JOIN Org_driver_controls ODC5 on' +
      " ODC5.org_risk_id=D.id and (ODC5.type='cccontrol') LEFT JOIN CM_Organisationcontrolsdescription ORG5 on ORG5.control_id=ODC5.control_id " +
      'LEFT JOIN CM_Controlassessment CA5 on CA5.control_id=OC5.control_id LEFT JOIN CM_Controlassessment CAC5 on ' +
      'CAC5.control_id=ODC5.control_id'
      where += 'AND (A.riskowner=' + product.userid + ' or A.riskmoderator= ' + product.userid + ' or CDD.controlowner=' +
      product.userid + ' or ORG.controlowner=' + product.userid +
      ' or ORG.control_owner_2=' + product.userid + ' ' + ' or CDD.control_owner_2=' + product.userid +
      ' or ORG.control_owner_3=' + product.userid + ' ' + ' or CDD.control_owner_3=' + product.userid +
      ' or ORG.control_owner_4=' + product.userid + ' ' + ' or CDD.control_owner_4=' + product.userid +
      ' or ORG.control_owner_5=' + product.userid + ' ' + ' or CDD.control_owner_5=' + product.userid +
      ' or CA.assignedto=' + product.userid + ' ' +
      'or CAC.assignedto=' + product.userid +
      ' or CDD5.controlowner=' + product.userid + ' or ORG5.controlowner=' + product.userid +
      ' or ORG5.control_owner_2=' + product.userid + ' ' + ' or CDD5.control_owner_2=' + product.userid +
      ' or ORG5.control_owner_3=' + product.userid + ' ' + ' or CDD5.control_owner_3=' + product.userid +
      ' or ORG5.control_owner_4=' + product.userid + ' ' + ' or CDD5.control_owner_4=' + product.userid +
      ' or ORG5.control_owner_5=' + product.userid + ' ' + ' or CDD5.control_owner_5=' + product.userid +
      ' or CA5.assignedto=' + product.userid + ' ' +
      'or CAC5.assignedto=' + product.userid +
      ')'
    }
  }
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined) {
      if (req.body.details[p].selectedfilter.id) {
        where += ' AND A.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
      }
    }
  }
  if (req.body.businesscontinuity === true) {
    where += ' AND A.businesscontinuityrisk=1'
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, product, where, query, statementName, cb) {
  var record = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new Managerisk.trendriskscore(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchcom !== '') {
    request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('leftquery', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('Module', TYPES.VarChar, product.module)
  dbConnector.callProcedure(request)
}

function selectboxlist (req, res) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.selectbox(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectboxlist')
  request.addParameter('Orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function getcontrolsofrisk (req, res, details) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (output == '') {
        res.json('Controls not found')
      } else {
        res.json(output)
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.controls(columns))
  })
  request.addParameter('id', TYPES.VarChar, details.risk_id)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Getcontrolsofriskselected')
  dbConnector.callProcedure(request)
}

function deletemanagerisk (req, res, details) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Delete')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

function addcontrolelements (req, res, element, orgId) {
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolelements')
  request.addParameter('orgid', TYPES.VarChar, orgId)
  request.addParameter('controlid', TYPES.VarChar, element.id)
  request.addParameter('type', TYPES.VarChar, element.type)
  if (element.control_owners) {
    if (element.control_owners[0].name) {
      request.addParameter('owner', TYPES.VarChar, element.control_owners[0].name.id)
    }
    if (element.control_owners[1]) {
      if (element.control_owners[1].name) {
        request.addParameter('owner2', TYPES.VarChar, element.control_owners[1].name.id)
      }
    }
    if (element.control_owners[2]) {
      if (element.control_owners[2].name) {
        request.addParameter('owner3', TYPES.VarChar, element.control_owners[2].name.id)
      }
    }
    if (element.control_owners[3]) {
      if (element.control_owners[3].name) {
        request.addParameter('owner4', TYPES.VarChar, element.control_owners[3].name.id)
      }
    }
    if (element.control_owners[4]) {
      if (element.control_owners[4].name) {
        request.addParameter('owner5', TYPES.VarChar, element.control_owners[4].name.id)
      }
    }
  }
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function addproposedcontrolelements (req, res, element, orgId, details) {
  var request = new Request('dbo.Proposedmanagerisks', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolelements')
  request.addParameter('risk_id', TYPES.VarChar, details)
  request.addParameter('orgid', TYPES.VarChar, orgId)
  request.addParameter('controlid', TYPES.VarChar, element.controlid)

  request.addParameter('Id', TYPES.VarChar, element.id)
  request.addParameter('type', TYPES.VarChar, element.controltype)
  request.addParameter('action', TYPES.VarChar, element.action.name)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function assessmentdetails (req, res, details) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(output)

      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.updatecontrols(columns))
  })
  request.addParameter('id', TYPES.VarChar, details.org_risk_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Assessmentdetails')
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function selectriskreviewdetails (req, res, details) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.Selectriskreviewdetails(columns))
  })
  request.addParameter('id', TYPES.VarChar, details.risk_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Selectriskreviewdetails')
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function getcontrolsofupdate (req, res, details) {
  var output = []
  var request = new Request('dbo.Managerisk', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.updatecontrolsdetails(columns))
  })
  request.addParameter('id', TYPES.VarChar, details.risk_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('StatementType', TYPES.VarChar, 'Getcontrolsofupdate')
  dbConnector.callProcedure(request)
}
function getproposedupdate (req, res, details) {
  var output = []
  var request = new Request('dbo.Proposedmanagerisks', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.updateproposed(columns))
  })
  request.addParameter('risk_id', TYPES.Int, details.risk_id)
  request.addParameter('orgid', TYPES.Int, details.orgid)
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function riskautofill (req, res) {
  var id = req.params.id
  var key = req.body.key
  var output = []
  var request = new Request('dbo.Managerisk', function (err1, rowCount) {
    if (err1) {
      console.log(err1)
      res.status(500).json({ error: err1 })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    output.push(new Managerisk.autofill(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskautofill')
  request.addParameter('orgid', TYPES.Int, id)
  request.addParameter('Searchrisk', TYPES.VarChar, key)
  dbConnector.callProcedure(request)
}
// selecting mapping elements
function selectmappingelem (req, res, product) {
  var products = []

  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []
      async.each(products, function (item, callback) {
        selectalldetails(req, res, item, function (count) {
          result.push(count)
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(result)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, product.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
// selecting mapping elements description
function selectalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var output = { tabledetails: product, mappingelements: products }
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.Product3(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('list', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}

function controlrating (req, res) {
  var products = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.Controlrating(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Controlrating')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function listcontrolrating (req, res) {
  var products = []
  var request = new Request('dbo.Managerisk', function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.Listcontrolrating(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Listcontrolrating')
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function deleteproposedcontrols (req, res, element, orgRiskId) {
  var request = new Request('dbo.Proposedmanagerisks', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Deleteproposedcontrols')
  request.addParameter('id', TYPES.Int, element.id2)
  request.addParameter('controlid', TYPES.Int, element.controlid)
  request.addParameter('Org_risk_id', TYPES.Int, orgRiskId)
  request.addParameter('Controltype', TYPES.VarChar, element.controltype)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('reviewer', TYPES.Int, req.body.reviewer)
  dbConnector.callProcedure(request)
}
function addordeletenewproposedcontrols (req, res, element, cb) {
  if (req.body.module === 'iso') {
    var countername = 'Iso_managecontrol'
  } else {
    countername = 'Managecontrol'
  }
  var output = []
  var prefix = req.session.prefix + '-' + config.bdocontrol_prefix + '-'
  var request = new Request('dbo.Proposedmanagerisks', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'addordeletenewproposedcontrols')
  request.addParameter('controlid', TYPES.Int, element.controlid)
  request.addParameter('Org_risk_id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('Controltype', TYPES.VarChar, element.controltype)
  request.addParameter('actiontype', TYPES.VarChar, element.action.name)
  request.addParameter('Name', TYPES.VarChar, countername)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgId)
  request.addParameter('prefix', TYPES.VarChar, prefix)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('reviewstatus', TYPES.VarChar, req.body.reviewstatus)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function acceptriskreviewdetails (req, res) {
  var products = []
  var request = new Request('dbo.Proposedmanagerisks', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      for (var i in req.body.elemntControls) {
        if (req.body.elemntControls[i].action.name === 'Delete' && req.body.reviewstatus === 'accept') {
          deleteproposedcontrols(req, res, req.body.elemntControls[i], req.body.org_risk_id)
        }
      }
      forEach(req.body.newelemntControls, function (data, index, arr) {
        var done = this.async();
        (function addItem (data2) {
          if (req.body.reviewstatus) {
            addordeletenewproposedcontrols(req, res, data2, function (count) {
              if (count) {
                done()
              }
            })
          } else {
            done()
          }
        })(data)
      }, function (notAborted, arr) {
        // This is intentional
      })
      mailtoriskmoderator(req, res, req.body.riskowner, req.body.org_risk_id, req.body.firstname, req.body.reviewstatus)
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Acceptriskreviewdetails')
  request.addParameter('risk_id', TYPES.VarChar, req.body.riskid)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgId)
  request.addParameter('Reviewstatus', TYPES.VarChar, req.body.reviewstatus)
  request.addParameter('Rejectcomment', TYPES.VarChar, req.body.rejectcomment)
  request.addParameter('Org_risk_id', TYPES.VarChar, req.body.org_risk_id)
  request.addParameter('inherentLikelihoodScore', TYPES.Int, req.body.inherentlikelihoodscore)
  request.addParameter('inherentImpactScore', TYPES.Int, req.body.inherentimpactscore)
  request.addParameter('totalinherent', TYPES.Int, req.body.totalinherent)
  request.addParameter('residuallikelihoodscore', TYPES.Int, req.body.residuallikelihoodscore)
  request.addParameter('residualimpactscore', TYPES.Int, req.body.residualimpactscore)
  request.addParameter('totalresidual', TYPES.Int, req.body.totalresidual)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('reviewer', TYPES.Int, req.body.reviewer)
  request.addParameter('reviewdueto', TYPES.VarChar, req.body.reviewdueto)
  request.addParameter('actiondetails_id', TYPES.Int, req.body.actiondetails_id)
  request.addParameter('resultantlikelihoodscore', TYPES.Int, req.body.resultantlikelihoodscore)
  request.addParameter('resultantimpactscore', TYPES.Int, req.body.resultantimpactscore)
  request.addParameter('totalresultant', TYPES.Int, req.body.totalresultant)
  dbConnector.callProcedure(request)
}
function Orgcontrolobjectives (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []
      async.each(products, function (product, callback) {
        selectalldetails(req, res, product, function (count) {
          result.push(count)
          callback()
        })
      }, function (error4) {
        if (error4) {
          console.log('A file failed to process')
        } else {
          res.json(result)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  if (statementName === 'cm_Controlobjectives') {
    request.addParameter('Module', TYPES.VarChar, req.body.module)
  }

  dbConnector.callProcedure(request)
}

function departments (req, res) {
  var products = []
  var request = new Request('dbo.Governance', function (error9, rowCount) {
    if (error9) {
      console.log(error9)
      res.status(500).json({ error: error9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.departments(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'departments')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('department_module', TYPES.VarChar, req.body.department_module)
  dbConnector.callProcedure(request)
}
function adminconsequence (req, res) {
  var products = []
  var request = new Request('dbo.Governance', function (error8, rowCount) {
    if (error8) {
      console.log(error8)
      res.status(500).json({ error: error8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.adminconsequence(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'adminconsequence')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function admindriver (req, res) {
  var products = []
  var request = new Request('dbo.Governance', function (error7, rowCount) {
    if (error7) {
      console.log(error7)
      res.status(500).json({ error: error7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Managerisk.admindriver(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'admindriver')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function boardobj (req, res) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.boardobj(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'boardobj')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)

  dbConnector.callProcedure(request)
}
function riskboardobj (req, res) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
      if (products.length > 1) {
        if (req.body.filtereddata) {
          savedashboarddetails(req, res, req.body.filtereddata)
        }
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.riskboardobj(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskboardobj')
  request.addParameter('id', TYPES.Int, req.body.boardobjectivesid)
  request.addParameter('Orgid', TYPES.Int, req.body.orgid)

  dbConnector.callProcedure(request)
}
function savedashboarddetails (req, res, product) {
  var request = new Request('dbo.Governance', function (error6, rowCount) {
    if (error6) {
      console.log(error6)
      res.status(500).json({ error: error6 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savefilterdetails')
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Orgid', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  dbConnector.callProcedure(request)
}
function getfilterheatmap (req, res) {
  var tabledetails = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(tabledetails)
    }
  })
  request.on('row', function (columns) {
    tabledetails.push(new Governance.getfilterheatmap(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getfilterheatmap')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function getriskrelateddetails (req, res) {
  var tabledetails = []
  var request = new Request('dbo.Governance', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(tabledetails)
    }
  })
  request.on('row', function (columns) {
    tabledetails.push(new Governance.getriskrelateddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getriskrelateddetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
var controller = {
  myrisks: function (req, res) {
    myrisks(req, res)
  },
  riskautofill: function (req, res) {
    riskautofill(req, res)
  },
  addmanagerisk: function (req, res) {
    if (req.body.proposed) {
      addproposedmanagerisk(req, res)
    } else {
      addmanagerisk(req, res)
    }
  },
  acceptriskreviewdetails: function (req, res) {
    acceptriskreviewdetails(req, res)
  },
  listmanagerisk: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id,
      userid: req.body.userid,
      role: req.body.role,
      module: req.body.module
    }
    listmanagerisk(req, res, product, 'risk')
  },
  analysislistmanagerisk: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id,
      userid: req.body.userid,
      role: req.body.role,
      module: req.body.module
    }
    listmanagerisk(req, res, product, 'analysis')
  },
  selectboxlist: function (req, res) {
    selectboxlist(req, res)
  },
  getcontrolsofmanagerisk: function (req, res) {
    var details = {
      risk_id: req.params.id
    }
    getcontrolsofrisk(req, res, details)
  },
  getcontrolsofupdate: function (req, res) {
    var details = {
      risk_id: req.params.id
    }
    getcontrolsofupdate(req, res, details)
  },
  selectriskreviewdetails: function (req, res) {
    var details = {
      risk_id: req.params.id
    }
    selectriskreviewdetails(req, res, details)
  },

  getproposedupdate: function (req, res) {
    var details = {
      risk_id: req.body.risk_id,
      orgid: req.body.orgid
    }
    getproposedupdate(req, res, details)
  },
  assessmentdetails: function (req, res) {
    var details = {
      org_risk_id: req.params.id
    }
    assessmentdetails(req, res, details)
  },
  deletemanagerisk: function (req, res) {
    var details = {
      id: req.params.id
    }
    deletemanagerisk(req, res, details)
  },
  risksmappingelem: function (req, res) {
    var product = {
      orgid: req.body.orgid
    }
    selectmappingelem(req, res, product)
  },
  controlrating: function (req, res) {
    controlrating(req, res)
  },
  listcontrolrating: function (req, res) {
    listcontrolrating(req, res)
  },
  Orgcontrolobjectives: function (req, res) {
    Orgcontrolobjectives(req, res, 'Controlobjectives')
  },
  cm_Orgcontrolobjectives: function (req, res) {
    Orgcontrolobjectives(req, res, 'cm_Controlobjectives')
  },
  departments: function (req, res) {
    departments(req, res)
  },
  adminconsequence: function (req, res) {
    adminconsequence(req, res)
  },
  admindriver: function (req, res) {
    admindriver(req, res)
  },
  boardobj: function (req, res) {
    boardobj(req, res)
  },
  riskboardobj: function (req, res) {
    riskboardobj(req, res)
  },
  dashboardgetfilterheatmap: function (req, res) {
    getfilterheatmap(req, res)
  },
  getriskrelateddetails: function (req, res) {
    getriskrelateddetails(req, res)
  },
  filterdashboard: function (req, res) {
    var product2 = {
      orgid: req.body.orgid
    }
    // This is intentional
    selectmappingelem(req, res, product2)
  },
  addKeyRiskIndicator: function (req, res) {
    forEach(req.body.keyRiskArray, function (keyRisk, index, arr) {
      var done = this.async();
      (function addItem (keyRiskArray) {
        addopportunities(req, res, keyRiskArray, 'addKeyRiskIndicator', function (output2) {
          if (output2) {
            done()
          }
        })
      })(keyRisk)
    }, function (notAborted, arr) {
      res.json([])
    })
  },
  addComplaintCategoryReviewer: function (req, res) {
    forEach(req.body.ComplaintCategoryArray, function (Category, index, arr) {
      var done = this.async();
      (function addItem (ComplaintCategoryArray) {
        addopportunities(req, res, ComplaintCategoryArray, 'addComplaintCategoryReviewer', function (output3) {
          if (output3) {
            done()
          }
        })
      })(Category)
    }, function (notAborted, arr) {
      res.json([])
    })
  }
}
module.exports = controller
