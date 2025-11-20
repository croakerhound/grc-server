var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var async = require('async')

var Statementofapplicability = require('../models/statementofapplicability')
function submitrequirement (req, res) {
  var requirement = []
  var request = new Request('dbo.Statementofapplicability', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(requirement)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    requirement.push(new Statementofapplicability.submitrequirement(columns))
  })
  console.log('req.body.id', req.body.status)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'submitrequirement')
  request.addParameter('name', TYPES.VarChar, req.body.statement)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function requirements (req, res) {
  var theme = []
  var request = new Request('dbo.Statementofapplicability', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new Statementofapplicability.requirements(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'requirements')
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
function savecomment (req, res) {
  var theme = []
  var request = new Request('dbo.Statementofapplicability', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'savecomment')
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function getcomments (req, res) {
  var theme = []
  var request = new Request('dbo.Statementofapplicability', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new Statementofapplicability.getcomments(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getcomments')
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function savefiledetails (req, res, data, cb) {
  var request = new Request('dbo.Statementofapplicability', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb([])
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savefiledetails')
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  request.addParameter('statement_of_applicability_id', TYPES.Int, req.body.statement_of_applicability_id)
  request.addParameter('repository_theme_id', TYPES.Int, data.themeid)
  request.addParameter('repository_files_id', TYPES.Int, data.sectionid)
  request.addParameter('checked', TYPES.VarChar, data.checked)
  dbConnector.callProcedure(request)
}

function getfiles (req, res, data) {
  var theme = []
  var request = new Request('dbo.Statementofapplicability', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(theme)
    }
  })

  request.on('row', function (columns) {
    theme.push(new Statementofapplicability.getfiles(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getfiles')
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
var controller = {
  submitrequirement: function (req, res) {
    submitrequirement(req, res)
  },
  requirements: function (req, res) {
    requirements(req, res)
  },
  savecomment: function (req, res) {
    savecomment(req, res)
  },
  getcomments: function (req, res) {
    getcomments(req, res)
  },
  savefiledetails: function (req, res) {
    async.each(req.body.details, function (data, callback) {
      savefiledetails(req, res, data, function (output) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.send([])
      }
    })
  },
  getfiles: function (req, res) {
    getfiles(req, res)
  }
}
module.exports = controller
