var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdorisk = require('../models/bdorisk')
var Identity = require('../models/identity')
var Organisationcontrol = require('../models/organisationcontrol')
var recordcount = require('../models/recordcount')
var async = require('async')
var Commontbfields = require('../controllers/commontbfields')
var Commonfile = require('../controllers/commontbfields')
var config = require('../config')
var nodemailer = require('nodemailer')
var dateadmin = new Date()
var yearadmin = dateadmin.getFullYear()
var monthadmin = dateadmin.getMonth() + 1
var dtadmin = dateadmin.getDate()
if (dtadmin < 10) {
  dtadmin = '0' + dtadmin
}
if (monthadmin < 10) {
  monthadmin = '0' + monthadmin
}
dateadmin = yearadmin + '_' + monthadmin + '_' + dtadmin
var forEach = require('async-foreach').forEach
var Organisationclause = require('../models/organisationclause')
function clearfilter (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'clearfilter')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('TableName', TYPES.VarChar, req.body.table)
  dbConnector.callProcedure(request)
}
function selectallrisks (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectall')
  dbConnector.callProcedure(request)
}
function selectallcontrols (req, res, details, statementName, type) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      assessmentaddedornot(req, res, products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Controls(columns, type))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Id', TYPES.VarChar, details.id)
  dbConnector.callProcedure(request)
}
function assessmentaddedornot (req, res, products) {
  var j
  var i
  var assessment = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (i in products) {
        for (j in assessment) {
          if (products[i].id === assessment[j].control_id && products[i].type == assessment[j].type) {
            if (assessment[j].id) {
              products[i].assessmentaddedornot = true
            }
          }
        }
      }
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    assessment.push(new Organisationcontrol.assessmentaddedornot(columns))
  })
  var ermcontrolarray = []
  var cmcontrolarray = []
  var cmcontrolarraytoString
  var ermcontrolarraytoString
  for (i in products) {
    if (products[i].type === 'cccontrol') {
      cmcontrolarray.push(products[i].id)
    } else if (products[i].type === 'ermcontrol') {
      ermcontrolarray.push(products[i].id)
    }
  }
  if (ermcontrolarray == '') {
    ermcontrolarraytoString = '0'
  } else {
    ermcontrolarraytoString = ermcontrolarray.toString()
  }
  if (cmcontrolarray == '') {
    cmcontrolarraytoString = '0'
  } else {
    cmcontrolarraytoString = cmcontrolarray.toString()
  }
  request.addParameter('StatementType', TYPES.VarChar, 'assessmentaddedornot')
  request.addParameter('ermcontrolarray', TYPES.VarChar, ermcontrolarraytoString)
  request.addParameter('cmcontrolarray', TYPES.VarChar, cmcontrolarraytoString)
  dbConnector.callProcedure(request)
}
function allorgrisks (req, res, details, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.searchkey !== '') {
        getRecordCount(req, res, details, spName, 'Searchorg', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, details, spName, 'Count', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationclause.orgrisks1(columns, 'organisationcontrol'))
  })
  var query = ''
  var select = ''
  if (spName === 'dbo.Archived_risks_controls') {
    var where = ''
  } else {
    var tables = req.body.tables

    for (var i in tables) {
      if (tables[i].type === 'risk') {
        query += 'LEFT join ' + tables[i].tbname + 'description ON C.' + tables[i].managerisk_field +
        '=' + tables[i].tbname + 'description.reference_id '
        select += ',' + tables[i].tbname + 'description.name as ' + tables[i].managerisk_field + 'name'
      }
    }
    where = ''
    if (req.body.role !== 'risk_moderator') {
      where += "and (B.archive IS NULL or B.archive='false')"
    }
  }
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.managerisk_field) {
      where += ' AND C.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'riskowner') {
      where += 'AND C.riskowner=' + req.body.details[p].selectedfilter.id
    }
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'riskmoderator') {
      where += 'AND C.riskmoderator=' + req.body.details[p].selectedfilter.id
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
  request.addParameter('StatementType', TYPES.VarChar, 'Allorgrisks')
  request.addParameter('Module', TYPES.VarChar, req.body.module)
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
  if (spName === 'dbo.Archived_risks_controls') {
    var query = ''
    var where = ''
  } else {
    var tables = req.body.tables
    query = ''
    for (var i in tables) {
      if (tables[i].type === 'risk') {
        query += 'LEFT join ' + tables[i].tbname + 'description ON C.' + tables[i].managerisk_field +
        '=' + tables[i].tbname + 'description.reference_id '
      }
    }
    where = ''
    if (req.body.role !== 'risk_moderator') {
      where += "and (B.archive IS NULL or B.archive='false')"
    }
  }
  for (var p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.managerisk_field) {
      where += ' AND C.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }

    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'riskowner') {
      where += 'AND C.riskowner=' + req.body.details[p].selectedfilter.id
    }

    if (req.body.details[p].selectedfilter != undefined && req.body.details[p].tabledetails.tbname == 'riskmoderator') {
      where += 'AND C.riskmoderator=' + req.body.details[p].selectedfilter.id
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  dbConnector.callProcedure(request)
}
function bdoallorgrisks (req, res, details, statementName) {
  if (statementName === 'bdoallorgassets') {
    var param1 = 'getassetCountsearch'
    var param2 = 'bdogetassetCount'
  } else if (statementName === 'bdoallorgclause') {
    param1 = 'bdogetclauseCount'
    param2 = 'bdogetclauseCount'
  } else {
    param1 = 'Search'
    param2 = 'Bdocount'
  }
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (details.searchkey !== '') {
        bdogetRecordCount(req, res, details, param1, function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
        })
      } else {
        bdogetRecordCount(req, res, details, param2, function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'bdoallorgassets') {
      products.push(new Organisationcontrol.bdoallorgassets(columns))
    } else if (statementName === 'bdoallorgclause') {
      products.push(new Organisationcontrol.bdoallorgclause(columns))
    } else {
      products.push(new Organisationcontrol.orgrisks(columns))
    }
  })
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('pagenumber', TYPES.VarChar, details.pageno)
  request.addParameter('pagesize', TYPES.VarChar, details.perpage)
  request.addParameter('sort', TYPES.VarChar, details.sort)
  request.addParameter('sorder', TYPES.VarChar, details.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, details.searchkey)
  if (statementName === 'bdoallorgrisks') {
    request.addParameter('Module', TYPES.VarChar, details.module)
  }
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}
function deleteorgrisk (req, res, details, spName, statementName) {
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
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('Module', TYPES.VarChar, details.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  if (spName === 'dbo.CMorganisationcontrol') {
    request.addParameter('type', TYPES.VarChar, req.body.type)
  }

  dbConnector.callProcedure(request)
}
function deleteorgclause (req, res, details, statementName) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (error12, rowCount) {
    if (error12) {
      console.log(error12)
      res.status(500).json({ error: error12 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  dbConnector.callProcedure(request)
}

function archiveControlsassociatedwiththatrisk (req, res, details) {
  var j
  var i
  var controlsassociated = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var controlsassociated2 = (controlsassociated).reduce(function (p, c) {
        if (!p.some(function (el) { return (el.control_id === c.control_id) })) { p.push(c) }
        return p
      }, [])
      for (j in controlsassociated2) {
        for (i in controlsassociated) {
          if (controlsassociated2[j].control_id === controlsassociated[i].control_id) {
            if (controlsassociated[i].id !== details.id && controlsassociated[i].archive != 'true') {
              controlsassociated2[j].assignedtootherusers = true
              break
            } else {
              controlsassociated2[j].assignedtootherusers = false
            }
          }
        }
      }
      res.json(controlsassociated2)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    controlsassociated.push(new Organisationcontrol.controlsassociatedwiththatrisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'archive_controlsassociatedwiththatrisk')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('Module', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function archiveorgrisk (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (error7, rowCount) {
    if (error7) {
      console.log(error7)
      res.status(500).json({ error: error7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Archiveorgrisk')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  if (req.body.archive_controlsarrayerm) {
    request.addParameter('archive_controlsarrayerm', TYPES.VarChar, (req.body.archive_controlsarrayerm).toString())
  }
  if (req.body.archive_controlsarraycc) {
    request.addParameter('archive_controlsarraycc', TYPES.VarChar, (req.body.archive_controlsarraycc).toString())
  }
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function unarchiveorgcontrols (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (error5, rowCount) {
    if (error5) {
      console.log(error5)
      res.status(500).json({ error: error5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Unarchiveorgcontrols')
  if (req.body.archive_controlsarrayerm) {
    request.addParameter('archive_controlsarrayerm', TYPES.VarChar, (req.body.archive_controlsarrayerm).toString())
  }
  if (req.body.archive_controlsarraycc) {
    request.addParameter('archive_controlsarraycc', TYPES.VarChar, (req.body.archive_controlsarraycc).toString())
  }
  dbConnector.callProcedure(request)
}

function archiveorgcontrol (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (error4, rowCount) {
    if (error4) {
      console.log(error4)
      res.status(500).json({ error: error4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'archiveorgcontrol')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Orgid', TYPES.Int, req.body.org_id)
  request.addParameter('ctype', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function adddriverconseoppor (req, res, value, moreinfo, riskId, cb) {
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
  request.addParameter('StatementType', TYPES.VarChar, 'conseoppor')
  request.addParameter('TableName', TYPES.VarChar, value.tablename)
  request.addParameter('id', TYPES.VarChar, riskId)
  request.addParameter('Name', TYPES.VarChar, value.name)
  request.addParameter('Languageid', TYPES.VarChar, moreinfo.language_id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Exist', TYPES.VarChar, moreinfo.exist)
  dbConnector.callProcedure(request)
}

function insertintoorganisationrisk (req, res, details, moreinfo, consedriveropp) {
  if (moreinfo.module === 'iso') {
    var countername = 'Iso_managerisk'
  } else {
    countername = 'Managerisk'
  }
  var prefix = moreinfo.prefix + '-' + config.bdorisk_prefix

  Commontbfields.counteridorganisation(req, res, countername, prefix, moreinfo.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        async.each(consedriveropp, function (value, callback) {
          adddriverconseoppor(req, res, value, moreinfo, products[0].id, function (output) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            res.send(myJsonString)
            dbConnector.closeConnection(request.__connection)
            mailtoriskmoderatorFromadmin(req, res, referenceno, details[0])
          }
        })
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
      myJsonString = JSON.stringify(products)
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('StatementType', TYPES.VarChar, 'Orgriskadd')
    request.addParameter('Riskid', TYPES.Int, moreinfo.risk_id)
    request.addParameter('Orgid', TYPES.Int, moreinfo.org_id)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Title', TYPES.VarChar, details[0].title)
    request.addParameter('Languageid', TYPES.VarChar, moreinfo.language_id)
    request.addParameter('Description', TYPES.VarChar, details[0].riskdescription)
    request.addParameter('category', TYPES.VarChar, details[0].category)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, moreinfo.module)
    dbConnector.callProcedure(request)
  })
}

function mailtoriskmoderatorFromadmin (req, res, referenceno, details) {
  var i
  var identifier = 'NEW_RISK_ADDED'
  if (req.session.user[0].email_setting !== 'no_email') {
    var products = []
    var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        var moderatorDetails = []
        for (i in products) {
          if (products[i].email) {
            moderatorDetails.push(products[i])
          }
        }
        forEach(moderatorDetails, function (moderatorDetails2, index, arr) {
          var done = this.async();
          (function addItem (moderatorDetails3) {
            mailtoriskmoderatorAdminMail(moderatorDetails3, products[0], referenceno, details.title, function (count) {
              if (count) {
                done()
              }
            })
          })(moderatorDetails2)
        }, function (notAborted, arr) {
          console.log('Email send to all risk moderator')
        })
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'mailtoriskmoderator_fromadminidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.org_id)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function mailtoriskmoderatorAdminMail (moderatorDetails, emailtemplatedetails, referenceno, title, cb) {
  var content = emailtemplatedetails.description
  content = content.replace('[risk_ref]', referenceno)
  content = content.replace('[risk_name]', title)
  content = content.replace('[name]', moderatorDetails.firstname)
  var output = []

  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = emailtemplatedetails.subject
  var mailOptions = {
    from: config.from_email, // sender address
    to: moderatorDetails.email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      return cb(output)
    }
  })
}
function updatedetails (req, res, details, tablename, cb) {
  var products = []

  var request = new Request('dbo.Bdorisk', function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectdetails')
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('id', TYPES.VarChar, details)
  dbConnector.callProcedure(request)
}
function selectdetails (req, res, details, tablename, cb) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Riskdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectdetails')
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('id', TYPES.VarChar, details)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function insertrisktoorganisation (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      updatedetails(req, res, details.risk_id, 'Bdo_risk_consequence', function (consequence) {
        updatedetails(req, res, details.risk_id, 'Bdo_risk_driver', function (driver) {
          updatedetails(req, res, details.risk_id, 'Bdo_risk_opportunities', function (opportunities) {
            if (details.module === 'iso') {
              for (var j in consequence) {
                consequence[j].tablename = 'ISO_Organisation_risk_consequence'
              }
              for (j in driver) {
                driver[j].tablename = 'ISO_Organisation_risk_driver'
              }
              for (j in opportunities) {
                opportunities[j].tablename = 'ISO_Organisation_risk_opportunities'
              }
            } else {
              for (j in consequence) {
                consequence[j].tablename = 'Organisation_risk_consequence'
              }
              for (j in driver) {
                driver[j].tablename = 'Organisation_risk_driver'
              }
              for (j in opportunities) {
                opportunities[j].tablename = 'Organisation_risk_opportunities'
              }
            }
            var consedriveropp = consequence.concat(driver).concat(opportunities)
            dbConnector.closeConnection(request.__connection)
            insertintoorganisationrisk(req, res, products, details, consedriveropp)
          })
        })
      }
      )
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.risk_id)
  dbConnector.callProcedure(request)
}
function insertintoorganisationasset (req, res, details, moreinfo) {
  var countername = 'Manageasset'
  var prefix = moreinfo.prefix + '-' + config.bdoasset_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, moreinfo.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        res.send(myJsonString)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
      myJsonString = JSON.stringify(products)
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('StatementType', TYPES.VarChar, 'Orgassetadd')
    request.addParameter('Riskid', TYPES.Int, moreinfo.asset_id)
    request.addParameter('Orgid', TYPES.Int, moreinfo.org_id)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Title', TYPES.VarChar, details[0].title)
    request.addParameter('Languageid', TYPES.VarChar, moreinfo.language_id)
    request.addParameter('Description', TYPES.VarChar, details[0].assetdescription)
    request.addParameter('type', TYPES.Int, details[0].type)
    request.addParameter('category', TYPES.Int, details[0].category)
    request.addParameter('owner', TYPES.Int, details[0].owner)
    request.addParameter('properties', TYPES.VarChar, details[0].properties)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, moreinfo.module)
    dbConnector.callProcedure(request)
  })
}
function insertassettoorganisation (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      insertintoorganisationasset(req, res, products, details)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.assettoorganisation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assettoorganisation')
  request.addParameter('id', TYPES.Int, details.asset_id)
  dbConnector.callProcedure(request)
}

function insertintoorganisationclause (req, res, details, moreinfo) {
  var countername = 'Manageclause'
  var prefix = moreinfo.prefix + '-' + config.bdoclause_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, moreinfo.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationrisk', function (err17, rowCount) {
      if (err17) {
        console.log(err17)
        res.status(500).json({ error: err17 })
      } else {
        res.send(myJsonString)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
      myJsonString = JSON.stringify(products)
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('StatementType', TYPES.VarChar, 'insertintoorganisationclause')
    request.addParameter('Riskid', TYPES.Int, moreinfo.clause_id)
    request.addParameter('Orgid', TYPES.Int, moreinfo.org_id)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Languageid', TYPES.VarChar, moreinfo.language_id)
    request.addParameter('clause_reference', TYPES.VarChar, details[0].clause_title)
    request.addParameter('clausedescription', TYPES.VarChar, details[0].clausedescription)
    request.addParameter('recommendedaction', TYPES.VarChar, details[0].recommendedaction)
    request.addParameter('regulation', TYPES.VarChar, details[0].regulation)
    request.addParameter('best_practice', TYPES.VarChar, details[0].best_practice)
    request.addParameter('internal_procedure', TYPES.VarChar, details[0].internal_procedure)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, moreinfo.module)
    dbConnector.callProcedure(request)
  })
}

function insertclausetoorganisation (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      insertintoorganisationclause(req, res, products, details)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.insertclausetoorganisation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'insertclausetoorganisation')
  request.addParameter('id', TYPES.Int, details.clause_id)
  dbConnector.callProcedure(request)
}

function getorgriskdetails (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.module === 'iso') {
        var table1 = 'ISO_Organisation_risk_consequence'
        var table2 = 'ISO_Organisation_risk_driver'
        var table3 = 'ISO_Organisation_risk_opportunities'
      } else {
        table1 = 'Organisation_risk_consequence'
        table2 = 'Organisation_risk_driver'
        table3 = 'Organisation_risk_opportunities'
      }
      selectdetails(req, res, details.id, table1, function (consequence) {
        selectdetails(req, res, details.id, table2, function (driver) {
          selectdetails(req, res, details.id, table3, function (opportunities) {
            res.json([{ details: products, consequence: consequence, driver: driver, opportunities: opportunities }])
          })
        })
      }
      )
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Module', TYPES.VarChar, details.module)

  dbConnector.callProcedure(request)
}
function addnewdriver (req, res, details, statementName) {
  var consequence = details.consequence.name
  var consequenceName = consequence.replace(/'/g, "''")
  if (statementName === 'Addnewdriver') {
    if (details.consequence.caused_by) {
      var caused = details.consequence.caused_by
      var causedBy = caused.replace(/'/g, "''")
    }
  } else {
    if (details.consequence.impact) {
      var impact = details.consequence.impact
      var impactName = impact.replace(/'/g, "''")
    }
  }

  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err16, rowCount) {
    if (err16) {
      console.log(err16)
      res.status(500).json({ error: err16 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, details.consequence.id)
  request.addParameter('TableName', TYPES.VarChar, details.consequence.tablename)
  request.addParameter('Org_risk_id', TYPES.VarChar, details.org_risk_id)
  request.addParameter('Name', TYPES.VarChar, consequenceName)
  request.addParameter('Languageid', TYPES.VarChar, details.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Exist', TYPES.VarChar, details.consequence.exist)
  request.addParameter('department', TYPES.Int, details.consequence.department_details)
  request.addParameter('owner', TYPES.Int, details.consequence.owner_details)
  if (statementName === 'Addnewdriver') {
    request.addParameter('caused_by', TYPES.VarChar, causedBy)
  } else {
    request.addParameter('impact', TYPES.VarChar, impactName)
  }
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function addreactivecontrol (req, res, details) {
  var i
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      if (req.body.control_rolestatus === false) {
        mailtoriskmoderatorforvalidation(req, res, req.body.riskmoderator,
          details.reactive.control.title, req.body.firstname)
      }
      req.body.array_oforg_risk_id = []
      req.body.risk = []
      req.body.array_oforg_risk_id.push(req.body.org_risk_id)
      req.body.risk.push({
        id: req.body.id,
        org_risk_id: req.body.org_risk_id,
        type: req.body.type
      })
      Commonfile.flipback(req, res, function (result) {
        for (i in result) {
          flipingscore(req, res, result[i])
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Consequence_controls')
  request.addParameter('id', TYPES.Int, details.reactive.control.id)
  request.addParameter('consequence_id', TYPES.Int, details.reactive.consequence)
  request.addParameter('ctype', TYPES.VarChar, details.reactive.control.type)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  dbConnector.callProcedure(request)
}
function flipingscore (req, res, result) {
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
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
function checkcontrol (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err15, rowCount) {
    if (err15) {
      console.log(err15)
      res.status(500).json({ error: err15 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Checkcontrol')
  request.addParameter('id', TYPES.Int, details.reactive.control.id)
  request.addParameter('ctype', TYPES.VarChar, details.reactive.control.type)
  request.addParameter('consequence_id', TYPES.Int, details.reactive.consequence)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('Module', TYPES.Int, req.body.module)
  dbConnector.callProcedure(request)
}
function mailtoriskmoderatorforvalidation (req, res, riskmoderator, title, proposedUser) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'PROPOSED_CONTROL'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[proposed_user]', proposedUser)
        content = content.replace('[control_name]', title)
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
function addproactivecontrol (req, res, details) {
  var i
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      if (req.body.control_rolestatus === false) {
        mailtoriskmoderatorforvalidation(req, res, req.body.riskmoderator,
          details.proactive.control.title, req.body.firstname)
      }
      req.body.array_oforg_risk_id = []
      req.body.risk = []
      req.body.array_oforg_risk_id.push(req.body.org_risk_id)
      req.body.risk.push({
        id: req.body.id,
        org_risk_id: req.body.org_risk_id,
        type: req.body.type
      })
      Commonfile.flipback(req, res, function (result2) {
        for (i in result2) {
          flipingscore(req, res, result2[i])
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'Driver_controls')
  request.addParameter('id', TYPES.Int, details.proactive.control.id)
  request.addParameter('ctype', TYPES.VarChar, details.proactive.control.type)
  request.addParameter('driver_id', TYPES.Int, details.proactive.driver)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  dbConnector.callProcedure(request)
}
function checkproactivecontrol (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err12, rowCount) {
    if (err12) {
      console.log(err12)
      res.status(500).json({ error: err12 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Existchecking')
  request.addParameter('id', TYPES.Int, details.proactive.control.id)
  request.addParameter('ctype', TYPES.VarChar, details.proactive.control.type)
  request.addParameter('driver_id', TYPES.Int, details.proactive.driver)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function deleteconsequences (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err11, rowCount) {
    if (err11) {
      console.log(err11)
      res.status(500).json({ error: err11 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Deleteconsequences')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('TableName', TYPES.VarChar, details.tablename)
  request.addParameter('TableName2', TYPES.VarChar, details.tablename2)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function addorgrisk (req, res, details) {
  if (req.body.module === 'iso') {
    var countername = 'Iso_managerisk'
  } else if (req.body.module === 'iso_assets') {
    countername = 'Manageasset'
  } else {
    countername = 'Managerisk'
  }
  var prefix = details.prefix + '-' + config.bdorisk_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, details.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationrisk', function (err10, rowCount) {
      if (err10) {
        console.log(err10)
        res.status(500).json({ error: err10 })
      } else {
        res.json(products)
        dbConnector.closeConnection(request.__connection)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Orgid', TYPES.VarChar, details.org_id)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('StatementType', TYPES.VarChar, 'Orgriskadd')
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('reviewed', TYPES.VarChar, 'N')
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    request.addParameter('Rolestatus', TYPES.VarChar, details.rolestatus)
    dbConnector.callProcedure(request)
  })
}

function bdogetRecordCount (req, res, product, statementName, cb) {
  var record = []
  var request = new Request('dbo.Organisationrisk', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  if (statementName === 'Search' || statementName === 'Bdocount') {
    request.addParameter('Module', TYPES.VarChar, product.module)
  }
  dbConnector.callProcedure(request)
}

function allorgriskswithoutpage (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationrisk', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.orgrisks(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'riskallwithoutpage')
  dbConnector.callProcedure(request)
}

function updateriskdiskcription (req, res) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Updateriskdiskcription')
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('description', TYPES.VarChar, req.body.description)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function addriskreviewproactivecontrol (req, res, details) {
  var request = new Request('dbo.Organisationrisk', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Driver_controlsriskreview')
  request.addParameter('id', TYPES.Int, details.proactive.controlid)
  request.addParameter('ctype', TYPES.VarChar, details.proactive.type)
  request.addParameter('driver_id', TYPES.Int, details.proactive.driver.id)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('actiontype', TYPES.VarChar, details.proactive.action.name)
  request.addParameter('module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}
function selectProactivecontrolsfromreview (req, res, details, statementName) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'Proactivecontrolsfromreview') {
      products.push(new Organisationcontrol.reviewproactivecontrols(columns))
    } else {
      products.push(new Organisationcontrol.reviewcontrols(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Id', TYPES.VarChar, details.id)
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}

function addriskreviewreactivecontrol (req, res, details) {
  var request = new Request('dbo.Organisationrisk', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Consequence_controlsriskreview')
  request.addParameter('id', TYPES.Int, details.reactive.controlid)
  request.addParameter('ctype', TYPES.VarChar, details.reactive.type)
  request.addParameter('consequence_id', TYPES.Int, details.reactive.consequence.id)
  request.addParameter('Org_risk_id', TYPES.Int, details.org_risk_id)
  request.addParameter('actiontype', TYPES.VarChar, details.reactive.action.name)
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}
function rejectControl (req, res) {
  var products = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      mailtoriskowneraftervalidation(req, res, req.body.riskowner, req.body.title, req.body.firstname)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'reject_control')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Controlid', TYPES.Int, req.body.control_id)
  request.addParameter('TableName', TYPES.VarChar, req.body.tablename)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function mailtoriskowneraftervalidation (req, res, riskmoderator, title, proposedUser) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'NEW_CONTROL_REJECTED'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[control_description]', title)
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

function recommendedaction (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'recommendedaction')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('recommendedaction', TYPES.VarChar, req.body.recommendedaction)
  dbConnector.callProcedure(request)
}

function previousRiskReviewScores (req, res) {
  var previousscore = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(previousscore)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    previousscore.push(new Organisationcontrol.previous_risk_review_scores(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'previous_risk_review_scores')
  request.addParameter('id', TYPES.VarChar, req.body.managerisk_id)
  dbConnector.callProcedure(request)
}
function uploadorgrisks (req, res, details, cb) {
  var count
  if (details['Risk Title'] && details['Risk Description']) {
    if (req.body.module === 'iso') {
      var countername = 'Iso_managerisk'
    } else if (req.body.module === 'iso_assets') {
      countername = 'Manageasset'
    } else {
      countername = 'Managerisk'
    }
    var prefix = req.body.prefix + '-' + config.bdorisk_prefix
    Commontbfields.counteridorganisation(req, res, countername, prefix, req.body.orgid, function (count2) {
      var counter = count2[0]
      var referenceno = count2[1]
      var products = []
      var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
      var ip = req.session.ipaddress
      var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
        if (err) {
          console.log(err)
          res.status(500).json({ error: err })
          count = 0
          return cb(count)
        } else {
          dbConnector.closeConnection(request.__connection)
          var details2 = {}
          Object.keys(details).sort().forEach(function (key2) {
            details2[key2] = details[key2]
          })
          var consequenceDrivers = []
          for (var key in details2) {
            if (details2.hasOwnProperty(key) && details2[key]) {
              if (key.startsWith('Consequence_')) {
                consequenceDrivers.push({ tablename: 'Organisation_risk_consequence', name: details2[key], exist: 'Y' })
              }
              if (key.startsWith('Riskdriver_')) {
                consequenceDrivers.push({ tablename: 'Organisation_risk_driver', name: details2[key], exist: 'Y' })
              }
            }
          }
          async.eachSeries(consequenceDrivers, function (consequenceDriversDetails, callback) {
            if (consequenceDriversDetails.tablename === 'Organisation_risk_consequence') {
              uploadDriver(req, res, consequenceDriversDetails, products[0].id, 'Newdriverconse', function (test) {
                callback()
              })
            } else {
              uploadDriver(req, res, consequenceDriversDetails, products[0].id, 'Addnewdriver', function (test) {
                callback()
              })
            }
          }, function (err2) {
            if (err2) {
              console.log('err', err2)
            } else {
              count = 1
              return cb(count)
            }
          })
        }
      })
      request.on('row', function (columns) {
        products.push(new Identity(columns))
      })
      request.addParameter('Name', TYPES.VarChar, countername)
      request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
      request.addParameter('Referencecount', TYPES.VarChar, counter)
      request.addParameter('StatementType', TYPES.VarChar, 'Orgriskadd')
      request.addParameter('Referenceno', TYPES.VarChar, referenceno)
      request.addParameter('Description', TYPES.VarChar, details['Risk Description'])
      request.addParameter('Title', TYPES.VarChar, details['Risk Title'])
      request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      request.addParameter('Rolestatus', TYPES.VarChar, true)
      dbConnector.callProcedure(request)
    })
  } else {
    count = 0
    return cb(count)
  }
}

function uploadDriver (req, res, details, orgRiskId, statementName, cb) {
  var consequence = details.name
  var consequenceName = consequence.replace(/'/g, "''")
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })

      return cb(products)
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('TableName', TYPES.VarChar, details.tablename)
  request.addParameter('Org_risk_id', TYPES.VarChar, orgRiskId)
  request.addParameter('Name', TYPES.VarChar, consequenceName)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Exist', TYPES.VarChar, details.exist)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function rejectedallorgrisks (req, res, details) {
  var products = []
  var request = new Request('dbo.Rejectedrisks', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.searchkey !== '') {
        getRecordCount(req, res, details, 'dbo.Organisationrisk', 'Searchorg', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, details, 'dbo.Rejectedrisks', 'Count', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.rejectedallorgrisks(columns))
  })
  var query = ''
  var select = ''
  var where = ''
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('pagenumber', TYPES.VarChar, details.pageno)
  request.addParameter('pagesize', TYPES.VarChar, details.perpage)
  request.addParameter('sort', TYPES.VarChar, details.sort)
  request.addParameter('sorder', TYPES.VarChar, details.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, details.searchkey)
  request.addParameter('StatementType', TYPES.VarChar, 'rejectedallorgrisks')
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
var controller = {
  allorgriskswithoutpage: function (req, res) {
    var details = {
      org_id: req.body.org_id
    }
    allorgriskswithoutpage(req, res, details)
  },
  selectallrisks: function (req, res) {
    selectallrisks(req, res)
  },
  selectallcontrols: function (req, res) {
    var details = {
      id: req.body.org_risk_id
    }
    selectallcontrols(req, res, details, 'Reactivecontrols', 'reactive')
  },
  selectallProactivecontrols: function (req, res) {
    var details = {
      id: req.body.org_risk_id
    }
    selectallcontrols(req, res, details, 'Proactivecontrols', 'proactive')
  },
  getorgriskdetails: function (req, res) {
    var details = {
      id: req.body.id,
      org_id: req.body.org_id,
      module: req.body.module
    }
    getorgriskdetails(req, res, details)
  },

  allorgrisks: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      searchfilter: req.body.searchfilter
    }
    allorgrisks(req, res, details, 'dbo.Organisationrisk')
  },
  archived_risks_list: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      searchfilter: req.body.searchfilter
    }
    allorgrisks(req, res, details, 'dbo.Archived_risks_controls')
  },
  bdoallorgrisks: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }
    bdoallorgrisks(req, res, details, 'bdoallorgrisks')
  },
  bdoallorgassets: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }
    bdoallorgrisks(req, res, details, 'bdoallorgassets')
  },
  bdoallorgclause: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }
    bdoallorgrisks(req, res, details, 'bdoallorgclause')
  },
  deleteorgrisk: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id,
      module: req.body.module
    }
    deleteorgrisk(req, res, details, 'dbo.Organisationrisk', 'Delete')
  },
  deleteorgclosure: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id,
      module: req.body.module
    }

    deleteorgrisk(req, res, details, 'dbo.Organisationclauses', 'Delete')
  },
  deleteorgcontrol: function (req, res) {
    var details = {
      id: req.body.id,
      org_id: req.body.org_id,
      module: req.body.module
    }
    deleteorgrisk(req, res, details, 'dbo.Organisationcontrol', 'Deletecontrol')
  },
  ccdeleteorgcontrol: function (req, res) {
    var details = {
      id: req.body.id,
      org_id: req.body.org_id,
      module: req.body.module
    }
    deleteorgrisk(req, res, details, 'dbo.CMorganisationcontrol', 'Deletecontrol')
  },
  deleteorgasset: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id

    }
    deleteorgclause(req, res, details, 'deleteorgasset')
  },
  deleteorgclause: function (req, res) {
    var details = {
      id: req.body.clause_id,
      org_id: req.body.org_id

    }
    deleteorgclause(req, res, details, 'deleteorgclause')
  },
  archiveorgrisk: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id
    }
    archiveorgrisk(req, res, details)
  },
  // For inserting risk details to organisation risk.
  insertrisktoorganisation: function (req, res) {
    var details = {
      risk_id: req.body.risk_id,
      org_id: req.body.org_id,
      language_id: req.body.language_id,
      exist: 'N',
      prefix: req.body.prefix,
      module: req.body.module
    }
    insertrisktoorganisation(req, res, details)
  },
  insertassettoorganisation: function (req, res) {
    var details = {
      asset_id: req.body.asset_id,
      org_id: req.body.org_id,
      language_id: req.body.language_id,
      exist: 'N',
      prefix: req.body.prefix,
      module: req.body.module
    }
    insertassettoorganisation(req, res, details)
  },
  insertclausetoorganisation: function (req, res) {
    var details = {
      clause_id: req.body.clause_id,
      org_id: req.body.org_id,
      language_id: req.body.language_id,
      exist: 'N',
      prefix: req.body.prefix

    }
    insertclausetoorganisation(req, res, details)
  },
  addorgrisk: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      description: req.body.description,
      title: req.body.title,
      language_id: req.body.language_id,
      exist: 'N',
      prefix: req.session.prefix,
      rolestatus: req.body.rolestatus
    }
    addorgrisk(req, res, details)
  },

  addnewconseq: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      // driver       : req.body.driver,
      consequence: req.body.consequence,
      languageid: req.body.languageid
      // reactive     : req.body.reactive

    }
    if (req.body.module === 'iso') {
      details.consequence.tablename = 'ISO_Organisation_risk_consequence'
    } else {
      details.consequence.tablename = 'Organisation_risk_consequence'
    }
    addnewdriver(req, res, details, 'Newdriverconse')
  },
  addnewdriver: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      consequence: req.body.consequence,
      languageid: req.body.languageid
    }
    if (req.body.module === 'iso') {
      details.consequence.tablename = 'ISO_Organisation_risk_driver'
    } else {
      details.consequence.tablename = 'Organisation_risk_driver'
    }
    addnewdriver(req, res, details, 'Addnewdriver')
  },
  addreactivecontrol: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      reactive: req.body.reactive
    }
    addreactivecontrol(req, res, details)
  },
  checkcontrol: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      reactive: req.body.reactive
    }
    checkcontrol(req, res, details)
  },
  addproactivecontrol: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      proactive: req.body.proactive
    }
    addproactivecontrol(req, res, details)
  },
  checkproactivecontrol: function (req, res) {
    var details = {
      org_risk_id: req.body.org_risk_id,
      proactive: req.body.proactive
    }
    checkproactivecontrol(req, res, details)
  },

  deleteconsequences: function (req, res) {
    var details = {
      id: req.body.consequence_id,
      tablename: req.body.tablename,
      tablename2: req.body.tablename2
    }
    deleteconsequences(req, res, details)
  },

  updateriskdiskcription: function (req, res) {
    updateriskdiskcription(req, res)
  },

  selectProactivecontrolsfromreview: function (req, res) {
    var details = {
      id: req.body.org_risk_id,
      module: req.body.module
    }
    selectProactivecontrolsfromreview(req, res, details, 'Proactivecontrolsfromreview')
  },
  selectreactivecontrolsfromreview: function (req, res) {
    var details = {
      id: req.body.org_risk_id,
      module: req.body.module
    }
    selectProactivecontrolsfromreview(req, res, details, 'Reactivecontrolsfromreview')
  },
  addriskreviewproactivecontrol: function (req, res) {
    var products = []
    for (var i in req.body.proactive) {
      var details = {
        org_risk_id: req.body.org_risk_id,
        proactive: req.body.proactive[i],
        module: req.body.module
      }
      addriskreviewproactivecontrol(req, res, details)
    }
    res.json(products)
  },
  addriskreviewreactivecontrol: function (req, res) {
    for (var i in req.body.reactive) {
      var details = {
        org_risk_id: req.body.org_risk_id,
        reactive: req.body.reactive[i],
        module: req.body.module
      }
      addriskreviewreactivecontrol(req, res, details)
    }
    res.json([])
  },
  reject_control: function (req, res) {
    rejectControl(req, res)
  },
  clearfilter: function (req, res) {
    clearfilter(req, res)
  },
  recommendedaction: function (req, res) {
    recommendedaction(req, res)
  },
  previous_risk_review_scores: function (req, res) {
    previousRiskReviewScores(req, res)
  },
  archive_controlsassociatedwiththatrisk: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id
    }
    archiveControlsassociatedwiththatrisk(req, res, details)
  },
  archiveorgcontrol: function (req, res) {
    archiveorgcontrol(req, res)
  },
  unarchiveorgcontrols: function (req, res) {
    unarchiveorgcontrols(req, res)
  },
  assessmentchecking_afteradding: function (req, res) {
    var details = [{ id: req.body.controlid, type: req.body.type }]
    assessmentaddedornot(req, res, details)
  },
  uploadorgrisks: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0
    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadorgrisks(req, res, eachresult, function (count) {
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
  rejectedallorgrisks: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      searchfilter: req.body.searchfilter
    }
    rejectedallorgrisks(req, res, details)
  }
}
module.exports = controller
