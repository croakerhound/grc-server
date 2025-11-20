var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Objective = require('../models/objective')
function objectives (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Objective', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Objective.controlobjectived(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Objectives')
  dbConnector.callProcedure(request)
}
var controller = {
  objectives: function (req, res) {
    objectives(req, res)
  }
}
module.exports = controller
