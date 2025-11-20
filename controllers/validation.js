var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Validation = require('../models/validation')
var async = require('async')
var config = require('../config')
var Commonfile = require('../controllers/commontbfields')
var Identity = require('../models/identity')
var recordcount = require('../models/recordcount')
function savevalidationtest (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(req.body.performedbyusers, function (performedbyusers, callback) {
        saveperformedbyusers(req, res, performedbyusers, validationid, function (count) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        }
      })
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'savevalidationtest')
  request.addParameter('id', TYPES.Int, req.body.id)
  if (req.body.date_to_be_performed) {
    request.addParameter('date_to_be_performed', TYPES.VarChar, req.body.date_to_be_performed)
  }
  request.addParameter('test_to_be_performed', TYPES.VarChar, req.body.test_to_be_performed)
  request.addParameter('title_id', TYPES.Int, req.body.title_id)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  dbConnector.callProcedure(request)
}

function saveperformedbyusers (req, res, performedbyusers, validationid, cb) {
  var products = []
  var identifier = 'TEST_ADDED_FROM_VALIDATION'
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var content = products[0].description
      content = content.replace('[name]', products[1].firstname)
      content = content.replace('[BCP Title]', req.body.title)
      Commonfile.nodeMailerFun(products, content)

      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Validation.saveperformedbyusers(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'saveperformedbyusers')
  request.addParameter('validation_id', TYPES.VarChar, validationid[0].id)
  request.addParameter('performed_by_user_id', TYPES.VarChar, performedbyusers.id)
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function validationlist (req, res, product) {
  var products = []
  var StatementType
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.searchkey && req.body.searchkey !== '') {
        getRecordCount(req, res, product, 'search', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: global.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, product, 'count', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: global.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Validation.validationlist(columns))
  })
  if (req.body.archive === true) {
    StatementType = 'archivevalidationlist'
  } else {
    StatementType = 'validationlist'
  }
  request.addParameter('StatementType', TYPES.VarChar, StatementType)
  request.addParameter('pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('pagesize', TYPES.VarChar, global.perpage)
  request.addParameter('sort', TYPES.VarChar, req.body.sort)
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}

