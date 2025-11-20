var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Standard = require('../models/standard')
var Identity = require('../models/identity')
var recordcount = require('../models/recordcount')
var Opportunities = require('../models/opportunities')
function liststandards (req, res, product, statementName) {
  var products = []
  var sprocedure = 'dbo.' + product.sprocedure
  var request = new Request(sprocedure, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        getRecordCount(req, res, product, 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }])// sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, product, 'Count', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (product.sprocedure === 'Opportunity') {
      products.push(new Opportunities.opportunity(columns))
    } else {
      products.push(new Standard(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  if (product.sprocedure === 'Opportunity') {
    request.addParameter('id', TYPES.VarChar, req.body.org_id)
  }
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, product, statementName, cb) {
  var record = []
  var sprocedure = 'dbo.' + product.sprocedure
  var request = new Request(sprocedure, function (err, rowCount) {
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
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  if (product.sprocedure === 'Opportunity') {
    request.addParameter('id', TYPES.VarChar, req.body.org_id)
  }
  dbConnector.callProcedure(request)
}

function addstandards (req, res, details) {
  if (details.description) {
    var description = details.description
    description = description.replace(/'/g, "''")
  }
  var name = details.name
  name = name.replace(/'/g, "''")
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, name)
  request.addParameter('Description', TYPES.VarChar, description)
  request.addParameter('Languageid', TYPES.Int, details.languageid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('TableName', TYPES.VarChar, details.tablename)
  request.addParameter('TableNamesecond', TYPES.VarChar, details.tablename + 'description')
  if (details.tablename === 'Riskfactor') {
    request.addParameter('weighting', TYPES.Int, req.body.weighting)
  }
  if (details.tablename === 'Type_of_customer') {
    request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  }
  dbConnector.callProcedure(request)
}
function updatestandards (req, res, details) {
  if (details.description) {
    var description = details.description
    description = description.replace(/'/g, "''")
  }
  var name = details.name
  name = name.replace(/'/g, "''")
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Standardsp', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('name', TYPES.VarChar, name)
  request.addParameter('Description', TYPES.VarChar, description)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('TableName', TYPES.VarChar, req.body.tablename)
  request.addParameter('TableNamesecond', TYPES.VarChar, req.body.tablename + 'description')
  if (req.body.tablename === 'Riskfactor') {
    request.addParameter('weighting', TYPES.Int, req.body.weighting)
  }
  if (req.body.tablename === 'Type_of_customer') {
    request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  }
  dbConnector.callProcedure(request)
}
function deletestandard (req, res, details) {
  var products = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Delete')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('TableName', TYPES.VarChar, details.tablename)
  request.addParameter('TableNamesecond', TYPES.VarChar, details.tablename + 'description')
  dbConnector.callProcedure(request)
}

function listallitems (req, res, product) {
  var products = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Listallitemssearch(req, res, product, function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        ListallitemsCount(req, res, product, function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Standard(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Listallitems')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  request.addParameter('TableName', TYPES.VarChar, req.body.tbname)
  request.addParameter('TableNamesecond', TYPES.VarChar, req.body.tbname + 'description')

  dbConnector.callProcedure(request)
}
function ListallitemsCount (req, res, product, cb) {
  var record = []
  var request = new Request('dbo.Standardsp', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'ListallitemsCount')
  request.addParameter('TableName', TYPES.VarChar, req.body.tbname)
  request.addParameter('TableNamesecond', TYPES.VarChar, req.body.tbname + 'description')
  dbConnector.callProcedure(request)
}
function Listallitemssearch (req, res, product, cb) {
  var record = []
  var request = new Request('dbo.Standardsp', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Listallitemssearch')
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  request.addParameter('TableName', TYPES.VarChar, req.body.tbname)
  request.addParameter('TableNamesecond', TYPES.VarChar, req.body.tbname + 'description')
  dbConnector.callProcedure(request)
}

var controller = {
  liststandards: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      sprocedure: req.body.sprocedure
    }
    liststandards(req, res, product, 'Select')
  },
  getopportunities: function (req, res) {
    var product = {
      pageno: req.body.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      sprocedure: 'Opportunity'
    }
    liststandards(req, res, product, 'getopportunities')
  },
  listallitems: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      sprocedure: req.body.sprocedure
    }
    listallitems(req, res, product)
  },
  addstandards: function (req, res) {
    var details = {
      tablename: req.body.tablename,
      name: req.body.name,
      description: req.body.description,
      languageid: req.body.languageid

    }

    addstandards(req, res, details)
  },
  updatestandards: function (req, res) {
    var details = {
      id: req.params.id,
      name: req.body.name,
      description: req.body.description
    }
    updatestandards(req, res, details)
  },
  deletestandard: function (req, res) {
    var details = {
      id: req.body.id,
      sprocedure: req.body.sprocedure,
      tablename: req.body.tablename
    }

    deletestandard(req, res, details)
  }
}
module.exports = controller
