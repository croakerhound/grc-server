var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Battlebox = require('../models/battlebox')
function addbattleboxdetails (req, res) {
  var record = []
  var request = new Request('dbo.Battleboxdetails', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Battlebox.addbattleboxdetails(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'addbattleboxdetails')
  if (req.body.id) {
    request.addParameter('id', TYPES.Int, req.body.id)
  }
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('location', TYPES.VarChar, req.body.location)
  request.addParameter('link', TYPES.VarChar, req.body.filelink)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function battledetails (req, res) {
  var record = []
  var request = new Request('dbo.Battleboxdetails', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Battlebox.battledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'battledetails')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

var controller = {

  addbattleboxdetails: function (req, res) {
    addbattleboxdetails(req, res)
  },
  battledetails: function (req, res) {
    battledetails(req, res)
  }
}
module.exports = controller
