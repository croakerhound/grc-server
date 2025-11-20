var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Actionlibrary = require('../models/actionlibrary')
var Treatment = require('../models/treatment')
function cmtreatmentdetails (req, res) {
  var details = []
  var request = new Request('dbo.Actionlibrary', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    details.push(new Actionlibrary.treatmentdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selecttreatmentdetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  if (req.body.risk_id[0]) {
    request.addParameter('risk_id', TYPES.VarChar, req.body.risk_id.toString())
  } else {
    request.addParameter('risk_id', TYPES.VarChar, 0)
  }
  dbConnector.callProcedure(request)
}

function cmtreatmentstatus (req, res) {
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var record = []
  var request = new Request('dbo.Actionlibrary', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Savetreatmentstatus')
  request.addParameter('id', TYPES.VarChar, req.body.action_id)
  if (req.body.update) {
    if (req.body.update.status) {
      request.addParameter('Status', TYPES.VarChar, req.body.update.status.id)
    }
    if (req.body.update.remarks) {
      request.addParameter('Comment', TYPES.VarChar, req.body.update.remarks)
    }
    request.addParameter('hourglassstatus', TYPES.VarChar, req.body.update.hourglassstatus)
  }

  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function cmrtphistory (req, res) {
  var record = []
  var request = new Request('dbo.Actionlibrary', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    record.push(new Treatment.rtphistory(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cmrtphistory')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}

function getcontroldetails (req, res) {
  var record = []
  var request = new Request('dbo.Actionlibrary', function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    record.push(new Actionlibrary.getcontroldetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getcontroldetails')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function archiveaction (req, res) {
  var record = []
  var request = new Request('dbo.Actionlibrary', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    record.push(new Actionlibrary.getcontroldetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'archiveaction')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('archive', TYPES.VarChar, req.body.archive)
  request.addParameter('org_clause_id', TYPES.Int, req.body.org_clause_id)
  request.addParameter('actiontype', TYPES.VarChar, req.body.actiontype)
  dbConnector.callProcedure(request)
}

var controller = {
  cmtreatmentdetails: function (req, res) {
    cmtreatmentdetails(req, res)
  },
  cmtreatmentstatus: function (req, res) {
    cmtreatmentstatus(req, res)
  },
  cmrtphistory: function (req, res) {
    cmrtphistory(req, res)
  },
  getcontroldetails: function (req, res) {
    getcontroldetails(req, res)
  },
  archiveaction: function (req, res) {
    archiveaction(req, res)
  }
}
module.exports = controller