function getRecordCount (req, res, product, countType, cb) {
  var record = []
  var StatementType
  var request = new Request('dbo.Validation', function (err, rowCount) {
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
  if (countType === 'search') {
    if (req.body.archive === true) {
      StatementType = 'archiveSearch'
    } else {
      StatementType = 'Search'
    }
  } else {
    if (req.body.archive === true) {
      StatementType = 'archiveCount'
    } else {
      StatementType = 'Count'
    }
  }

  request.addParameter('StatementType', TYPES.VarChar, StatementType)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  if (countType === 'search') {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  }
  dbConnector.callProcedure(request)
}

function listperformedbyusers (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'listperformedbyusers')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function listallperformedby (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Validation.listallperformedby(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'listallperformedby')
  request.addParameter('array_of_id', TYPES.VarChar, req.body.array_of_id)
  dbConnector.callProcedure(request)
}
function validationresultaddedusers (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Validation.validationresultaddedusers(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'validationresultaddedusers')
  request.addParameter('array_of_id', TYPES.VarChar, req.body.array_of_id)
  dbConnector.callProcedure(request)
}
function savevalidationresult (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savevalidationresult')
  request.addParameter('validation_id', TYPES.Int, req.body.id)
  request.addParameter('results', TYPES.VarChar, req.body.results)
  request.addParameter('action', TYPES.VarChar, req.body.action)
  request.addParameter('performed_by', TYPES.Int, req.body.performed_by)
  request.addParameter('timeline', TYPES.VarChar, req.body.timeline)
  request.addParameter('id', TYPES.Int, req.body.resultid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('track_action', TYPES.VarChar, req.body.track_action)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  request.addParameter('followupstatus', TYPES.VarChar, req.body.followupstatus)
  request.addParameter('comments', TYPES.VarChar, req.body.comments)
  request.addParameter('followupdate', TYPES.VarChar, req.body.followupdate)
  request.addParameter('followupby', TYPES.Int, req.body.followupby)
  dbConnector.callProcedure(request)
}
function listvalidationresultpopup (req, res) {
  var validationid = []
  var request = new Request('dbo.Validation', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Validation.listvalidationresultpopup(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'listvalidationresultpopup')
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function bcmvalidationemail (req, res) {
  var j
  var i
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
  var riskreview = []
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.module === 'aml') {
        var identifier = 'AML_KNOW_YOUR_CUSTOMER_DOCUMENT_REVIEW'
        var groupIdentifier = 'GROUPED_AML_KNOW_YOUR_CUSTOMER'
      } else if (req.body.module === 'aml_policies') {
        identifier = 'AML_POLICIES_PROCEDURE'
        groupIdentifier = 'GROUPED_AML_POLICIES_PROCEDURE'
      } else {
        identifier = 'TEST_VALIDATION'
        groupIdentifier = 'GROUPED_TEST_VALIDATION'
      }
      var total = []
      var riskreview1 = []
      for (i in riskreview) {
        if (riskreview[i].email_setting === 'grouped_email') {
          total.push(riskreview[i])
        } else {
          riskreview1.push(riskreview[i])
        }
      }

      var totalreduced = total.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])
      for (i in totalreduced) {
        totalreduced[i].title2 = []
        for (j in total) {
          if (totalreduced[i].email === total[j].email) {
            if (total[j].title && total[j].title != '') {
              totalreduced[i].title2.push(total[j].title)
            }
          }
        }
        totalreduced[i].title = (totalreduced[i].title2).join('<br>')
      }
      sendMailaction(req, res, riskreview1, totalreduced, identifier, groupIdentifier)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    riskreview.push(new Validation.bcmvalidationemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'bcmvalidationemail')
  request.addParameter('module', TYPES.VarChar, req.body.module)
  console.log('date', date)
  request.addParameter('Date', TYPES.VarChar, date)
  dbConnector.callProcedure(request)
}
function sendMailaction (req, res, details, total, identifier, groupedidentifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var output = [{ details: details, products: Identifierdetails[0] }]
      groupedMailTracker(req, res, output, total, groupedidentifier)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Validation.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function groupedMailTracker (req, res, output, total, identifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: total, products: Identifierdetails[0] })
      res.json(output)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Validation.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function listvalidationtestdetails (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Validation', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'listcalenderdesign') {
      products.push(new Validation.listcalenderdesign(columns))
    } else {
      products.push(new Validation.listvalidationtestdetails(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  if (req.body.date) {
    request.addParameter('date', TYPES.VarChar, req.body.date)
  }
  if (req.body.monthperiod) {
    request.addParameter('startdate', TYPES.VarChar, req.body.monthperiod.start)
    request.addParameter('enddate', TYPES.VarChar, req.body.monthperiod.enddate)
  }
  dbConnector.callProcedure(request)
}

function archivebcmvalidation (req, res) {
  var products = []
  var request = new Request('dbo.Validation', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'archivebcmvalidation')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('archiveornot', TYPES.VarChar, req.body.archiveornot)
  dbConnector.callProcedure(request)
}
function deletevalidation (req, res) {
  var products = []
  var request = new Request('dbo.Validation', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'deletevalidation')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
var controller = {
  savevalidationtest: function (req, res) {
    savevalidationtest(req, res)
  },
  validationlist: function (req, res) {
    validationlist(req, res)
  },
  listperformedbyusers: function (req, res) {
    listperformedbyusers(req, res)
  },
  listallperformedby: function (req, res) {
    listallperformedby(req, res)
  },
  validationresultaddedusers: function (req, res) {
    validationresultaddedusers(req, res)
  },
  savevalidationresult: function (req, res) {
    savevalidationresult(req, res)
  },
  listvalidationresultpopup: function (req, res) {
    listvalidationresultpopup(req, res)
  },
  bcmvalidationemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      bcmvalidationemail(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  listvalidationtestdetails: function (req, res) {
    listvalidationtestdetails(req, res, 'listvalidationtestdetails')
  },
  listcalenderdesign: function (req, res) {
    listvalidationtestdetails(req, res, 'listcalenderdesign')
  },
  archivebcmvalidation: function (req, res) {
    archivebcmvalidation(req, res)
  },
  deletevalidation: function (req, res) {
    deletevalidation(req, res)
  }

}
module.exports = controller
