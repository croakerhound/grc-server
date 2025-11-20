var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Mytask = require('../models/mytask')

function mytaskdetails (req, res) {
  var products = []
  var request = new Request('dbo.Mytask', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      cmScheduledanswers(req, res, function (answers) {
        res.json([{ scheduleresult: products, answers: answers }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Mytask.Scheduleresult(columns))
  })
  
  request.addParameter('StatementType', TYPES.VarChar, 'mytaskdetails')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('regulationsdetailsid', TYPES.Int, req.body.regulationsdetailsid)
  request.addParameter('page', TYPES.VarChar, req.body.page)

  dbConnector.callProcedure(request)
}

function cmScheduledanswers (req, res, cb) {
  var record = []
  var request = new Request('dbo.Mytask', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })

  request.on('row', function (columns) {
    record.push(new Mytask.Scheduledanswers(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'mytaskdetailsanswer')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('regulationsdetailsid', TYPES.Int, req.body.regulationsdetailsid)
  request.addParameter('page', TYPES.VarChar, req.body.page)
  dbConnector.callProcedure(request)
}

function mytaskdetailspolicies (req, res) {
  var products = []
  var request = new Request('dbo.Mytask', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      scheduledanswersPolicies(req, res, function (answers) {
        res.json([{ scheduleresult: products, answers: answers }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Mytask.Scheduleresult(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'mytaskdetailspolicies')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)

  request.addParameter('policies', TYPES.VarChar, (req.body.policies).toString())

  dbConnector.callProcedure(request)
}

function scheduledanswersPolicies (req, res, cb) {
  var record = []
  var request = new Request('dbo.Mytask', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })

  request.on('row', function (columns) {
    record.push(new Mytask.Scheduledanswers(columns))
  })
  
  request.addParameter('StatementType', TYPES.VarChar, 'scheduledanswers_policies')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('policies', TYPES.VarChar, (req.body.policies).toString())
  dbConnector.callProcedure(request)
}

var controller = {
  mytaskdetails: function (req, res) {
    mytaskdetails(req, res)
  },
  mytaskdetailspolicies: function (req, res) {
    mytaskdetailspolicies(req, res)
  }
}
module.exports = controller
