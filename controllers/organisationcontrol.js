var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var config = require('../config')
var Commontbfields = require('../controllers/commontbfields')
var Identity = require('../models/identity')
var Organisationcontrol = require('../models/organisationcontrol')
var recordcount = require('../models/recordcount')
var Bdocontrol = require('../models/bdocontrol')
var nodemailer = require('nodemailer')
var async = require('async')
function orgcontrols (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      insertintoorganisationrisk(req, res, products, details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Values(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.control_id)
  dbConnector.callProcedure(request)
}
function insertintoorganisationrisk (req, res, details, moreinfo) {
  var countername
  if (moreinfo.module == 'iso') {
    countername = 'Iso_managecontrol'
  } else if (moreinfo.module == 'compliance') {
    countername = 'cc_managecontrol'
  } else {
    countername = 'Managecontrol'
  }
  var prefix = moreinfo.prefix + '-' + config.bdocontrol_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, moreinfo.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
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
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolsoforg')
    request.addParameter('Controlid', TYPES.Int, moreinfo.control_id)
    request.addParameter('Orgid', TYPES.Int, moreinfo.org_id)
    request.addParameter('Languageid', TYPES.VarChar, moreinfo.language_id)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Description', TYPES.VarChar, details[0].description)
    request.addParameter('Title', TYPES.VarChar, details[0].title)
    request.addParameter('Objective_id', TYPES.VarChar, details[0].objective_id)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, moreinfo.module)
    request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
    dbConnector.callProcedure(request)
  })
}
function allorgcontrols (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Allorgcontrols')
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}

