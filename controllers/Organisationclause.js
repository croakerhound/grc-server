var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Identity = require('../models/identity')
var Organisationclause = require('../models/organisationclause')
var recordcount = require('../models/recordcount')
var async = require('async')
var Commontbfields = require('../controllers/commontbfields')
var config = require('../config')
var Controlassessment = require('../models/controlassessment')

function allorgclause (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.searchkey !== '') {
        getRecordCount(req, res, details, 'Searchorg', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, details, 'Count', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.orgrisks1(columns, 'orgrisks1'))
  })
  var tables = req.body.tables
  var query = ''
  var select = ''
  var where = ''
  for (var i in tables) {
    if (tables[i].type === 'risk') {
      query += 'LEFT join ' + tables[i].tbname + 'description ON C.' + tables[i].managerisk_field +
      '=' + tables[i].tbname + 'description.reference_id '
      select += ',' + tables[i].tbname + 'description.name as ' + tables[i].managerisk_field + 'name'
    }
  }
  if (req.body.role !== 'risk_moderator') {
    where += "and (B.archive IS NULL or B.archive='false')"
  }
  if (req.body.role !== 'risk_moderator' && req.body.role !== 'risk_tracker_moderator' && req.body.role !== 'compliance_moderator') {
    query += 'LEFT JOIN Org_clause_controls OC on OC.org_clause_id=A.id LEFT JOIN ' +
    "Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id and (OC.type='ermcontrol') LEFT JOIN Org_clause_controls ODC on" +
    " ODC.org_clause_id=A.id LEFT JOIN CM_Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id and (OC.type='cccontrol') " +
    "LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id and (OC.type='ermcontrol')  LEFT JOIN CM_Controlassessment CAC on " +
    "CAC.control_id=ODC.control_id and (OC.type='cccontrol')"
    query += 'LEFT JOIN Org_clause_controls TOC on TOC.org_clause_id=A.id LEFT JOIN ' +
    "Organisationcontrolsdescription TCDD on TCDD.control_id=TOC.control_id and (TOC.type='ermcontrol') LEFT JOIN Org_clause_controls TODC on" +
    " TODC.org_clause_id=A.id LEFT JOIN CM_Organisationcontrolsdescription TORG on TORG.control_id=TODC.control_id and (TOC.type='cccontrol') " +
    "LEFT JOIN TestsControlassessment TCA on TCA.control_id=TOC.control_id and (TOC.type='ermcontrol')  LEFT JOIN TestsControlassessment TCAC on " +
    "TCAC.control_id=TODC.control_id and (TOC.type='cccontrol')"

    query += 'LEFT JOIN Organisationclause_policies POC on POC.org_clause_id=A.id and POC.clausecategory_id=B.clause_category' +
    ' LEFT JOIN CM_Policiesassessment PCA on PCA.control_id=POC.repository_files_id '

    query += 'LEFT JOIN CM_Actiondetails CMA on CMA.org_clause_id=A.id'

    where += 'AND (CDD.controlowner=' +
    req.body.userid + ' or ORG.controlowner=' + req.body.userid +
    ' or ORG.control_owner_2=' + req.body.userid + ' ' + ' or CDD.control_owner_2=' + req.body.userid +
    ' or ORG.control_owner_3=' + req.body.userid + ' ' + ' or CDD.control_owner_3=' + req.body.userid +
    ' or ORG.control_owner_4=' + req.body.userid + ' ' + ' or CDD.control_owner_4=' + req.body.userid +
    ' or ORG.control_owner_5=' + req.body.userid + ' ' + ' or CDD.control_owner_5=' + req.body.userid +
    ' or CA.assignedto=' + req.body.userid + ' ' +
    ' or CAC.assignedto=' + req.body.userid +
    ' or TCDD.controlowner=' + req.body.userid + ' or TORG.controlowner=' + req.body.userid +
    ' or TORG.control_owner_2=' + req.body.userid + ' ' + ' or TCDD.control_owner_2=' + req.body.userid +
    ' or TORG.control_owner_3=' + req.body.userid + ' ' + ' or TCDD.control_owner_3=' + req.body.userid +
    ' or TORG.control_owner_4=' + req.body.userid + ' ' + ' or TCDD.control_owner_4=' + req.body.userid +
    ' or TORG.control_owner_5=' + req.body.userid + ' ' + ' or TCDD.control_owner_5=' + req.body.userid +
    ' or TCA.assignedto=' + req.body.userid + ' ' +
    ' or TCAC.assignedto=' + req.body.userid + ' or PCA.assignedto=' + req.body.userid + ' or CMA.assignedto=' + req.body.userid + ' or CMA.validatedby=' + req.body.userid + ')'
  }

  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.managerisk_field) {
      where += ' AND C.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'regulations') {
      where += 'AND B.regulation=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'practices') {
      where += 'AND B.best_practice=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'procedures') {
      where += 'AND B.internal_procedure=' + req.body.details[p].selectedfilter.id
    }
  }

  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('pagenumber', TYPES.VarChar, details.pageno)
  request.addParameter('pagesize', TYPES.VarChar, details.perpage)
  request.addParameter('sort', TYPES.VarChar, details.sort)
  request.addParameter('sorder', TYPES.VarChar, details.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, details.searchkey)

  request.addParameter('StatementType', TYPES.VarChar, 'Allorgclause')

  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, product, statementName, cb) {
  var record = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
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

  var tables = req.body.tables
  var query = ''
  var where = ''

  for (var i in tables) {
    if (tables[i].type === 'risk') {
      query += 'LEFT join ' + tables[i].tbname + 'description ON C.' + tables[i].managerisk_field +
      '=' + tables[i].tbname + 'description.reference_id '
    }
  }
  if (req.body.role !== 'risk_moderator') {
    where += "and (B.archive IS NULL or B.archive='false')"
  }
  if (req.body.role !== 'risk_moderator' && req.body.role !== 'risk_tracker_moderator' && req.body.role !== 'compliance_moderator') {
    query += 'LEFT JOIN Org_clause_controls OC on OC.org_clause_id=A.id LEFT JOIN ' +
    "Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id and (OC.type='ermcontrol') LEFT JOIN Org_clause_controls ODC on" +
    " ODC.org_clause_id=A.id LEFT JOIN CM_Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id and (OC.type='cccontrol') " +
    "LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id and (OC.type='ermcontrol')  LEFT JOIN CM_Controlassessment CAC on " +
    "CAC.control_id=ODC.control_id and (OC.type='cccontrol')"
    query += 'LEFT JOIN Org_clause_controls TOC on TOC.org_clause_id=A.id LEFT JOIN ' +
    "Organisationcontrolsdescription TCDD on TCDD.control_id=TOC.control_id and (TOC.type='ermcontrol') LEFT JOIN Org_clause_controls TODC on" +
    " TODC.org_clause_id=A.id LEFT JOIN CM_Organisationcontrolsdescription TORG on TORG.control_id=TODC.control_id and (TOC.type='cccontrol') " +
    "LEFT JOIN TestsControlassessment TCA on TCA.control_id=TOC.control_id and (TOC.type='ermcontrol')  LEFT JOIN TestsControlassessment TCAC on " +
    "TCAC.control_id=TODC.control_id and (TOC.type='cccontrol')"

    query += 'LEFT JOIN Organisationclause_policies POC on POC.org_clause_id=A.id and POC.clausecategory_id=B.clause_category' +
    ' LEFT JOIN CM_Policiesassessment PCA on PCA.control_id=POC.repository_files_id'

    where += 'AND (CDD.controlowner=' +
    req.body.userid + ' or ORG.controlowner=' + req.body.userid +
    ' or ORG.control_owner_2=' + req.body.userid + ' ' + ' or CDD.control_owner_2=' + req.body.userid +
    ' or ORG.control_owner_3=' + req.body.userid + ' ' + ' or CDD.control_owner_3=' + req.body.userid +
    ' or ORG.control_owner_4=' + req.body.userid + ' ' + ' or CDD.control_owner_4=' + req.body.userid +
    ' or ORG.control_owner_5=' + req.body.userid + ' ' + ' or CDD.control_owner_5=' + req.body.userid +
    ' or CA.assignedto=' + req.body.userid + ' ' +
    ' or CAC.assignedto=' + req.body.userid +
    ' or TCDD.controlowner=' + req.body.userid + ' or TORG.controlowner=' + req.body.userid +
    ' or TORG.control_owner_2=' + req.body.userid + ' ' + ' or TCDD.control_owner_2=' + req.body.userid +
    ' or TORG.control_owner_3=' + req.body.userid + ' ' + ' or TCDD.control_owner_3=' + req.body.userid +
    ' or TORG.control_owner_4=' + req.body.userid + ' ' + ' or TCDD.control_owner_4=' + req.body.userid +
    ' or TORG.control_owner_5=' + req.body.userid + ' ' + ' or TCDD.control_owner_5=' + req.body.userid +
    ' or TCA.assignedto=' + req.body.userid + ' ' +
    ' or TCAC.assignedto=' + req.body.userid + ' or PCA.assignedto=' + req.body.userid + ')'
  }
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.managerisk_field) {
      where += ' AND C.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'regulations') {
      where += 'AND B.regulation=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'practices') {
      where += 'AND B.best_practice=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'procedures') {
      where += 'AND B.internal_procedure=' + req.body.details[p].selectedfilter.id
    }
  }

  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function orgclausedetails (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.Orgclausedetails(columns))
    myJsonString = JSON.stringify(products)
  })

  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Orgclausedetails')
  dbConnector.callProcedure(request)
}
function cmmodulecontrols (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationclauses', function (erro2, rowCount) {
    if (erro2) {
      console.log(erro2)
      res.status(500).json({ error: erro2 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.cmmodulecontrols(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'cmmodulecontrols')
  dbConnector.callProcedure(request)
}
function cmmappingelem (req, res) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log('cmmappingelem', err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var result = []
      async.each(products, function (product, callback) {
        reportalldetails2(req, res, product, function (count) {
          result.push(count)
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(result)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.cmmappingelem(columns))
  })
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)

  request.addParameter('StatementType', TYPES.VarChar, 'cmmappingelem')
  dbConnector.callProcedure(request)
}
function reportalldetails2 (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log('reportalldetails2', err)
      res.status(500).json({ error: err })
    } else {
      var output = { tabledetails: product, mappingelements: products }
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.Reportalldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'reportalldetails2')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('listreport', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}

function saveclausedetails2 (req, res) {
  var countername = 'Manageclause'
  var prefix = req.session.prefix + '-' + config.bdoclause_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, req.body.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var policyid = []
    var i
    var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        if (req.body.id) {
          saveclausedetails(req, res)
          for (i in req.body.policies_mapping) {
            if (req.body.policies_mapping[i].selected === true) {
              policyid.push(req.body.policies_mapping[i].id)
            }
          }
          deletepolicies(req, res, policyid)
        } else {
          req.body.id = products[0].id
          saveclausedetails(req, res)
        }

        if (req.body.clausedetails.notifymoderator === true && req.body.clausedetails.riskmoderator) {
          linkwithermemail(req, res, req.body.id)
        }

        dbConnector.closeConnection(request.__connection)
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationclause.identity(columns))
    })

    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Referencecount', TYPES.VarChar, counter)

    request.addParameter('orgid', TYPES.Int, req.body.org_id)
    request.addParameter('id', TYPES.Int, req.body.id)
    request.addParameter('Name', TYPES.VarChar, countername)

    request.addParameter('clausedescription', TYPES.VarChar, req.body.clausedetails.description)
    request.addParameter('clause_reference', TYPES.VarChar, req.body.clausedetails.title)
    if (req.body.clausedetails.compliancetype) {
      request.addParameter('compliancetype', TYPES.Int, req.body.clausedetails.compliancetype.id)
    }
    if (req.body.clausedetails.subprocess) {
      request.addParameter('subprocess', TYPES.Int, req.body.clausedetails.subprocess.id)
    }
    if (req.body.clausedetails.clausecategory) {
      request.addParameter('clausecategory', TYPES.Int, req.body.clausedetails.clausecategory.id)
    }
    if (req.body.clausedetails.best_practice) {
      request.addParameter('best_practice', TYPES.VarChar, req.body.clausedetails.best_practice.id)
    }
    if (req.body.clausedetails.internal_procedure) {
      request.addParameter('internal_procedure', TYPES.VarChar, req.body.clausedetails.internal_procedure.id)
    }
    if (req.body.clausedetails.regulatory) {
      request.addParameter('regulation', TYPES.VarChar, req.body.clausedetails.regulatory.id)
    }
    request.addParameter('link_to_erm', TYPES.VarChar, req.body.clausedetails.linktoerm)
    if (req.body.clausedetails.riskmoderator) {
      request.addParameter('risk_moderator', TYPES.VarChar, req.body.clausedetails.riskmoderator.id)
    }
    request.addParameter('notify_moderator', TYPES.VarChar, req.body.clausedetails.notifymoderator)

    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    if (req.body.clausedetails.policymappinginfo) {
      request.addParameter('policymappinginfo', TYPES.VarChar, req.body.clausedetails.policymappinginfo.value)
    }
    request.addParameter('StatementType', TYPES.VarChar, 'saveclausedetails2')
    dbConnector.callProcedure(request)
  })
}
function linkwithermemail (req, res, internalAuditId) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'AREA_OF_COMPLIANCE_LINK_WITH_ERM'
    var products = []
    var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)

        if (products != '') {
          var content = products[0].description
          content = content.replace('[name]', products[1].firstname)
          Commontbfields.nodeMailerFun(products, content)
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationclause.Emailcm(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectemaildetails')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.clausedetails.riskmoderator.id)
    request.addParameter('org_clause_id', TYPES.VarChar, internalAuditId)

    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function deletepolicies (req, res, policyid) {
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletepolicies')
  request.addParameter('org_clause_id', TYPES.Int, req.body.id)
  request.addParameter('clausecategory_id', TYPES.Int, req.body.clausedetails.clausecategory.id)
  request.addParameter('policyid', TYPES.VarChar, policyid.toString())
  dbConnector.callProcedure(request)
}

function saveclausedetails (req, res) {
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(req.body.policies_mapping, function (policiesMapping, callback) {
        policies(req, res, policiesMapping, function (count) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        }
      })
      async.each(req.body.controldetails, function (controldetails, callback) {
        orgClauseControls(req, res, controldetails, function (count) {
          callback()
        })
      }, function (err3) {
        if (err3) {
          console.log('A file failed to process')
        } else {
          res.json([{ id: req.body.id }])
        }
      })

      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('orgid', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('procedurereference', TYPES.VarChar, req.body.clausedetails.procedurereference)
  request.addParameter('assertion', TYPES.Int, req.body.clausedetails.Assertions)
  request.addParameter('department', TYPES.Int, req.body.clausedetails.Departments)
  request.addParameter('framework', TYPES.Int, req.body.clausedetails.Framework)
  request.addParameter('frameworkreferences', TYPES.Int, req.body.clausedetails.Frameworkreferences)
  request.addParameter('category', TYPES.Int, req.body.clausedetails.Category)
  request.addParameter('Compliance', TYPES.Int, req.body.clausedetails.Compliance)
  request.addParameter('Country', TYPES.Int, req.body.clausedetails.Country)
  request.addParameter('Location', TYPES.Int, req.body.clausedetails.Location)
  request.addParameter('likely_source_of_misstatements', TYPES.Int, req.body.clausedetails.Likely_source_of_misstatements)
  request.addParameter('StatementType', TYPES.VarChar, 'savemanageclausedetails')
  dbConnector.callProcedure(request)
}
function policies (req, res, cmpolicies, cb) {
  if (cmpolicies.selected === true || cmpolicies.unselected === true) {
    var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        var output = {}
        dbConnector.closeConnection(request.__connection)
        return cb(output)
      }
    })
    request.addParameter('clausecategory_id', TYPES.Int, req.body.clausedetails.clausecategory.id)
    request.addParameter('id', TYPES.Int, cmpolicies.id)
    request.addParameter('cmrepository_complianceid', TYPES.Int, cmpolicies.cmrepository_complianceid)
    request.addParameter('Description', TYPES.VarChar, cmpolicies.description)
    request.addParameter('org_clause_id', TYPES.Int, req.body.id)
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('StatementType', TYPES.VarChar, 'policies')
    request.addParameter('unselected', TYPES.VarChar, cmpolicies.unselected)

    dbConnector.callProcedure(request)
  } else {
    var output2 = {}
    return cb(output2)
  }
}
function orgClauseControls (req, res, controldetails, cb) {
  if (controldetails.controls) {
    var request = new Request('dbo.Organisationclauses', function (erro3, rowCount) {
      if (erro3) {
        console.log(erro3)
        res.status(500).json({ error: erro3 })
      } else {
        var output = {}
        dbConnector.closeConnection(request.__connection)
        return cb(output)
      }
    })
    request.addParameter('id', TYPES.Int, controldetails.controls.id)
    request.addParameter('type', TYPES.VarChar, controldetails.controls.type)
    request.addParameter('org_clause_id', TYPES.Int, req.body.id)
    request.addParameter('organisation_id', TYPES.Int, req.body.org_id)

    request.addParameter('delete', TYPES.VarChar, controldetails.deleted)
    if (controldetails.control_owners) {
      if (controldetails.control_owners[0]) {
        if (controldetails.control_owners[0].name) {
          request.addParameter('controlowner', TYPES.VarChar, controldetails.control_owners[0].name.id)
        }
      }
      if (controldetails.control_owners[1]) {
        if (controldetails.control_owners[1].name) {
          request.addParameter('control_owner_2', TYPES.VarChar, controldetails.control_owners[1].name.id)
        }
      }
      if (controldetails.control_owners[2]) {
        if (controldetails.control_owners[2].name) {
          request.addParameter('control_owner_3', TYPES.VarChar, controldetails.control_owners[2].name.id)
        }
      }
      if (controldetails.control_owners[3]) {
        if (controldetails.control_owners[3].name) {
          request.addParameter('control_owner_4', TYPES.VarChar, controldetails.control_owners[3].name.id)
        }
      }
      if (controldetails.control_owners[4]) {
        if (controldetails.control_owners[4].name) {
          request.addParameter('control_owner_5', TYPES.VarChar, controldetails.control_owners[4].name.id)
        }
      }
    }
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('StatementType', TYPES.VarChar, 'org_clause_controls')
    dbConnector.callProcedure(request)
  } else {
    var output2 = {}
    return cb(output2)
  }
}

