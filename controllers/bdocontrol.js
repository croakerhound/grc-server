var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var config = require('../config')
var Identity = require('../models/identity')
var Bdocontrol = require('../models/bdocontrol')

var Commontbfields = require('../controllers/commontbfields')
function addbdocontrol (req, res, details) {
  var countername = 'Bdocontrol'
  var prefix = config.bdocontrol_prefix
  Commontbfields.counterid(req, res, countername, prefix, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Bdocontrols', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        res.json(products)
        dbConnector.closeConnection(request.__connection)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('StatementType', TYPES.VarChar, 'Insertcontrol')
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Objectiveid', TYPES.VarChar, details.objective)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Category', TYPES.VarChar, details.category)

    dbConnector.callProcedure(request)
  })
}

function updatebdocontrol (req, res, details) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Bdocontrols', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatecontrol')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Title', TYPES.VarChar, details.title)
  request.addParameter('Objectivename', TYPES.VarChar, details.objective)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('Category', TYPES.VarChar, details.category)
  dbConnector.callProcedure(request)
}
function bdoupdatelist (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Bdocontrols', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdocontrol.Bdocontroldetails(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

var controller = {

  addbdocontrol: function (req, res) {
    var details = {
      title: req.body.title,
      description: req.body.description,
      frequency: req.body.frequency,
      objective: req.body.objective,
      type: req.body.type,
      languageid: req.body.languageid,
      category: req.body.category

    }
    addbdocontrol(req, res, details)
  },
  updatebdocontrol: function (req, res) {
    var details = {
      id: req.params.id,
      title: req.body.title,
      description: req.body.description,
      objective: req.body.objective,
      frequency: req.body.frequency,
      type: req.body.type,
      category: req.body.category
    }
    updatebdocontrol(req, res, details)
  },
  bdoupdatelist: function (req, res) {
    var details = {
      id: req.params.id
    }
    bdoupdatelist(req, res, details)
  }
}
module.exports = controller
