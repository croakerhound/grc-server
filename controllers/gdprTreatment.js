var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var GdprTreatment = require('../models/gdprTreatment')
function gdprtreatmentdetails (req, res) {
  var products = []
  var request = new Request('dbo.Gdprtreatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new GdprTreatment.gdprtreatmentdetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'gdprtreatmentdetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function gdprRtphistory (req, res) {
  var products = []
  res.json(products)
}
var controller = {
  gdprtreatmentdetails: function (req, res) {
    gdprtreatmentdetails(req, res)
  },
  gdpr_rtphistory: function (req, res) {
    gdprRtphistory(req, res)
  }
}
module.exports = controller
