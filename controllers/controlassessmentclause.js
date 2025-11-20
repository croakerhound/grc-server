var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Bdorisk = require('../models/bdorisk')
var Identity = require('../models/identity')
var Organisationclause = require('../models/organisationclause')

var Controlassessment = require('../models/controlassessment')

var User = require('../models/user')
var ControlassessmentController = require('../controllers/controlassessment')
function manageclausemappingelmdetails (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Controlassessmentclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.manageclausemappingelmdetails(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('StatementType', TYPES.VarChar, 'manageclausemappingelmdetails')
  dbConnector.callProcedure(request)
}

function clauseControlsDetails (req, res) {
  var products = []

  var request = new Request('dbo.Controlassessmentclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.cmmodulecontrols(columns))
  })
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Orgid', TYPES.Int, req.body.orgid)
  request.addParameter('StatementType', TYPES.VarChar, 'clause_controls_usingid')
  dbConnector.callProcedure(request)
}

function cmaddcontrolassessment (req, res, details, spName, statementName) {
  var products = []
  var j
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        cmaddresponse(req, res, details.rating[j], products[0].id, spName)
      }
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('controlid', TYPES.Int, details.controlid)
  request.addParameter('organisation_id', TYPES.Int, details.orgid)
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  if (details.addquestion.importance) {
    if (details.addquestion.importance.name) {
      request.addParameter('importance', TYPES.VarChar, details.addquestion.importance.name)
    } else {
      request.addParameter('importance', TYPES.VarChar, details.addquestion.importance)
    }
  }
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  if (spName === 'dbo.Controlassessmentclause') {
    request.addParameter('clauseid', TYPES.VarChar, req.body.clauseid)
    request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  }
  dbConnector.callProcedure(request)
}
function cmaddresponse (req, res, details, controlassessmentid, spName) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmaddresponse')
  request.addParameter('id', TYPES.Int, controlassessmentid)
  request.addParameter('response', TYPES.VarChar, response)
  request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function cmselectallcontrolassessment (req, res, details, spName, statementName) {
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
    if(req.body.type==='soc_test_comment_file' || req.body.type==='soc_question_comment_file'){
      products.push(new Controlassessment.SocTestComment(columns))
    }
    else{
      products.push(new Controlassessment.Questions(columns))
    }
    
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  if (statementName === 'cmselectallcontrolassessment') {
    request.addParameter('clauseid', TYPES.VarChar, req.body.clauseid)
    request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  }

  dbConnector.callProcedure(request)
}

