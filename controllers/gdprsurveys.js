var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Surveys = require('../models/gdprsurveys')
var async = require('async')

function getgdprQuestions (req, res) {
  var products = []
  var request = new Request('dbo.Gdpr_survey', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (product, callback) {
        selectresponse(req, res, product, function (count) {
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
    products.push(new Surveys.getgdpr_questions(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getgdpr_questions')
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('userrole_id', TYPES.Int, req.body.userrole_id)
  dbConnector.callProcedure(request)
}

function selectresponse (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Gdpr_survey', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      product.response = products
      dbConnector.closeConnection(request.__connection)
      return cb(product)
    }
  })
  request.on('row', function (columns) {
    products.push(new Surveys.selectresponse(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'selectresponse')
  request.addParameter('id', TYPES.VarChar, product.id)
  dbConnector.callProcedure(request)
}

function savegdprsurvey (req, res) {
  async.each(req.body.survey_details, function (value, callback) {
    saveresult(req, res, value, req.body.type, req.body.organisation_id, function (output3) {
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

function saveresult (req, res, value, type, orgId, cb) {
  var products = []
  if (value.surveyrating_id) {
    var request = new Request('dbo.Gdpr_survey', function (err, rowCount) {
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
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    dbConnector.callProcedure(request)
  } else {
    return cb(products)
  }
}

function gdprassessmentallResults (req, res, details) {
  var products = []
  var request = new Request('dbo.Gdpr_survey', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Surveys.gdprassessmentall_results(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdprassessmentall_results')
  request.addParameter('id', TYPES.VarChar, req.body.organisation_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
var controller = {
  getgdpr_questions: function (req, res) {
    getgdprQuestions(req, res)
  },
  savegdprsurvey: function (req, res) {
    savegdprsurvey(req, res)
  },
  gdprassessmentall_results: function (req, res) {
    gdprassessmentallResults(req, res)
  }

}
module.exports = controller
