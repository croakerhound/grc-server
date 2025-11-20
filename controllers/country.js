var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Country = require('../models/country')
var Identity = require('../models/identity')
function listAllCountries (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Countries', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Country(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'SelectAll')
  dbConnector.callProcedure(request)
}

function addcountry (req, res, count) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Countries', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, count.name)
  request.addParameter('Iso_code', TYPES.VarChar, count.iso_code)
  request.addParameter('Dialing_code', TYPES.VarChar, count.dialing_code)
  request.addParameter('Languageid', TYPES.Int, count.languageid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function updatecountry (req, res, count) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Countries', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Country(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, count.id)
  request.addParameter('Name', TYPES.VarChar, count.name)
  request.addParameter('Iso_code', TYPES.VarChar, count.iso_code)
  request.addParameter('Dialing_code', TYPES.VarChar, count.dialing_code)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
var controller = {
  listAllCountries: function (req, res) {
    listAllCountries(req, res)
  },
  addcountry: function (req, res) {
    var count = {
      name: req.body.name,
      iso_code: req.body.iso_code,
      dialing_code: req.body.dialing_code,
      languageid: req.body.languageid
    }
    addcountry(req, res, count)
  },
  updatecountry: function (req, res) {
    var count = {
      id: req.params.id,
      name: req.body.name,
      iso_code: req.body.iso_code,
      dialing_code: req.body.dialing_code

    }
    updatecountry(req, res, count)
  }
}
module.exports = controller