function cmaddReviewAnswer (req, res, spName, statementName) {
  var details = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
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
    details.push(new Organisationclause.add_review_answer(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('responsen', TYPES.Int, req.body.response)
  request.addParameter('questions', TYPES.VarChar, req.body.questiondate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('commentanswer', TYPES.VarChar, req.body.moderator_review_comment)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function cmupdatecomment (req, res, spName, statementName) {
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
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  dbConnector.callProcedure(request)
}
function testsdashboardControlFailed (req, res, manageriskId, cb) {
  var answerdetails = []
  var j
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status) {
          answerdetails[j].status = 'fail'
        }
      }
      return cb(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Organisationclause.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'testscmdashboard_control_failed')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('id', TYPES.VarChar, manageriskId)
  dbConnector.callProcedure(request)
}
function cmassessmentcontrolfailedstatus (req, res) {
  var controlfailed = []
  var j
  var i
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      async.each(req.body.clauses, function (value, callback) {
        value.controls = []
        for (j in controlfailed) {
          if (value.id == controlfailed[j].org_clause_id) {
            value.controls.push(controlfailed[j])
          }
        }
        dashboardControlFailed(req, res, value.id, function (response) {
          value.controls = controlresult(response, value.controls, value)

          testsdashboardControlFailed(req, res, value.id, function (responsetest) {
            value.controls2 = controlresult(responsetest, value.controls, value)

            for (i in value.controls2) {
              value.controls.push(value.controls2[i])
            }
            callback()
          })
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(req.body.clauses)
        }
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new Organisationclause.assessmentcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmassessmentcontrolfailedstatus')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_oforg_risk_id', TYPES.VarChar, (req.body.array_of_clause_id).toString())

  dbConnector.callProcedure(request)
}
function dashboardControlFailed (req, res, manageriskId, cb) {
  var answerdetails = []
  var j
  var request = new Request('dbo.Organisationclauses', function (erro4, rowCount) {
    if (erro4) {
      console.log(erro4)
      res.status(500).json({ error: erro4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status) {
          answerdetails[j].status = 'fail'
        }
      }
      return cb(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Organisationclause.dashboard_control_failed(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cmdashboard_control_failed')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, manageriskId)
  dbConnector.callProcedure(request)
}
function controlresult (getanswersstatus, control, value) {
  var i
  var m
  for (i in control) {
    for (m in getanswersstatus) {
      if (getanswersstatus[m].control_id === control[i].id) {
        if (getanswersstatus[m].status === 'minor_fail' || getanswersstatus[m].status === 'major_fail' || getanswersstatus[m].status === 'fail') {
          control[i].fail = 'Failed'
          value.status = 'Failed'
          break
        }
      }
    }
    if (control[i].linkwith_control_status === 'Failed') {
      control[i].fail = 'Failed'
      value.status = 'Failed'
    }
  }

  return control
}

function clauselibraryfilterdetails (req, res) {
  var products = []
  if (req.body.filtereddata) {
    async.each(req.body.filtereddata, function (product, callback) {
      saveclauselibraryfilter(req, res, product, function (count) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(products)
      }
    })
  }
}

function saveclauselibraryfilter (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'savefilterdetails')
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('organizationID', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  dbConnector.callProcedure(request)
}

function getclauselibraryfilter (req, res) {
  var filter = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Organisationclause.getclauselibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getclauselibraryfilter')
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('organizationID', TYPES.VarChar, req.body.orgid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function clausecategories (req, res) {
  var filter = []
  var request = new Request('dbo.Organisationclauses', function (erro5, rowCount) {
    if (erro5) {
      console.log(erro5)
      res.status(500).json({ error: erro5 })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Organisationclause.clausecategories(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'clausecategories')

  dbConnector.callProcedure(request)
}

function policyMapping (req, res) {
  var filter = []
  var request = new Request('dbo.Organisationclauses', function (erro6, rowCount) {
    if (erro6) {
      console.log(erro6)
      res.status(500).json({ error: erro6 })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Organisationclause.policies_mapping(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'policies_mapping')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)

  dbConnector.callProcedure(request)
}

function clausePoliciesMapping (req, res) {
  var filter = []
  var request = new Request('dbo.Organisationclauses', function (erro7, rowCount) {
    if (erro7) {
      console.log(erro7)
      res.status(500).json({ error: erro7 })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Organisationclause.clause_policies_mapping(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'clause_policies_mapping')
  request.addParameter('id', TYPES.VarChar, req.body.clause_id)
  request.addParameter('clausecategory_id', TYPES.VarChar, req.body.id)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function cmdeleteanswer (req, res) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (erro8, rowCount) {
    if (erro8) {
      console.log(erro8)
      res.status(500).json({ error: erro8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.deleteddetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cmdeleteanswer')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('controlassessmentid', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Module', TYPES.Int, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('questions', TYPES.VarChar, req.body.questioncreateddate)

  dbConnector.callProcedure(request)
}
function cmcontrolassessmentsummaryfilter (req, res) {
  var products = []
  var where = ''
  where += 'A.organisationid=' + req.body.orgid

  if (req.body.role === 'control_owner') {
    where += ' and I.controlowner=' + req.body.userid
  }
  var tables = req.body.tables
  var query = ''
  var select = ''
  var i
  for (i in tables) {
    if (tables[i].type === 'risk') {
      query += 'LEFT join ' + tables[i].tbname + 'description ON A.' + tables[i].managerisk_field +
      '=' + tables[i].tbname + 'description.reference_id '
      select += ',' + tables[i].tbname + 'description.name as ' + tables[i].managerisk_field + 'name'
    }
  }
  var p
  for (p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }
  }

  if (req.body.filterdetails) {
    if (req.body.filterdetails.controlowner === true) {
      {
        query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN' +
        ' Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC' +
        ' on ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id' +
        ' LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
        'CAC.control_id=ODC.control_id'
        where += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      }
    }
  }
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      controlassessmentsummaryCount(req, res, where, select, query, function (count) {
        res.json([{ standards: products, count: count, perpage: req.session.perpage }])
        dbConnector.closeConnection(request.__connection)
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.orgrisks1(columns, 'controlassessmentsummary'))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlassessmentsummary')
  request.addParameter('pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('pagesize', TYPES.VarChar, req.session.perpage)
  if (req.body.searchcontrolassessment) {
    request.addParameter('Searchrisk', TYPES.VarChar, req.body.searchcontrolassessment)
  }

  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function controlassessmentsummaryCount (req, res, where, select, query, cb) {
  var record = []
  var request = new Request('dbo.Organisationclauses', function (erro9, rowCount) {
    if (erro9) {
      console.log(erro9)
      res.status(500).json({ error: erro9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new Organisationclause.controlassessmentsummaryCount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlassessmentsummaryCount')

  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  if (req.body.searchcontrolassessment) {
    request.addParameter('Searchrisk', TYPES.VarChar, req.body.searchcontrolassessment)
  }
  dbConnector.callProcedure(request)
}

function cmquerystatus (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (erro10, rowCount) {
    if (erro10) {
      console.log(erro10)
      res.status(500).json({ error: erro10 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.querystatus(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'querystatus')
  request.addParameter('list', TYPES.VarChar, req.body.querystatusids)
  dbConnector.callProcedure(request)
}
function cmaddQuery (req, res) {
  var details = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      cmmailsendtoAnswered(req, res)
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  console.log('req.body', req.body)
  request.addParameter('StatementType', TYPES.VarChar, 'add_query')
  request.addParameter('id', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('controlassessmentscheduleanswer_id', TYPES.Int, req.body.controlassessmentscheduleanswer_id)
  request.addParameter('question', TYPES.VarChar, req.body.question)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function cmmailsendtoAnswered (req, res) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'query_notification'
    var products = []
    var request = new Request('dbo.Controlassessments', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (products[1]) {
          var content = products[0].description
          content = content.replace('[question]', req.body.question_name)
          content = content.replace('[name]', products[1].firstname)
          Commontbfields.nodeMailerFun(products, content)
        } else {
          console.log('Message not sent')
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Controlassessment.getmoderatordetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.assignedto)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function cmlistQuery (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.list_query(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'list_query')
  request.addParameter('controlassessmentscheduleanswer_id', TYPES.Int, req.body.controlassessmentscheduleanswer_id)

  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function getthemedetails (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.getthemedetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getthemedetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function selectoverall (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'selectoverall')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('result_id', TYPES.VarChar, req.body.result_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('controlType', TYPES.VarChar, req.body.controlType)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  dbConnector.callProcedure(request)
}

function cmqueryAnswer (req, res) {
  var products = []
  var request = new Request('dbo.Organisationclauses', function (error4, rowCount) {
    if (error4) {
      console.log(error4)
      res.status(500).json({ error: error4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('StatementType', TYPES.VarChar, 'cmquery_answer')
  if (req.file) {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('filelink', TYPES.VarChar, req.file.originalname)
  }

  request.addParameter('answer', TYPES.VarChar, req.body.answer)
  request.addParameter('type', TYPES.VarChar, req.body.assessmenttype)
  request.addParameter('answered_by', TYPES.VarChar, req.session.user[0].id)

  dbConnector.callProcedure(request)
}

function compliancetype (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error5, rowCount) {
    if (error5) {
      console.log(error5)
      res.status(500).json({ error: error5 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.compliancetype(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'compliancetype')
  dbConnector.callProcedure(request)
}

function selectcompliancetype (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error6, rowCount) {
    if (error6) {
      console.log(error6)
      res.status(500).json({ error: error6 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.selectcompliancetype(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'selectcompliancetype')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('clausecategory', TYPES.Int, req.body.clausecategory)
  request.addParameter('subcatgory', TYPES.Int, req.body.subcatgory)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function selectcompliancedetail (req, res) {
  var details = []

  var request = new Request('dbo.Organisationclauses', function (error7, rowCount) {
    if (error7) {
      console.log(error7)
      res.status(500).json({ error: error7 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.selectcompliancedetail(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'selectcompliancedetail')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.complianceclauseid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function subprocess (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error8, rowCount) {
    if (error8) {
      console.log(error8)
      res.status(500).json({ error: error8 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.compliancetype(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'subprocess')
  dbConnector.callProcedure(request)
}

function getdrfile (req, res) {
  var details = []
  var request = new Request('dbo.Organisationclauses', function (error9, rowCount) {
    if (error9) {
      console.log(error9)
      res.status(500).json({ error: error9 })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Organisationclause.getdrfile(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getdrfile')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('drname', TYPES.VarChar, req.body.drname)
  dbConnector.callProcedure(request)
}

var controller = {
  allorgclause: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      searchfilter: req.body.searchfilter
    }
    allorgclause(req, res, details)
  },

  orgclausedetails: function (req, res) {
    orgclausedetails(req, res)
  },
  cmmodulecontrols: function (req, res) {
    cmmodulecontrols(req, res)
  },
  cmmappingelem: function (req, res) {
    cmmappingelem(req, res)
  },
  saveclausedetails: function (req, res) {
    saveclausedetails2(req, res)
  },

  cmassessmentcontrolfailedstatus: function (req, res) {
    cmassessmentcontrolfailedstatus(req, res)
  },

  cmadd_review_answer: function (req, res) {
    cmaddReviewAnswer(req, res, 'dbo.Organisationclauses', 'add_review_answer')
  },
  policiesadd_review_answer: function (req, res) {
    cmaddReviewAnswer(req, res, 'dbo.Policiesandprocedures', 'policiesadd_review_answer')
  },
  cmupdatecomment: function (req, res) {
    cmupdatecomment(req, res, 'dbo.Organisationclauses', 'updateComment')
  },
  policiesupdatecomment: function (req, res) {
    cmupdatecomment(req, res, 'dbo.Policiesandprocedures', 'policiesupdatecomment')
  },
  clauselibraryfilterdetails: function (req, res) {
    clauselibraryfilterdetails(req, res)
  },
  getclauselibraryfilter: function (req, res) {
    getclauselibraryfilter(req, res)
  },
  clausecategories: function (req, res) {
    clausecategories(req, res)
  },
  policies_mapping: function (req, res) {
    policyMapping(req, res)
  },
  clause_policies_mapping: function (req, res) {
    clausePoliciesMapping(req, res)
  },
  cmdeleteanswer: function (req, res) {
    cmdeleteanswer(req, res)
  },
  cmcontrolassessmentsummaryfilter: function (req, res) {
    cmcontrolassessmentsummaryfilter(req, res)
  },
  cmquerystatus: function (req, res) {
    cmquerystatus(req, res)
  },
  cmadd_query: function (req, res) {
    cmaddQuery(req, res)
  },
  cmlist_query: function (req, res) {
    cmlistQuery(req, res)
  },
  getthemedetails: function (req, res) {
    getthemedetails(req, res)
  },
  selectoverall: function (req, res) {
    selectoverall(req, res)
  },
  cmquery_answer: function (req, res) {
    cmqueryAnswer(req, res)
  },
  compliancetype: function (req, res) {
    compliancetype(req, res)
  },
  selectcompliancetype: function (req, res) {
    selectcompliancetype(req, res)
  },
  selectcompliancedetail: function (req, res) {
    selectcompliancedetail(req, res)
  },
  subprocess: function (req, res) {
    subprocess(req, res)
  },
  getdrfile: function (req, res) {
    getdrfile(req, res)
  }

}
module.exports = controller
