var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Surveys = require('../models/surveys')
var async = require('async')

function savesurveyresult (req, res) {
  async.each(req.body.survey_details, function (value, callback) {
    saveresult(req, res, value, req.body.type, req.body.organisation_id, req.body.regulatory_id, function (output3) {
      callback()
    })
  }, function (err) {
    if (err) {
      console.log('A file failed to process')
    } else {
      res.send([])
    }
  })
}
function saveresult (req, res, value, type, orgId, regulatoryId, cb) {
  var products = []
  if (value.surveyrating_id) {
    var request = new Request('dbo.Surveys', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        return cb(products)
      }
    })
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    request.addParameter('StatementType', TYPES.VarChar, 'saveresult')
    request.addParameter('organisation_id', TYPES.Int, orgId)
    request.addParameter('user_id', TYPES.VarChar, req.body.userid)
    request.addParameter('surveyrating_id', TYPES.Int, value.surveyrating_id)
    request.addParameter('type', TYPES.VarChar, type)
    request.addParameter('question_id', TYPES.Int, value.id)
    request.addParameter('regulatory_id', TYPES.VarChar, regulatoryId)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    dbConnector.callProcedure(request)
  } else {
    return cb(products)
  }
}
function getregulatorydetailsByid (req, res) {
  var products = []
  var request = new Request('dbo.Surveys', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (item, callback) {
        getregulatoryquestionsByid(req, res, item, function (count) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(products)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Surveys.getregulatorydetails_byid(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getregulatorydetails_byid')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function getregulatoryquestionsByid (req, res, item, cb) {
  var getregulatoryquestions = []
  var request = new Request('dbo.Surveys', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (getregulatoryquestions == '') {
        getregulatoryquestions = [{ id: '' }]
      }
      item.details.questions = getregulatoryquestions
      return cb(item)
    }
  })
  request.on('row', function (columns) {
    getregulatoryquestions.push(new Surveys.getregulatoryquestions_byid(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getregulatoryquestions_byid')
  request.addParameter('id', TYPES.Int, item.details.id)
  request.addParameter('table', TYPES.VarChar, item.type)
  request.addParameter('user_id', TYPES.VarChar, req.body.userid)
  request.addParameter('userrole_id', TYPES.VarChar, req.body.userrole_id)
  dbConnector.callProcedure(request)
}
var controller = {
  savesurveyresult: function (req, res) {
    savesurveyresult(req, res)
  },
  getregulatorydetails_byid: function (req, res) {
    getregulatorydetailsByid(req, res)
  }
}
module.exports = controller