function allorgcontrolswithpagination (req, res, details, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.searchkey != '') {
        getRecordCount(req, res, details, spName, 'Search', function (count) { // calls for getting the row count
          res.json([{ controls: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, details, spName, 'Count', function (count) { // calls for getting the row count
          res.json([{ controls: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (details.module == 'cm_summary_of_deficiencies') {
      products.push(new Organisationcontrol.cm_summary_of_deficiencies(columns))
    } else {
      products.push(new Organisationcontrol.Orgcontrols(columns))
    }
  })

  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Paginationcontrols')
  request.addParameter('pagenumber', TYPES.VarChar, details.pageno)
  request.addParameter('pagesize', TYPES.VarChar, details.perpage)
  request.addParameter('sort', TYPES.VarChar, details.sort)
  request.addParameter('sorder', TYPES.VarChar, details.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, details.searchkey)
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, product, spName, statementName, cb) {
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
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchkey != '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('Module', TYPES.VarChar, product.module)
  dbConnector.callProcedure(request)
}
function mailtoriskowneraftervalidation (req, res, riskmoderator, title, proposed_user) {
  if (req.session.user[0].email_setting != 'no_email') {
    var identifier = 'NEW_CONTROL_APPROVED'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[control_title]', title)
        content = content.replace('[name]', products[1].firstname)
        var transporter = nodemailer.createTransport(config.smtp_setting)
        var mailOptions = {
          from: config.from_email, // sender address
          to: products[1].email, // list of receivers
          subject: products[0].subject, // Subject line
          html: content // html body
        }
        transporter.sendMail(mailOptions, function (error, info) {
          if (error) {
            console.log(error)
          } else {
            console.log('Message sent: ' + info)
          }
        })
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
function mailtoriskmoderatorforvalidation (req, res, riskmoderator, title, proposed_user) {
  var identifier = 'PROPOSED_CONTROL'
  var products = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var content = products[0].description
      content = content.replace('[proposed_user]', proposed_user)
      content = content.replace('[control_name]', title)
      content = content.replace('[name]', products[1].firstname)
      var transporter = nodemailer.createTransport(config.smtp_setting)
      var mailOptions = {
        from: config.from_email, // sender address
        to: products[1].email, // list of receivers
        subject: products[0].subject, // Subject line
        html: content // html body
      }
      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log(error)
        } else {
          console.log('Message sent sucessfully: ' + info)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Email(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('id', TYPES.VarChar, riskmoderator)
  dbConnector.callProcedure(request)
}
function addproactivecontrolBowtie (req, res, control_id) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err1, rowCount) {
    if (err1) {
      console.log(err1)
      res.status(500).json({ error: err1 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Driver_controls')
  request.addParameter('id', TYPES.Int, control_id)
  request.addParameter('driver_id', TYPES.Int, req.body.reactiveorproactive.driver)
  request.addParameter('Org_risk_id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}
function addreactivecontrolBowtie (req, res, control_id) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Consequence_controls')
  request.addParameter('id', TYPES.Int, control_id)
  request.addParameter('consequence_id', TYPES.Int, req.body.reactiveorproactive.consequence)
  request.addParameter('Org_risk_id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}
function addorgcontrol (req, res, details) {
  var countername = 'Managecontrol'
  var prefix = details.prefix + '-' + config.bdocontrol_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, details.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (req.body.reactiveorproactive) {
          if (req.body.reactiveorproactive.control_type == 'proactive') {
            addproactivecontrolBowtie(req, res, products[0].id)
          } else {
            addreactivecontrolBowtie(req, res, products[0].id)
          }
        } else {
          res.json(products)
        }
        if (req.body.control_rolestatus === false) {
          if (req.session.user[0].email_setting != 'no_email') {
            mailtoriskmoderatorforvalidation(req, res, req.body.riskmoderator, req.body.title, req.body.firstname)
          } else {
            console.log('email functionalty is disabled')
          }
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('orgid', TYPES.VarChar, details.org_id)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolsoforg')
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Objective_id', TYPES.VarChar, details.objective)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
    dbConnector.callProcedure(request)
  })
}
function updateorgcontrol (req, res, details, spName) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatecontrol')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Title', TYPES.VarChar, details.title)
  request.addParameter('Objective_id', TYPES.VarChar, details.objective)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('unarchive_control', TYPES.VarChar, req.body.unarchive_control)
  if (req.body.type == 'summary_of_deficiencies') {
    request.addParameter('control_deficiency_number', TYPES.VarChar, req.body.control_deficiency_number)
    request.addParameter('source_reference_number', TYPES.VarChar, req.body.source_reference_number)
    request.addParameter('control_number', TYPES.VarChar, req.body.control_number)
    request.addParameter('Orgid', TYPES.Int, req.body.org_id)

    request.addParameter('remediated_retested', TYPES.VarChar, req.body.remediated_retested)
    request.addParameter('period_control', TYPES.VarChar, req.body.period_control)
    request.addParameter('final_conclusion', TYPES.VarChar, req.body.final_conclusion)
    request.addParameter('specific_account', TYPES.VarChar, req.body.specific_account)
    request.addParameter('internal_control', TYPES.VarChar, req.body.internal_control)
    request.addParameter('business_process', TYPES.VarChar, req.body.business_process)
    request.addParameter('business_unit', TYPES.VarChar, req.body.business_unit)
    request.addParameter('identified_by_auditor', TYPES.VarChar, req.body.identified_by_auditor)
    request.addParameter('financial_c', TYPES.VarChar, req.body.financial_c)
    request.addParameter('financial_eo', TYPES.VarChar, req.body.financial_eo)
    request.addParameter('financial_ro', TYPES.VarChar, req.body.financial_ro)
    request.addParameter('financial_va', TYPES.VarChar, req.body.financial_va)
    request.addParameter('financial_pd', TYPES.VarChar, req.body.financial_pd)
    request.addParameter('audit_response', TYPES.VarChar, req.body.audit_response)
    request.addParameter('deficiency_relate', TYPES.VarChar, req.body.deficiency_relate)
    request.addParameter('likelihood_misstatement', TYPES.VarChar, req.body.likelihood_misstatement)
    request.addParameter('potential_misstatement', TYPES.VarChar, req.body.potential_misstatement)
    request.addParameter('magnitude_transactions', TYPES.VarChar, req.body.magnitude_transactions)
    request.addParameter('magnitude_transaction_annual', TYPES.VarChar, req.body.magnitude_transaction_annual)
    request.addParameter('document_the_factors', TYPES.VarChar, req.body.document_the_factors)
    request.addParameter('deficiency_important', TYPES.VarChar, req.body.deficiency_important)
    request.addParameter('document_rationale', TYPES.VarChar, req.body.document_rationale)
    request.addParameter('do_compensating', TYPES.VarChar, req.body.do_compensating)
    request.addParameter('description_of_compensating', TYPES.VarChar, req.body.description_of_compensating)
    request.addParameter('compensating_control', TYPES.VarChar, req.body.compensating_control)
    request.addParameter('testing_of_control', TYPES.VarChar, req.body.testing_of_control)
    request.addParameter('material_weakness', TYPES.VarChar, req.body.material_weakness)
    request.addParameter('competent_document_rationale', TYPES.VarChar, req.body.competent_document_rationale)
    request.addParameter('multiple_control_deficiencies', TYPES.VarChar, req.body.multiple_control_deficiencies)
    request.addParameter('aggregation_description', TYPES.VarChar, req.body.aggregation_description)
  }
  dbConnector.callProcedure(request)
}

function validate_control (req, res) {
  var products = []
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)

      mailtoriskowneraftervalidation(req, res, req.body.riskowner, req.body.reactive.control.title, req.body.firstname)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'validate_control')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
  if (req.body.reactive.consequence) {
    request.addParameter('consequence_id', TYPES.Int, req.body.reactive.consequence)
  }
  if (req.body.reactive.driver) {
    request.addParameter('driver_id', TYPES.Int, req.body.reactive.driver)
  }
  request.addParameter('Org_risk_id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  dbConnector.callProcedure(request)
}
function updateorgcontroldetails (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Controlownerid', TYPES.VarChar, req.body.controlownerid)
  request.addParameter('Controlownerid_2', TYPES.VarChar, req.body.controlownerid_2)
  request.addParameter('Controlownerid_3', TYPES.VarChar, req.body.controlownerid_3)
  request.addParameter('Controlownerid_4', TYPES.VarChar, req.body.controlownerid_4)
  request.addParameter('Controlownerid_5', TYPES.VarChar, req.body.controlownerid_5)
  request.addParameter('Type', TYPES.VarChar, req.body.type)
  request.addParameter('Frequency', TYPES.VarChar, req.body.frequency)
  request.addParameter('Controlassessmentfrequency', TYPES.VarChar, req.body.controlassessmentfrequency)

  if (statementName == 'cmupdateorgcontroldetails') {
    request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  } else {
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  }

  request.addParameter('accuracy', TYPES.VarChar, req.body.accuracy)
  request.addParameter('completeness', TYPES.VarChar, req.body.completeness)
  request.addParameter('cutoff', TYPES.VarChar, req.body.cutoff)
  request.addParameter('existence', TYPES.VarChar, req.body.existence)
  request.addParameter('presentation', TYPES.VarChar, req.body.presentation)
  request.addParameter('rights', TYPES.VarChar, req.body.rights)
  dbConnector.callProcedure(request)
}
function updatecontrollist (req, res, spName, statementName) {
  var products = []
  var myJsonString
  var request = new Request(spName, function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdocontrol.Updatecontrollist(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  if (statementName == 'cmupdatecontrollist') {
    request.addParameter('type', TYPES.VarChar, req.body.type)
  } else {
    request.addParameter('ctype', TYPES.VarChar, req.body.type)
  }

  dbConnector.callProcedure(request)
}
function addorgcontrolfromreview (req, res) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Organisationcontrol', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'addorgcontrolfromreview')
  request.addParameter('orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('Description', TYPES.VarChar, req.body.description)
  request.addParameter('Title', TYPES.VarChar, req.body.title)
  request.addParameter('Objective_id', TYPES.VarChar, req.body.objective)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function riskslinkedwithcontrol (req, res) {
  var riskslinkedwithcontrols = []
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(riskslinkedwithcontrols)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    riskslinkedwithcontrols.push(new Bdocontrol.riskslinkedwithcontrol(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskslinkedwithcontrol')
  request.addParameter('Orgid', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.control_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function clauselinkedwithcontrol (req, res) {
  var clauselinkedwithcontrols = []
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(clauselinkedwithcontrols)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    clauselinkedwithcontrols.push(new Bdocontrol.clauselinkedwithcontrol(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'clauselinkedwithcontrol')
  request.addParameter('Orgid', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.control_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function modifycontroldetails (req, res) {
  var modifycontroldetail = []
  var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(modifycontroldetail)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    modifycontroldetail.push(new Organisationcontrol.modifycontroldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'modifycontroldetails')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.control_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function uploadorgcontrols (req, res, details, cb) {
  var count
  if (details['Control Title']) {
    var countername = 'Managecontrol'
    var prefix = req.body.prefix + '-' + config.bdocontrol_prefix
    Commontbfields.counteridorganisation(req, res, countername, prefix, req.body.orgid, function (count2) {
      var counter = count2[0]
      var referenceno = count2[1]
      var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
      var ip = req.session.ipaddress
      var request = new Request('dbo.Organisationcontrol', function (err, rowCount) {
        if (err) {
          console.log(err)
          res.status(500).json({ error: err })
          count = 0
          return cb(count)
        } else {
          dbConnector.closeConnection(request.__connection)
          count = 1
          return cb(count)
        }
      })
      request.on('row', function (columns) {
        // This is intentional
      })

      request.addParameter('Name', TYPES.VarChar, countername)
      request.addParameter('Referenceno', TYPES.VarChar, referenceno)
      request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
      request.addParameter('Referencecount', TYPES.VarChar, counter)
      request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolsoforg')
      request.addParameter('Description', TYPES.VarChar, details['Control Description'])
      request.addParameter('Title', TYPES.VarChar, details['Control Title'])
      request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
      dbConnector.callProcedure(request)
    })
  } else {
    count = 0
    return cb(count)
  }
}
function uploadorgconsequence (req, res, details, cb) {
  var count
  if (details.Consequence) {
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationcontrol', function (err7, rowCount) {
      if (err7) {
        console.log(err7)
        res.status(500).json({ error: err7 })
        count = 0
        return cb(count)
      } else {
        dbConnector.closeConnection(request.__connection)
        count = 1
        return cb(count)
      }
    })
    request.on('row', function (columns) {
      // This is intentional
    })
    request.addParameter('StatementType', TYPES.VarChar, 'uploadorgconsequence')
    request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
    request.addParameter('Description', TYPES.VarChar, details.Impact)
    request.addParameter('Title', TYPES.VarChar, details.Consequence)
    request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}

function uploadorgdriver (req, res, details, cb) {
  var count
  if (details['Risk Drivers']) {
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationcontrol', function (err8, rowCount) {
      if (err8) {
        console.log(err8)
        res.status(500).json({ error: err8 })
        count = 0
        return cb(count)
      } else {
        dbConnector.closeConnection(request.__connection)
        count = 1
        return cb(count)
      }
    })
    request.on('row', function (columns) {
      // This is intentional
    })
    request.addParameter('StatementType', TYPES.VarChar, 'uploadorgdriver')
    request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
    request.addParameter('Description', TYPES.VarChar, details['Caused by'])
    request.addParameter('Title', TYPES.VarChar, details['Risk Drivers'])
    request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}
var controller = {
  orgcontrols: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      control_id: req.body.control_id,
      language_id: req.body.language_id,
      prefix: req.body.prefix,
      module: req.body.module

    }
    orgcontrols(req, res, details)
  },
  addorgcontrol: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      description: req.body.description,
      title: req.body.title,
      objective: req.body.objective,
      languageid: req.body.languageid,
      prefix: req.body.prefix

    }
    addorgcontrol(req, res, details)
  },
  allorgcontrols: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      module: req.body.module
    }
    allorgcontrols(req, res, details)
  },
  allorgcontrolswithpagination: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }

    allorgcontrolswithpagination(req, res, details, 'dbo.Organisationcontrol')
  },
  allcomplianceorgcontrols: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }
    allorgcontrolswithpagination(req, res, details, 'dbo.CMorganisationcontrol')
  },
  updateorgcontrol: function (req, res) {
    var details = {
      id: req.params.id,
      title: req.body.title,
      description: req.body.description,
      objective: req.body.objective
    }

    updateorgcontrol(req, res, details, 'dbo.Organisationcontrol')
  },
  ccupdateorgcontrol: function (req, res) {
    var details = {
      id: req.params.id,
      title: req.body.title,
      description: req.body.description,
      objective: req.body.objective
    }
    updateorgcontrol(req, res, details, 'dbo.CMorganisationcontrol')
  },
  updateorgcontroldetails: function (req, res) {
    updateorgcontroldetails(req, res, 'dbo.Organisationcontrol', 'Controldetailsupdate')
  },
  cmupdateorgcontroldetails: function (req, res) {
    updateorgcontroldetails(req, res, 'dbo.Controlassessmentclause', 'cmupdateorgcontroldetails')
  },
  updatecontrollist: function (req, res) {
    updatecontrollist(req, res, 'dbo.Organisationcontrol', 'detailsofcontrolid')
  },
  cmupdatecontrollist: function (req, res) {
    updatecontrollist(req, res, 'dbo.Controlassessmentclause', 'cmupdatecontrollist')
  },
  addorgcontrolfromreview: function (req, res) {
    addorgcontrolfromreview(req, res)
  },
  riskslinkedwithcontrol: function (req, res) {
    riskslinkedwithcontrol(req, res)
  },
  clauselinkedwithcontrol: function (req, res) {
    clauselinkedwithcontrol(req, res)
  },
  modifycontroldetails: function (req, res) {
    modifycontroldetails(req, res)
  },
  validate_control: function (req, res) {
    validate_control(req, res)
  },
  uploadorgcontrols: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0

    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadorgcontrols(req, res, eachresult, function (count) {
        originalcount = originalcount + count
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('err', err)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        var fs = require('fs')
        fs.unlink('./uploads/' + req.file.filename, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted riskreport')
        })
      }
    })
  },
  uploadorgconsequence: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0
    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadorgconsequence(req, res, eachresult, function (count) {
        originalcount = originalcount + count
        callback()
      })
    }, function (erro2) {
      if (erro2) {
        console.log('err', erro2)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        var fs = require('fs')
        fs.unlink('./uploads/' + req.file.filename, function (error2) {
          if (error2) {
            throw error2
          }
          console.log('Deleted riskreport')
        })
      }
    })
  },
  uploadorgdriver: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0

    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadorgdriver(req, res, eachresult, function (count) {
        originalcount = originalcount + count
        callback()
      })
    }, function (erro3) {
      if (erro3) {
        console.log('err', erro3)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        var fs = require('fs')
        fs.unlink('./uploads/' + req.file.filename, function (error4) {
          if (error4) {
            throw error4
          }
          console.log('Deleted riskreport')
        })
      }
    })
  }

}
module.exports = controller
