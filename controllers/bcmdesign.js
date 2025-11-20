var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bcmdesign = require('../models/bcmdesign')
var async = require('async')
var Identity = require('../models/identity')
var Commonfile = require('../controllers/commontbfields')
function bcmreportmappingelem (req, res, product) {
  var products = []
  var request = new Request('dbo.Design', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []
      dbConnector.closeConnection(request.__connection)
      async.each(products, function (productitem, callback) {
        bcmreportalldetails(req, res, productitem, function (count) {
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
    products.push(new Bcmdesign.Reportmappingelem(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'bcmreportmappingelem')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, product.orgid)
  dbConnector.callProcedure(request)
}

function bcmreportalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Design', function (err, rowCount) {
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
    products.push(new Bcmdesign.Reportalldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'bcmreportalldetails')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('listreport', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}

function savedesignDetails (req, res) {
  var validationid = []
  var request = new Request('dbo.Design', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.item === 'user') {
        emailnotification(req, res)
      }
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })

  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')

  request.addParameter('StatementType', TYPES.VarChar, 'savedesign_details')
  request.addParameter('id', TYPES.Int, req.body.design_id)
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('org_risk_id', TYPES.Int, req.body.org_risk_id)
  request.addParameter('department_ids', TYPES.VarChar, req.body.department_ids)
  request.addParameter('process_ids', TYPES.VarChar, req.body.process_ids)
  request.addParameter('business_continuity_strategies', TYPES.VarChar, req.body.business_continuity_strategies)
  request.addParameter('user_id', TYPES.Int, req.body.user_id)
  request.addParameter('maximum_tolerable_time', TYPES.Int, req.body.maximum_tolerable_time)
  request.addParameter('recovery_time_objective', TYPES.Int, req.body.recovery_time_objective)
  request.addParameter('people', TYPES.VarChar, req.body.people)
  request.addParameter('premises', TYPES.VarChar, req.body.premises)
  request.addParameter('resources', TYPES.VarChar, req.body.resources)
  request.addParameter('suppliers', TYPES.VarChar, req.body.suppliers)
  request.addParameter('interdependencies', TYPES.VarChar, req.body.interdependencies)
  request.addParameter('immediately', TYPES.VarChar, req.body.immediately)
  request.addParameter('after_1_hour', TYPES.VarChar, req.body.after_1_hour)
  request.addParameter('after_4_hours', TYPES.VarChar, req.body.after_4_hours)
  request.addParameter('after_1_day', TYPES.VarChar, req.body.after_1_day)
  request.addParameter('after_2_days', TYPES.VarChar, req.body.after_2_days)
  request.addParameter('after_1_week', TYPES.VarChar, req.body.after_1_week)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('item', TYPES.VarChar, req.body.item)
  dbConnector.callProcedure(request)
}

function emailnotification (req, res) {
  var products = []
  var identifier = 'DESIGN_EMAIL_TO_USER'
  var request = new Request('dbo.Design', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var content = products[0].description
      content = content.replace('[name]', products[1].firstname)
      content = content.replace('[risk_title]', req.body.title)
      Commonfile.nodeMailerFun(products, content)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bcmdesign.emailnotification(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'emailnotification')
  request.addParameter('id', TYPES.Int, req.body.user_id)
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function listbcmrisk (req, res, product) {
  var output = []
  var request = new Request('dbo.Design', function (err, rowCount) {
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
    output.push(new Bcmdesign.list(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  var query = ''
  var where = ''
  if (req.body.businesscontinuity === true) {
    where += ' AND A.businesscontinuityrisk=1'
  }
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, product, where, query, statementName, cb) {
  var record = []
  var request = new Request('dbo.Design', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new Bcmdesign.trendriskscore(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchcom !== '') {
    request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('leftquery', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)

  dbConnector.callProcedure(request)
}
function designDetails (req, res) {
  var products = []
  var request = new Request('dbo.Design', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bcmdesign.design_details(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'design_details')

  request.addParameter('Orgid', TYPES.Int, req.body.orgid)
  request.addParameter('org_risk_id', TYPES.Int, req.body.org_risk_id)
  dbConnector.callProcedure(request)
}
var controller = {
  bcmreportmappingelem: function (req, res) {
    var product = {
      orgid: req.body.orgid
    }
    bcmreportmappingelem(req, res, product)
  },
  savedesign_details: function (req, res) {
    savedesignDetails(req, res)
  },
  listbcmrisk: function (req, res) {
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
    listbcmrisk(req, res, product)
  },
  design_details: function (req, res) {
    designDetails(req, res)
  }
}
module.exports = controller
