var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Healthandsafety = require('../models/healthandsafety')
var CMDashboardbuilder = require('../models/cmdashboardbuilder')
function healthandsafetyclauses (req, res) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetyclauses(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetyclauses')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('regulationsdetailsid', TYPES.Int, req.body.regulationsdetailsid)
  request.addParameter('page', TYPES.VarChar, req.body.page)
  dbConnector.callProcedure(request)
}

function healthandsafetypolicies (req, res) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetypolicies(columns, req.body.type))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetypolicies')
  if (req.body.array_org_clause_id) {
    request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  }

  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function healthandsafetyactiondetails (req, res) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetyactiondetails(columns, req.body.type))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetyactiondetails')
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function actionStatusdetails (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new CMDashboardbuilder.cmoverallactiochart(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}
var controller = {
  healthandsafetyclauses: function (req, res) {
    healthandsafetyclauses(req, res)
  },
  healthandsafetypolicies: function (req, res) {
    healthandsafetypolicies(req, res)
  },
  healthandsafetyactiondetails: function (req, res) {
    healthandsafetyactiondetails(req, res)
  },
  action_statusdetails: function (req, res) {
    actionStatusdetails(req, res, 'action_statusdetails')
  },
  overallactiochart: function (req, res) {
    actionStatusdetails(req, res, 'overallactiochart')
  }
}
module.exports = controller