function cmselectcontrolresult (req, res, details, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      cmScheduledanswers(req, res, details, spName, function (answers) {
        res.json([{ scheduleresult: products, answers: answers }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Scheduleresult(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmselectcontrolresult')
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  if (spName === 'dbo.Controlassessmentclause') {
    request.addParameter('clauseid', TYPES.VarChar, req.body.clauseid)
    request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  }

  dbConnector.callProcedure(request)
}
function cmScheduledanswers (req, res, details, spName, cb) {
  var record = []
  var request = new Request(spName, function (err, rowCount) {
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
  request.addParameter('StatementType', TYPES.VarChar, 'cm_Scheduledanswers')
  request.addParameter('controlid', TYPES.VarChar, details.controlid)
  request.addParameter('organisation_id', TYPES.VarChar, details.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  if (spName === 'dbo.Controlassessmentclause') {
    request.addParameter('clauseid', TYPES.VarChar, req.body.clauseid)
    request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  }

  dbConnector.callProcedure(request)
}
function cmansweredornot (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Answeredornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('controlassessmentid', TYPES.VarChar, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function cmresponsedetails (req, res, details, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Response(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, details.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)

  dbConnector.callProcedure(request)
}
function cmaddscheduledanswer (req, res, spName) {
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
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmaddscheduledanswer')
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
  request.addParameter('controltype', TYPES.VarChar, req.body.type)
  request.addParameter('question', TYPES.VarChar, req.body.question)
  console.log('req.body.type', req.body.type)
  dbConnector.callProcedure(request)
}
function cmtestdeleteanswer (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      if (products[0].questioncreateddate == products[0].datenew) {
        req.body.failed = true
        if (spName === 'dbo.Organisationclauses') {
          ControlassessmentController.scoreflipbacktors(req, res)
        }
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.deleteddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('controlassessmentid', TYPES.Int, req.body.controlassessmentid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Module', TYPES.Int, req.body.module)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('questions', TYPES.VarChar, req.body.questioncreateddate)

  dbConnector.callProcedure(request)
}
function cmupdatecontrolassessment (req, res, details, spName, statementName) {
  var products = []
  var j
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        cmupdateresponse(req, res, details.rating[j], details.id, spName)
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
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  if (details.addquestion.importance) {
    if (details.addquestion.importance.name) {
      request.addParameter('importance', TYPES.VarChar, details.addquestion.importance.name)
    } else {
      request.addParameter('importance', TYPES.VarChar, details.addquestion.importance)
    }
  }
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function cmupdateresponse (req, res, details, controlassessmentid, spName) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }
  var request = new Request(spName, function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cmupdateresponse')
  request.addParameter('controlassessmentid', TYPES.Int, controlassessmentid)
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('response', TYPES.VarChar, response)
  request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function getemailid (req, res, product, spName, statementName) {
  var details = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      cmaddassessmentstatus(req, res, details, product, product.question, spName, statementName)
    }
  })
  request.on('row', function (columns) {
    details.push(new User.Issuemailtouser(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getemail')
  request.addParameter('id', TYPES.VarChar, product.assignedto)
  dbConnector.callProcedure(request)
}
function cmaddassessmentstatus (req, res, details, product, question, spName, statementName) {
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
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      sendMail(req, res, details, product, question, detailsnew, spName)
    }
  })
  request.on('row', function (columns) {
    detailsnew.push(new Controlassessment.changestartdate(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, product.orgid)
  request.addParameter('controlassessmentid', TYPES.Int, product.controlassessmentid)
  request.addParameter('Createdby', TYPES.VarChar, product.createdby)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('type', TYPES.VarChar, product.type)
  request.addParameter('controltype', TYPES.VarChar, req.body.controltype)

  dbConnector.callProcedure(request)
}
function sendMail (req, res, details, product, question, detailsnew, spName) {
  var email = details[0].email
  var name = details[0].firstname
  if (spName === 'dbo.Policiesandprocedures') {
    var identifier = 'CM_ISSUE_CNTRL_ASSMENT'
    var statementName2 = 'selectidentifier2'
  } else {
    if (req.body.controltype === 'clausequestion') {
      identifier = 'CM_ISSUE_CLAUSE_ASSMENT'
    } else if (req.body.controltype === 'soc_tests') {
      identifier = 'SOC_ISSUE_TEST_ASSMENT'
    } else {
      identifier = 'CM_ISSUE_CNTRL_ASSMENT'
    }
    statementName2 = 'cmselectidentifier2'
  }

  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.session.user[0].email_setting !== 'no_email') {
        ControlassessmentController.cntrlassmentMail(req, res, email, products[0].description, products[0].subject, name, details, question, product.referenceno)
      } else {
        console.log('email functionalty is disabled')
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName2)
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
  request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  dbConnector.callProcedure(request)
}
function cmaddschedule (req, res, details, spName, statementName) {
  var products = []
  var identifier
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
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)

      if (details.startson == isodate) {
        if (spName === 'dbo.Policiesandprocedures') {
          identifier = 'CM_CLAUSE_ASSMENT'
        } else {
          if (req.body.controltype === 'clausequestion' || req.body.controltype === 'clausetests' || req.body.controltype === 'pptests') {
            identifier = 'CM_CLAUSE_ASSMENT'
          }
          else if(req.body.controltype === 'soc_tests'){
            identifier = 'SOC_TEST_CNTRL_ASSMENT'
          }
          else {
            identifier = 'CM_CNTRL_ASSMENT'
          }
        }
        
        ControlassessmentController.sendMailimmediate(req, res, identifier)
      }
    }
  })
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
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
  request.addParameter('controltype', TYPES.VarChar, req.body.controltype)
  dbConnector.callProcedure(request)
}
function cmdeletequestion (req, res, details, spName, statementName) {
  var products = []
  var j
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        cmaddresponse(req, res, details.rating[j], products[0].id, spName)
      }
      if (req.body.scoreflip === true) {
        req.body.failed = true
        ControlassessmentController.scoreflipbacktors(req, res)
      }
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, details.id)

  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function cmcontroldata (req, res, spName, statementName) {
  var products = []
  var request = new Request(spName, function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.controldata(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('controlid', TYPES.Int, req.body.controlid)
  request.addParameter('id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('controltype', TYPES.VarChar, req.body.controltype)

  dbConnector.callProcedure(request)
}
function cmcontrolfailedstatus (req, res, manageriskId, statementName, cb) {
  var details = []
  var request = new Request('dbo.Controlassessmentclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName === 'cmcontrolfailedstatus') {
        cmanswerresult(req, res, manageriskId, details, 'answerresult', function (result2) {
          return cb(result2)
        })
      } else {
        cmanswerresult(req, res, manageriskId, details, 'cmanswerresulttest', function (result2) {
          return cb(result2)
        })
      }
    }
  })
  request.on('row', function (columns) {
    details.push(new Bdorisk.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)

  dbConnector.callProcedure(request)
}
function cmanswerresult (req, res, manageriskId, details, statementName, cb) {
  var answerdetails = []
  var i
  var j
  var request = new Request('dbo.Controlassessmentclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (i in details) {
        for (j in answerdetails) {
          if (details[i].id == answerdetails[j].id) {
            if (answerdetails[j].identifier) {
              details[i].status = answerdetails[j].identifier
            } else {
              details[i].status = 'fail'
            }
            break
          }
        }
      }
      return cb(details)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
var controller = {
  manageclausemappingelmdetails: function (req, res) {
    manageclausemappingelmdetails(req, res)
  },
  clause_controls_details: function (req, res) {
    clauseControlsDetails(req, res)
  },
  cmselectallcontrolassessment: function (req, res) {
    var details = {
      controlid: req.body.controlid,
      orgid: req.body.orgid

    }

    if (req.body.schedule) {
      ControlassessmentController.cmselectcontrolassessmentschedule(req, res, details, 'dbo.Controlassessmentclause', 'cmselectcontrolassessmentschedule')
    } else if (req.body.result) {
      cmselectcontrolresult(req, res, details, 'dbo.Controlassessmentclause')
    } else {
      cmselectallcontrolassessment(req, res, details, 'dbo.Controlassessmentclause', 'cmselectallcontrolassessment')
    }
  },
  selectallpoliciesassessment: function (req, res) {
    var details = {
      controlid: req.body.controlid,
      orgid: req.body.orgid

    }

    if (req.body.schedule) {
      ControlassessmentController.cmselectcontrolassessmentschedule(req, res, details, 'dbo.Policiesandprocedures', 'cmselectcontrolassessmentschedule')
    } else if (req.body.result) {
      cmselectcontrolresult(req, res, details, 'dbo.Policiesandprocedures')
    } else {
      cmselectallcontrolassessment(req, res, details, 'dbo.Policiesandprocedures', 'selectallpoliciesassessment')
    }
  },
  cmissuenow: function (req, res) {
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
    getemailid(req, res, product, 'dbo.Controlassessmentclause', 'isoaddassessmentstatus')
  },
  policiesissuenow: function (req, res) {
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
    getemailid(req, res, product, 'dbo.Policiesandprocedures', 'addassessmentstatus')
  },
  cmansweredornot: function (req, res) {
    cmansweredornot(req, res, 'dbo.Controlassessmentclause', 'cmansweredornot')
  },
  policiesansweredornot: function (req, res) {
    cmansweredornot(req, res, 'dbo.Policiesandprocedures', 'policiesansweredornot')
  },
  cmresponsedetails: function (req, res) {
    if (req.body.questiondate) {
      cmaddscheduledanswer(req, res, 'dbo.Controlassessmentclause')
    } else {
      var details = {
        id: req.body.id
      }
      cmresponsedetails(req, res, details, 'dbo.Controlassessmentclause', 'cmresponsedetails')
    }
  },
  policyresponsedetails: function (req, res) {
    if (req.body.questiondate) {
      cmaddscheduledanswer(req, res, 'dbo.Policiesandprocedures')
    } else {
      var details = {
        id: req.body.id
      }
      cmresponsedetails(req, res, details, 'dbo.Policiesandprocedures', 'policyresponsedetails')
    }
  },
  policiesresponsedetails: function (req, res) {
    if (req.body.questiondate) {
      cmaddscheduledanswer(req, res, 'dbo.Policiesandprocedures')
    } else {
      var details = {
        id: req.body.id
      }
      cmresponsedetails(req, res, details, 'dbo.Policiesandprocedures', 'policiesresponsedetails')
    }
  },
  cmaddcontrolassessment: function (req, res) {
    var details = {
      addquestion: req.body.addquestion,
      controlid: req.body.controlid,
      orgid: req.body.orgid,
      id: req.body.id,
      rating: req.body.rating
    }
    if (details.id == '') {
      cmaddcontrolassessment(req, res, details, 'dbo.Controlassessmentclause', 'cmaddcontrolassessment')
    } else {
      cmupdatecontrolassessment(req, res, details, 'dbo.Controlassessmentclause', 'cmupdatecontrolassessment')
    }
  },
  addpoliciesassessment: function (req, res) {
    var details = {
      addquestion: req.body.addquestion,
      controlid: req.body.controlid,
      orgid: req.body.orgid,
      id: req.body.id,
      rating: req.body.rating
    }
    if (details.id == '') {
      cmaddcontrolassessment(req, res, details, 'dbo.Policiesandprocedures', 'addpoliciesassessment')
    } else {
      cmupdatecontrolassessment(req, res, details, 'dbo.Policiesandprocedures', 'updatepoliciesquestion')
    }
  },

  cmaddschedule: function (req, res) {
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
    cmaddschedule(req, res, details, 'dbo.Controlassessmentclause', 'cmaddschedule')
  },
  policyaddschedule: function (req, res) {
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
    cmaddschedule(req, res, details, 'dbo.Policiesandprocedures', 'policyaddschedule')
  },
  cmdeletequestion: function (req, res) {
    var details = {
      id: req.body.id

    }
    cmdeletequestion(req, res, details, 'dbo.Controlassessmentclause', 'cmdeletequestion')
  },
  policiesdeletequestion: function (req, res) {
    var details = {
      id: req.body.id
    }
    cmdeletequestion(req, res, details, 'dbo.Policiesandprocedures', 'policiesdeletequestion')
  },
  testcmdeletequestion: function (req, res) {
    var details = {
      id: req.body.id

    }
    req.body.scoreflip = true
    cmdeletequestion(req, res, details, 'dbo.Controlassessmentclause', 'cmdeletequestion')
  },
  cmcontroldata: function (req, res) {
    cmcontroldata(req, res, 'dbo.Controlassessmentclause', 'cmcontroldata')
  },
  cmcontrolfailedstatus: function (req, res) {
    cmcontrolfailedstatus(req, res, req.body.id, 'cmcontrolfailedstatus', function (response) {
      res.json(response)
    })
  },
  cmcontrolratingtest: function (req, res) {
    cmcontrolfailedstatus(req, res, req.body.id, 'cmcontrolratingtest', function (response) {
      res.json(response)
    })
  },

  cmtestdeleteanswer: function (req, res) {
    cmtestdeleteanswer(req, res, 'dbo.Organisationclauses', 'cmdeleteanswer')
  },
  policiesdeleteanswer: function (req, res) {
    cmtestdeleteanswer(req, res, 'dbo.Policiesandprocedures', 'policiesdeleteanswer')
  }
}
module.exports = controller
