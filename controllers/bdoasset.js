var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdoasset = require('../models/bdoasset')
var Identity = require('../models/identity')
var Commontbfields = require('../controllers/commontbfields')
var config = require('../config')
function addbdoasset (req, res, details) {
  var countername = 'Bdoassets'
  var prefix = config.bdoasset_prefix
  Commontbfields.counterid(req, res, countername, prefix, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Bdoassets', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        res.send(myJsonString)
        dbConnector.closeConnection(request.__connection)
      }
    })

    request.on('row', function (columns) {
      products.push(new Identity(columns))
      myJsonString = JSON.stringify(products)
    })

    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('StatementType', TYPES.VarChar, 'Insert')

    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Type', TYPES.VarChar, details.type)
    request.addParameter('Category', TYPES.VarChar, details.category)
    request.addParameter('Owner', TYPES.VarChar, details.owner)
    request.addParameter('Propertyies', TYPES.VarChar, details.property)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    dbConnector.callProcedure(request)
  })
}

function bdoupdateasset (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdoassets', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdoasset.Bdoassetlist2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

function getassetCategory (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Bdoassets', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    if (statementName === 'getassetOwner') {
      products.push(new Bdoasset.getassetOwner(columns))
    } else {
      products.push(new Bdoasset.getassettyte(columns))
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function updatebdoasset (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdoassets', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    products.push(new Bdoasset.update(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('Title', TYPES.VarChar, details.title)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Type', TYPES.VarChar, details.type)
  request.addParameter('Category', TYPES.VarChar, details.category)
  request.addParameter('Owner', TYPES.VarChar, details.owner)
  request.addParameter('Propertyies', TYPES.VarChar, details.property)
  request.addParameter('id', TYPES.VarChar, details.id)
  dbConnector.callProcedure(request)
}

var controller = {
  addbdoasset: function (req, res) {
    var details = {
      title: req.body.title,
      description: req.body.description,
      type: req.body.type.id,
      category: req.body.category.id,
      property: req.body.property,
      languageid: req.body.languageid
    }
    addbdoasset(req, res, details)
  },

  bdoupdateasset: function (req, res) {
    var details = {
      id: req.params.id
    }
    bdoupdateasset(req, res, details)
  },
  getassettyte: function (req, res) {
    getassetCategory(req, res, 'getassettyte')
  },
  getassetCategory: function (req, res) {
    getassetCategory(req, res, 'getassetCategory')
  },
  getassetOwner: function (req, res) {
    getassetCategory(req, res, 'getassetOwner')
  },
  updatebdoasset: function (req, res) {
    var details = {
      id: req.params.id,
      title: req.body.title,
      description: req.body.description,
      type: req.body.type.id,
      category: req.body.category.id,
      property: req.body.property,
      languageid: req.body.languageid
    }
    updatebdoasset(req, res, details)
  }
}

module.exports = controller
