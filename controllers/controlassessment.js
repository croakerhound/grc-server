var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Controlassessment = require('../models/controlassessment')
var Identity = require('../models/identity')
var Email = require('../models/email')
var nodemailer = require('nodemailer')
var User = require('../models/user')
var config = require('../config')
var forEach = require('async-foreach').forEach
var async = require('async')
var Organisationcontrol = require('../models/organisationcontrol')
var Commonfile = require('../controllers/commontbfields')
var Dashboard = require('../models/dashboard')
var btoa = require('btoa')
var Organisationclause = require('../models/organisationclause')
function addresponse (req, res, details, controlassessmentid) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Addresponse')
  request.addParameter('id', TYPES.Int, controlassessmentid)
  request.addParameter('response', TYPES.VarChar, response)
  request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function updateresponse (req, res, details, controlassessmentid) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }

  var request = new Request('dbo.Controlassessments', function (error4, rowCount) {
    if (error4) {
      console.log(error4)
      res.status(500).json({ error: error4 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Updateresponse')
  request.addParameter('controlassessmentid', TYPES.Int, controlassessmentid)
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('response', TYPES.VarChar, response)
  request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function addcontrolassessment (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        addresponse(req, res, details.rating[j], products[0].id)
      }
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('controlid', TYPES.Int, details.controlid)
  request.addParameter('organisation_id', TYPES.Int, details.orgid)
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  request.addParameter('importance', TYPES.VarChar, details.addquestion.importance.name)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function deletequestion (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        addresponse(req, res, details.rating[j], products[0].id)
      }
      req.body.failed = true
      scoreflipbacktors(req, res)
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Deletequestion')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}
function updatecontrolassessment (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        updateresponse(req, res, details.rating[j], details.id)
      }
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  request.addParameter('importance', TYPES.VarChar, details.addquestion.importance.name)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function selectallcontrolassessment (req, res, details) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Questions(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'SelectAll')
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function controlassessmentsummaryfilter (req, res) {
  var products = []
  var where = ''
  where += 'A.organisationid=' + req.body.orgid
  if (req.body.role === 'risk_owner') {
    where += ' and A.riskowner=' + req.body.userid
  }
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
  if (req.body.controlownerfailed === true) {
    where += "AND A.result='fail'"
  }
  if (req.body.filterdetails) {
    if (req.body.filterdetails.riskmoderator === true) {
      where += 'AND A.riskmoderator=' + req.body.riskownerid
    }
    if (req.body.filterdetails.riskowner === true) {
      where += 'AND A.riskowner=' + req.body.riskownerid
    }
    if (req.body.filterdetails.controlowner === true) {
      if (req.body.module === 'iso') {
        query += 'LEFT JOIN ISO_Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN' +
        ' ISO_Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id ' +
        'LEFT JOIN ISO_Org_driver_controls ODC' +
        ' on ODC.org_risk_id=D.id LEFT JOIN ISO_Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id' +
        ' LEFT JOIN ISO_Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN ISO_Controlassessment CAC on ' +
        'CAC.control_id=ODC.control_id'
        where += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      } else {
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
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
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
    products.push(new Organisationclause.orgrisks1(columns, 'assessment'))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlassessmentsummary')
  request.addParameter('pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('pagesize', TYPES.VarChar, req.session.perpage)
  if (req.body.searchcontrolassessment) {
    request.addParameter('Searchrisk', TYPES.VarChar, req.body.searchcontrolassessment)
  }
  request.addParameter('sort', TYPES.VarChar, req.body.sort)
  request.addParameter('sorder', TYPES.VarChar, req.body.sorder)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function controlassessmentsummarySave (req, res, spName, statementName) {
  var products = []
  if (req.body.filtereddata) {
    async.each(req.body.filtereddata, function (product, callback) {
      savecontrolassessmentsummaryfilter(req, res, product, spName, statementName, function (count) {
        products = count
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

function savecontrolassessmentsummaryfilter (req, res, product, spName, statementName, cb) {
  var filter = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(filter)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Dashboard.getrisklibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  if (spName === 'dbo.Risklibrary') {
    request.addParameter('organizationID', TYPES.VarChar, req.session.user[0].organisation_id)
  }
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  if (spName === 'dbo.Managerisk' && statementName === 'savefilterdetails') {
    request.addParameter('businesscontinuity', TYPES.VarChar, req.body.businesscontinuity)
  }
  dbConnector.callProcedure(request)
}

function controlassessmentsummaryCount (req, res, where, select, query, cb) {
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
    record.push(new Controlassessment.controlassessmentsummaryCount(columns))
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
function responsedetails (req, res, details) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (erro3, rowCount) {
    if (erro3) {
      console.log(erro3)
      res.status(500).json({ error: erro3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Response(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Responsedetails')
  request.addParameter('id', TYPES.VarChar, details.id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function querystatus (req, res, details) {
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
    products.push(new Controlassessment.querystatus(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'querystatus')
  request.addParameter('list', TYPES.VarChar, req.body.querystatusids)
  dbConnector.callProcedure(request)
}
function addschedule (req, res, details) {
  var products = []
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
  var isodate = year + '-' + month + '-' + dt
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      if (details.startson == isodate) {
        if (req.body.module === 'soc_reporting') {
          sendMailimmediate(req, res, 'SOC_CNTRL_ASSMENT')
        } else {
          sendMailimmediate(req, res, 'CNTRL_ASSMENT')
        }
      }
      dbConnector.closeConnection(request.__connection)
    }
  })

  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'Insertschedule')
  request.addParameter('id', TYPES.Int, details.controlassessmentid)
  request.addParameter('organisation_id', TYPES.Int, details.organisation_id)
  request.addParameter('repeatsnum', TYPES.Int, details.repeatsnum)
  if (details.occurances) {
    request.addParameter('occurances', TYPES.VarChar, details.occurances)
  }
  request.addParameter('repeatfrequency', TYPES.VarChar, details.repeatfrequency)
  request.addParameter('repeatsby', TYPES.VarChar, details.repeatsby)
  request.addParameter('ends', TYPES.VarChar, details.ends)
  request.addParameter('startson', TYPES.VarChar, details.startson)
  request.addParameter('endson', TYPES.VarChar, details.endson)
  request.addParameter('openfor', TYPES.VarChar, details.openfor)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, details.type)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}

function selectcontrolassessmentschedule (req, res, details, spName, statementName) {
  var products = []
  var request = new Request(spName, function (erro1, rowCount) {
    if (erro1) {
      console.log(erro1)
      res.status(500).json({ error: erro1 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.schedule(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  if (statementName === 'Selectschedule') {
    request.addParameter('Module', TYPES.VarChar, req.body.module)
  }
  request.addParameter('type', TYPES.VarChar, req.body.type)

  dbConnector.callProcedure(request)
}
function getemailid (req, res, product) {
  var details = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      addassessmentstatus(req, res, details, product, product.question)
    }
  })
  request.on('row', function (columns) {
    details.push(new User.Issuemailtouser(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getemail')
  request.addParameter('id', TYPES.VarChar, product.assignedto)
  dbConnector.callProcedure(request)
}

function sendMail (req, res, details, product, question, detailsnew) {
  var email = details[0].email
  var name = details[0].firstname
  if (req.body.ctype === 'soc_reporting') {
    var identifier = 'SOC_ISSUE_CNTRL_ASSMENT'
  } else {
    identifier = 'ISSUE_CNTRL_ASSMENT'
  }

  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.session.user[0].email_setting !== 'no_email') {
        cntrlassmentMail(req, res, email, products[0].description, products[0].subject, name, details, question, product.referenceno)
      } else {
        console.log('email functionalty is disabled')
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('newstartdate', TYPES.VarChar, detailsnew[0].startsondatenew)
  request.addParameter('controlassessmentscheduleid', TYPES.VarChar, detailsnew[0].controlassessmentscheduleid)
  request.addParameter('controlassessmentid', TYPES.VarChar, detailsnew[0].controlassessmentid)
  var ip = req.session.ipaddress
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('oldstartsondate', TYPES.VarChar, detailsnew[0].oldstartsondate)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}

function cntrlassmentMail (req, res, email, description, subject, name, details, question, referenceno) {
  var content = description
  content = content.replace('[question]', question)
  content = content.replace('[name]', name)
  content = content.replace('[control_ref]', referenceno)
  if (req.body.controltype === 'soc_tests') {
    content = content.replace('[entity_id]', req.body.entity_id)
    content = content.replace('[process_name]', req.body.process_name)
  }
  var transporter = nodemailer.createTransport(config.smtp_setting)
  var mailOptions = {
    from: config.from_email, // sender address
    to: email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error)
      console.log('Message sent: ' + 'error')
    } else {
      console.log('Message sent: ' + 'success')
    }
  })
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
    products.push(new Controlassessment.getmoderatordetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('id', TYPES.VarChar, req.body.assignedto)
  dbConnector.callProcedure(request)
}

function cntrlassmentMailimmediate (req, res, products) {
  var content = products[0].description
  content = content.replace('[question]', req.body.question)
  content = content.replace('[name]', products[1].firstname)
  content = content.replace('[control_ref]', req.body.referenceno)
  content = content.replace('[openfor]', req.body.openfor)
  if (req.body.entity_id) {
    content = content.replace('[entity_id]', req.body.entity_id)
  }
  Commonfile.nodeMailerFun(products, content)
}
function addassessmentstatus (req, res, details, product, question) {
  var products = []
  var detailsnew = []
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
  var isodate = year + '-' + month + '-' + dt
  var ip = req.session.ipaddress
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      sendMail(req, res, details, product, question, detailsnew)
    }
  })
  request.on('row', function (columns) {
    detailsnew.push(new Controlassessment.changestartdate(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insertassessmentstatus')
  request.addParameter('organisation_id', TYPES.Int, product.orgid)
  request.addParameter('controlassessmentid', TYPES.Int, product.controlassessmentid)
  request.addParameter('Createdby', TYPES.VarChar, product.createdby)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, product.type)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}
function selectcontrolresult (req, res, details) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      Scheduledanswers(req, res, details, function (answers) {
        res.json([{ scheduleresult: products, answers: answers }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Scheduleresult(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Scheduleresult')
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function answeredornot (req, res, details) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Answeredornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Answeredornot')
  request.addParameter('controlassessmentid', TYPES.VarChar, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function Scheduledanswers (req, res, details, cb) {
  var record = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Controlassessment.Scheduledanswers(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Scheduledanswers')
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function mailsendtoriskownerwhencontrolfail (req, res, riskownerdetails, controltitle, orgRiskId, identifier, cb) {
  var products = []
  if (req.session.user[0].email_setting !== 'no_email') {
    var request = new Request('dbo.Controlassessments', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (products[1]) {
          var content = products[0].description
          content = content.replace('[control_name]', controltitle)
          content = content.replace('[name]', products[1].firstname)
          content = content.replace('[reference_number]', req.body.control_referenceno)
          if (req.body.controlid) {
            content = content.replace('[control_id]', decode(req.body.controlid, 'GTYR997FFDG', 'MNH887JGT'))
          }
          if (req.body.ctype) {
            content = content.replace('[control_type]', decode(req.body.ctype, 'GTYR997FFDG', 'MNH887JGT'))
          }
          if (identifier === 'control_passed') {
            content = content.replace('[user_name]', req.session.user[0].firstname)
            content = content.replace('[ref_no]', req.body.control_referenceno)
          }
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
              return cb(error)
            } else {
              console.log('Message sent: ' + info)
              return cb(info)
            }
          })
        } else {
          return cb([])
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Controlassessment.getmoderatordetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskownerdetails.riskowner)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
    return cb([])
  }
}
function addReviewAnswer (req, res, spName) {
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
      if (details[0].identifier === 'pass') {
        if (details[1].questioncreateddate == details[1].datenew) {
          if (spName === 'dbo.Controlassessments') {
            req.body.ctype = req.body.type
          }

          scoreflipbacktors(req, res)
        }
      }
      if (details[0].identifier === 'fail' || details[0].identifier === 'minor_fail' || details[0].identifier === 'major_fail') {
        if (details[1].questioncreateddate == details[1].datenew) {
          reviewflipback(req, res, spName)
        }
      }
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.add_review_answer(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'add_review_answer')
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
function addQuery (req, res) {
  var details = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      mailsendtoAnswered(req, res)
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'add_query')
  request.addParameter('id', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('controlassessmentscheduleanswer_id', TYPES.Int, req.body.controlassessmentscheduleanswer_id)
  request.addParameter('question', TYPES.VarChar, req.body.question)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function mailsendtoAnswered (req, res) {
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
function listQuery (req, res) {
  var details = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.list_query(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'list_query')
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('controlassessmentscheduleanswer_id', TYPES.Int, req.body.controlassessmentscheduleanswer_id)
  dbConnector.callProcedure(request)
}
function deletereactive (req, res, details) {
  var products = []
  var i
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      req.body.array_oforg_risk_id = []
      req.body.risk = []
      req.body.array_oforg_risk_id.push(req.body.org_risk_id)
      req.body.risk.push({
        id: req.body.id,
        org_risk_id: req.body.org_risk_id
      })
      Commonfile.flipback(req, res, function (result) {
        for (i in result) {
          flipingscore(req, res, result[i])
        }
      })
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Deletereactive')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('TableName', TYPES.VarChar, details.tablename)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function scoreflipbacktors (req, res) {
  var i
  var details = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      req.body.array_oforg_risk_id = []
      req.body.risk = []
      for (i in details) {
        req.body.array_oforg_risk_id.push(details[i].org_risk_id)
        req.body.risk.push({
          id: details[i].id,
          org_risk_id: details[i].org_risk_id,
          type: details[i].type
        })
      }
      Commonfile.flipback(req, res, function (result2) {
        for (i in result2) {
          flipingscore(req, res, result2[i])
        }
      })
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.scoreflipbacktors(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'scoreflipbacktors')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.ctype)
  request.addParameter('Controlid', TYPES.VarChar, req.body.controlid)
  dbConnector.callProcedure(request)
}
function flipingscore (req, res, result) {
  var request = new Request('dbo.Controlassessments', function (error8, rowCount) {
    if (error8) {
      console.log(error8)
      res.status(500).json({ error: error8 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'flipingscore')
  request.addParameter('status', TYPES.VarChar, result.status)
  request.addParameter('failed', TYPES.VarChar, req.body.failed)
  request.addParameter('type', TYPES.VarChar, result.type)
  request.addParameter('organisaton_risk_id', TYPES.Int, result.org_risk_id)
  request.addParameter('id', TYPES.VarChar, result.id)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function addscheduledanswer (req, res, spName, statementName) {
  var details = []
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
  var isodate = year + '-' + month + '-' + dt
  var ip = req.session.ipaddress
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details[1].name == 'Fail' || details[1].name == 'Minor fail' || details[1].name == 'Major fail') {
        forEach(details, function (data, index, arr) {
          var done = this.async();
          (function addItem (data3) {
            if (data3.riskowner) {
              mailsendtoriskownerwhencontrolfail(req, res, data3, req.body.title, req.body.orgid, 'control_fail', function (count) {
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
      } else if (details[1].name === 'Pass') {
        scoreflipbacktors(req, res)
        if (req.body.notifications === true) {
          forEach(details, function (data, index, arr) {
            var done = this.async();
            (function addItem (data4) {
              if (data4.riskowner) {
                mailsendtoriskownerwhencontrolfail(req, res, data4, req.body.title, req.body.orgid, 'control_passed', function (count2) {
                  if (count2) {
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
        }
      }
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('type', TYPES.VarChar, req.body.question_type)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('responsen', TYPES.Int, req.body.response)
  request.addParameter('riskid', TYPES.Int, req.body.riskid)
  request.addParameter('questioncreateddate', TYPES.VarChar, req.body.questiondate)
  request.addParameter('url', TYPES.VarChar, req.body.url)
  request.addParameter('filename', TYPES.VarChar, req.body.filename)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Controlid', TYPES.VarChar, req.body.controlid)
  request.addParameter('filelink', TYPES.VarChar, req.body.filelink)
  request.addParameter('secondlink', TYPES.VarChar, req.body.secondlink)
  request.addParameter('thirdlink', TYPES.VarChar, req.body.thirdlink)
  request.addParameter('commentanswer', TYPES.VarChar, req.body.commentanswer)
  request.addParameter('emaillnotification', TYPES.VarChar, req.body.notifications)
  if (statementName === 'ermtestaddscheduledanswer') {
    request.addParameter('controltype', TYPES.VarChar, req.body.type)
  } else {
    request.addParameter('Module', TYPES.VarChar, req.body.module)
  }

  request.addParameter('question', TYPES.VarChar, req.body.question)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}
function reviewflipback (req, res, spName) {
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
  var isodate = year + '-' + month + '-' + dt
  var request = new Request('dbo.Controlassessments', function (error5, rowCount) {
    if (error5) {
      console.log(error5)
      res.status(500).json({ error: error5 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'reviewflipback')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Controlid', TYPES.VarChar, req.body.controlid)
  if (spName === 'dbo.Organisationclauses') {
    request.addParameter('type', TYPES.VarChar, req.body.ctype)
  } else {
    request.addParameter('type', TYPES.VarChar, req.body.type)
  }
  dbConnector.callProcedure(request)
}
function actiondetails (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      getactiondetails(req, res, function (actiondetails2) { // calls for getting the row count
        res.json([{ Treatment: products, Actiondetails: actiondetails2 }])
      })
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Risktreat(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Actiondetails')
  dbConnector.callProcedure(request)
}

function getactiondetails (req, res, cb) {
  var record = []
  var request = new Request('dbo.Controlassessments', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Controlassessment.Getactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectaction')
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function saveactiondetails (req, res, eachTreatment, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if ((!eachTreatment.actionid) && (eachTreatment.validatedby.id)) {
        mailtovalidatedByUser(req, res, eachTreatment.validatedby.id)
      }
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Saveactiondetails')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('treatment', TYPES.Int, eachTreatment.treatment.id)
  request.addParameter('treatmentplan', TYPES.VarChar, eachTreatment.treatmentplan)
  request.addParameter('treatment_comment', TYPES.VarChar, eachTreatment.treatment_comment)
  request.addParameter('treatmentplan_monitor', TYPES.VarChar, eachTreatment.treatmentplan_monitor)
  request.addParameter('assignedto', TYPES.Int, eachTreatment.assignedto.id)
  request.addParameter('validatedby', TYPES.Int, eachTreatment.validatedby.id)
  request.addParameter('timeline', TYPES.VarChar, eachTreatment.startondate)
  request.addParameter('cost', TYPES.Int, eachTreatment.cost)
  request.addParameter('actionid', TYPES.Int, eachTreatment.actionid)
  request.addParameter('Module', TYPES.Int, eachTreatment.module)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function decode (str, salt1, salt2) {
  var res1 = salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}
function mailtovalidatedByUser (req, res, riskmoderator) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'VALIDATE_TREATMENT'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[name]', products[1].firstname)
        content = content.replace('[risk_ref]', req.body.riskdetails.referenceno)
        content = content.replace('[risk_title]', req.body.riskdetails.title)

        content = content.replace('[risk_id]', decode(req.body.id, 'GTYR997FFDG', 'MNH887JGT'))
        var transporter = nodemailer.createTransport(config.smtp_setting)
        var mailOptions = {
          from: config.from_email, // sender address
          to: products[1].email, // list of receivers
          // to: 'tom@amt.in',// list of receivers
          subject: products[0].subject, // Subject line
          html: content // html body
        }
        transporter.sendMail(mailOptions, function (error3, info) {
          if (error3) {
            console.log(error3)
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
function updatecomment (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updateComment')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function updateanswerfilepath (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('url', TYPES.VarChar, req.file.originalname)
  request.addParameter('id', TYPES.Int, req.body.id)
  if (statementName === 'cmupdateanswerfilepath') {
    request.addParameter('controltype', TYPES.VarChar, req.body.type)
  }
  dbConnector.callProcedure(request)
}
function scoreevaluationdetails (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Evaluationdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Scoreevaluationdetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function validatedetails (req, res) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      mailtoActionowner(req, res, req.body.assignedto.id, req.body.risk_reference_number)
      if (req.body.riskownerid) {
        mailtoActionowner(req, res, req.body.riskownerid, req.body.risk_reference_number)
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Validatedetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('validate', TYPES.VarChar, req.body.validate)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('actionid', TYPES.Int, req.body.actionid)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  if (req.body.treatment) {
    request.addParameter('treatment', TYPES.Int, req.body.treatment.id)
  }
  request.addParameter('treatmentplan', TYPES.VarChar, req.body.treatmentplan)
  request.addParameter('treatmentplan_monitor', TYPES.VarChar, req.body.treatmentplan_monitor)
  request.addParameter('assignedto', TYPES.Int, req.body.assignedto.id)
  request.addParameter('validatedby', TYPES.Int, req.body.validatedby.id)
  request.addParameter('timeline', TYPES.VarChar, req.body.startondate)
  request.addParameter('cost', TYPES.Int, req.body.cost)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function mailtoActionowner (req, res, assignedto, riskReferenceNumber) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'RISK_TREATMENT_VALIDATION'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[risk_id]', decode(req.body.id, 'GTYR997FFDG', 'MNH887JGT'))
        content = content.replace('[name]', products[1].firstname)
        content = content.replace('[ref_no]', riskReferenceNumber)
        content = content.replace('[risk_title]', req.body.risktitle)
        var transporter = nodemailer.createTransport(config.smtp_setting)
        var mailOptions = {
          from: config.from_email, // sender address
          to: products[1].email, // list of receivers
          subject: products[0].subject, // Subject line
          html: content // html body
        }
        transporter.sendMail(mailOptions, function (error1, info) {
          if (error1) {
            console.log(error1)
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
    request.addParameter('id', TYPES.VarChar, assignedto)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function controldata (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (erro8, rowCount) {
    if (erro8) {
      console.log(erro8)
      res.status(500).json({ error: erro8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.controldata(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Controldata')
  request.addParameter('controlid', TYPES.Int, req.body.controlid)
  request.addParameter('id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('ctype', TYPES.VarChar, req.body.ctype)
  dbConnector.callProcedure(request)
}

function deleteresponse (req, res, spName) {
  var products = []
  var request = new Request(spName, function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Deleteresponse')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('controlassessmentid', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function deleteanswer (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      if (products[0].questioncreateddate == products[0].datenew) {
        req.body.failed = true
        req.body.ctype = req.body.type
        scoreflipbacktors(req, res)
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.deleteddetails(columns))
  })

  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'Deleteanswer')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('controlassessmentid', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Module', TYPES.Int, req.body.module)
  request.addParameter('questions', TYPES.VarChar, req.body.questioncreateddate)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function startdateRevision (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.startdate_revision(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('controlassessmentschedule_id', TYPES.Int, req.body.controlassessmentschedule_id)
  if (statementName === 'startdate_revision') {
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    request.addParameter('type', TYPES.VarChar, req.body.type)
  } else {
    request.addParameter('controltype', TYPES.VarChar, req.body.type)
  }

  dbConnector.callProcedure(request)
}

function queryAnswer (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('StatementType', TYPES.VarChar, 'query_answer')
  if (req.file) {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('filelink', TYPES.VarChar, req.file.originalname)
  }
  request.addParameter('answer', TYPES.VarChar, req.body.answer)
  request.addParameter('answered_by', TYPES.VarChar, req.session.user[0].id)
  dbConnector.callProcedure(request)
}
function reportActiondetails (req, res) {
  var products = []

  var request = new Request('dbo.Controlassessments', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.report_actiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Actiondetails')
  dbConnector.callProcedure(request)
}
function deleteaction (req, res) {
  var products = []
  var request = new Request('dbo.Controlassessments', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deleteaction')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function getControlAssessmentSummaryFilter (req, res, statementName) {
  var filter = []

  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Dashboard.getrisklibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  if (statementName === 'getAssessmentFilter') {
    request.addParameter('businesscontinuity', TYPES.VarChar, req.body.businesscontinuity)
  }
  dbConnector.callProcedure(request)
}
function scheduledanswerspending (req, res, details) {
  var record = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ answers: record }])
    }
  })
  request.on('row', function (columns) {
    record.push(new Controlassessment.scheduledanswerspending(columns))
  })

  if (req.body.ermassessmentids == '') {
    req.body.ermassessmentids = [0]
  }
  if (req.body.ccassessmentids == '') {
    req.body.ccassessmentids = [0]
  }

  request.addParameter('StatementType', TYPES.VarChar, 'scheduledanswerspending')
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('ermassessmentids', TYPES.VarChar, (req.body.ermassessmentids).toString())
  request.addParameter('ccassessmentids', TYPES.VarChar, (req.body.ccassessmentids).toString())
  dbConnector.callProcedure(request)
}
function scheduledanswerspendingtest (req, res, details) {
  var record = []
  var request = new Request('dbo.Controlassessments', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ answers: record }])
    }
  })
  request.on('row', function (columns) {
    record.push(new Controlassessment.scheduledanswerspending(columns))
  })
  if (req.body.assessmentids == '') {
    req.body.assessmentids = [0]
  }
  request.addParameter('StatementType', TYPES.VarChar, 'scheduledanswerspendingtest')
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('assessmentids', TYPES.VarChar, (req.body.assessmentids).toString())

  dbConnector.callProcedure(request)
}
var controller = {
  addcontrolassessment: function (req, res) {
    var details = {
      addquestion: req.body.addquestion,
      controlid: req.body.controlid,
      orgid: req.body.orgid,
      id: req.body.id,
      rating: req.body.rating
    }
    if (details.id == '') {
      addcontrolassessment(req, res, details)
    } else {
      updatecontrolassessment(req, res, details)
    }
  },
  deletequestion: function (req, res) {
    var details = {
      id: req.body.id

    }
    deletequestion(req, res, details)
  },
  deleteresponse: function (req, res) {
    deleteresponse(req, res, 'dbo.Controlassessments')
  },
  cmdeleteresponse: function (req, res) {
    deleteresponse(req, res, 'dbo.Organisationclauses')
  },
  selectallcontrolassessment: function (req, res) {
    var details = {
      controlid: req.body.controlid,
      orgid: req.body.orgid

    }
    if (req.body.schedule) {
      selectcontrolassessmentschedule(req, res, details, 'dbo.Controlassessments', 'Selectschedule')
    } else if (req.body.result) {
      selectcontrolresult(req, res, details)
    } else {
      selectallcontrolassessment(req, res, details)
    }
  },
  cmselectcontrolassessmentschedule: function (req, res, details, spName, statementName) {
    selectcontrolassessmentschedule(req, res, details, spName, statementName)
  },
  controlassessmentsummaryfilter: function (req, res) {
    controlassessmentsummaryfilter(req, res)
  },
  controlassessmentsummary_save: function (req, res) {
    controlassessmentsummarySave(req, res, 'dbo.Managerisk', 'savecontrolassessmentsummaryfilter')
  },
  risklibraryfilterdetails: function (req, res) {
    controlassessmentsummarySave(req, res, 'dbo.Risklibrary', 'savefilterdetails')
  },
  SaveDashboardFilter: function (req, res) {
    controlassessmentsummarySave(req, res, 'dbo.Dashboard', 'savefilterdetails')
  },
  assessmentfilterdetails: function (req, res) {
    controlassessmentsummarySave(req, res, 'dbo.Managerisk', 'savefilterdetails')
  },
  addschedule: function (req, res) {
    var details = {
      controlassessmentid: req.body.controlassessmentid,
      organisation_id: req.body.orgid,
      repeatsnum: req.body.ipnumber,
      occurances: req.body.datenum,
      repeatfrequency: req.body.Frequency,
      repeatsby: req.body.Repeatsby,
      ends: req.body.ends,
      startson: req.body.startson,
      endson: req.body.endson,
      openfor: req.body.openfor,
      createdby: req.body.createdby,
      type: req.body.type
    }
    addschedule(req, res, details)
  },
  responsedetails: function (req, res) {
    if (req.body.questiondate) {
      addscheduledanswer(req, res, 'dbo.Controlassessments', 'Addscheduledanswer')
    } else {
      var details = {
        id: req.body.id
      }
      responsedetails(req, res, details)
    }
  },
  ermtestaddscheduledanswer: function (req, res) {
    addscheduledanswer(req, res, 'dbo.Controlassessmentclause', 'ermtestaddscheduledanswer')
  },
  issuenow: function (req, res) {
    var product = {
      assignedto: req.body.assignedto,
      orgid: req.body.orgid,
      senderemail: req.body.senderemail,
      createdby: req.body.createdby,
      controlassessmentid: req.body.controlassessmentid,
      type: req.body.type,
      question: req.body.question,
      referenceno: req.body.referenceno
    }
    getemailid(req, res, product)
  },
  actiondetails: function (req, res) {
    actiondetails(req, res)
  },
  saveactiondetails: function (req, res) {
    var result = []
    async.each(req.body.treatments, function (eachTreatment, callback) {
      saveactiondetails(req, res, eachTreatment, function (count) {
        result.push(count)
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(result)
      }
    })
  },
  updatecomment: function (req, res) {
    updatecomment(req, res)
  },
  updateanswerfilepath: function (req, res) {
    updateanswerfilepath(req, res, 'dbo.Controlassessments', 'updateanswerfilepath')
  },
  cmupdateanswerfilepath: function (req, res) {
    updateanswerfilepath(req, res, 'dbo.Controlassessmentclause', 'cmupdateanswerfilepath')
  },
  battleboxfilepath: function (req, res) {
    updateanswerfilepath(req, res, 'dbo.Battleboxdetails', 'battleboxfilepath')
  },
  scoreevaluationdetails: function (req, res) {
    scoreevaluationdetails(req, res)
  },
  validatedetails: function (req, res) {
    validatedetails(req, res)
  },
  controldata: function (req, res) {
    controldata(req, res)
  },
  deleteanswer: function (req, res) {
    deleteanswer(req, res)
  },
  startdate_revision: function (req, res) {
    startdateRevision(req, res, 'dbo.Controlassessments', 'startdate_revision')
  },
  cmstartdate_revision: function (req, res) {
    startdateRevision(req, res, 'dbo.Controlassessmentclause', 'cmstartdate_revision')
  },
  policiesstartdate_revision: function (req, res) {
    startdateRevision(req, res, 'dbo.Policiesandprocedures', 'cmstartdate_revision')
  },
  add_review_answer: function (req, res) {
    addReviewAnswer(req, res, 'dbo.Controlassessments')
  },
  cmtestadd_review_answer: function (req, res) {
    addReviewAnswer(req, res, 'dbo.Organisationclauses')
  },
  add_query: function (req, res) {
    addQuery(req, res)
  },
  list_query: function (req, res) {
    listQuery(req, res)
  },
  query_answer: function (req, res) {
    queryAnswer(req, res)
  },
  querystatus: function (req, res) {
    querystatus(req, res)
  },
  report_actiondetails: function (req, res) {
    reportActiondetails(req, res)
  },
  deleteaction: function (req, res) {
    deleteaction(req, res)
  },
  answeredornot: function (req, res) {
    answeredornot(req, res)
  },
  getControlAssessmentSummaryFilter: function (req, res) {
    getControlAssessmentSummaryFilter(req, res, 'getControlAssessmentSummaryFilter')
  },
  getAssessmentFilter: function (req, res) {
    getControlAssessmentSummaryFilter(req, res, 'getAssessmentFilter')
  },
  scheduledanswerspending: function (req, res) {
    scheduledanswerspending(req, res)
  },
  scheduledanswerspendingtest: function (req, res) {
    scheduledanswerspendingtest(req, res)
  },
  deletereactive: function (req, res) {
    var details = {
      id: req.body.reactive_id,
      tablename: req.body.tablename
    }
    deletereactive(req, res, details)
  },
  scoreflipbacktors: function (req, res) {
    scoreflipbacktors(req, res)
  },
  sendMailimmediate: function (req, res, identifier) {
    sendMailimmediate(req, res, identifier)
  },
  cntrlassmentMail: function (req, res, email, description, subject, name, details, question, referenceno) {
    cntrlassmentMail(req, res, email, description, subject, name, details, question, referenceno)
  }
}
module.exports = controller
