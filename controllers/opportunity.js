var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Opportunities = require('../models/opportunities')

function saveopportunity (req, res) {
  var boardrisk = []
  var request = new Request('dbo.Opportunity', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(boardrisk)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'saveopportunity')
  request.addParameter('id', TYPES.VarChar, req.body.org_id)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('description', TYPES.VarChar, req.body.description)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function linkwithrisk (req, res) {
  var risk = []
  var request = new Request('dbo.Opportunity', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risk)
    }
  })
  request.on('row', function (columns) {
    risk.push(new Opportunities.linkwithrisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'linkwithrisk')
  request.addParameter('id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}
function addopportunitydetails (req, res) {
  var risk = []
  var request = new Request('dbo.Opportunity', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risk)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'addopportunitydetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('linkwithrisk', TYPES.VarChar, req.body.risk_id)
  request.addParameter('action_owner', TYPES.VarChar, req.body.actionowner)
  request.addParameter('deadline', TYPES.VarChar, req.body.deadline)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function addactiondetails (req, res) {
  var risk = []
  var request = new Request('dbo.Opportunity', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risk)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'addactiondetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('action', TYPES.VarChar, req.body.action)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
var controller = {
  saveopportunity: function (req, res) {
    saveopportunity(req, res)
  },
  linkwithrisk: function (req, res) {
    linkwithrisk(req, res)
  },
  addopportunitydetails: function (req, res) {
    addopportunitydetails(req, res)
  },
  addactiondetails: function (req, res) {
    addactiondetails(req, res)
  }
}
module.exports = controller
