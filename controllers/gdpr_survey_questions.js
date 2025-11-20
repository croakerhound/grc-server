var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Gdpr_survey_questions = require('../models/gdpr_survey_questions')

var Commonfile = require('../controllers/commontbfields')
function listsurveyquestions (req, res, product) {
  var products = []
  var request = new Request('dbo.Gdpr_survey_question', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Commonfile.getRecordCount(req, res, product, 'dbo.Gdpr_survey_question', 'Search', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        Commonfile.getRecordCount(req, res, product, 'dbo.Gdpr_survey_question', 'Count', function (count) { // calls for getting the row count
          res.json([{ risks: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Gdpr_survey_questions.Bdorisklist(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  dbConnector.callProcedure(request)
}
function gdprSurveyQuestionsresponsedetails (req, res, details) {
  var products = []
  var request = new Request('dbo.Gdpr_survey_question', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Gdpr_survey_questions.gdpr_survey_questionsresponsedetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdpr_survey_questionsresponsedetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function gdprDeletesurveyrating (req, res, details) {
  var products = []
  var request = new Request('dbo.Gdpr_survey_question', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdpr_deletesurveyrating')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function deletegdprSurveyQuestion (req, res, details) {
  var products = []
  var request = new Request('dbo.Gdpr_survey_question', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletegdpr_survey_question')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
var controller = {
  listsurveyquestions: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listsurveyquestions(req, res, product)
  },
  gdpr_survey_questionsresponsedetails: function (req, res) {
    gdprSurveyQuestionsresponsedetails(req, res)
  },
  gdpr_deletesurveyrating: function (req, res) {
    gdprDeletesurveyrating(req, res)
  },
  deletegdpr_survey_question: function (req, res) {
    deletegdprSurveyQuestion(req, res)
  }

}
module.exports = controller
