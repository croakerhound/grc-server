var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var async = require('async')

var Incidentmanagementteam = require('../models/incidentmanagementteam')

function allincidentmanagementteam (req, res, product) {
  var products = []
  var request = new Request('dbo.Incidentmanagementteams', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (product2, callback) {
        selectalldetails(req, res, product2, function (result) {
          product2.subteamdetails = result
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
    products.push(new Incidentmanagementteam.allincidentmanagementteam(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'allincidentmanagementteam')
  request.addParameter('id', TYPES.VarChar, req.body.im_id)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}

function selectalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Incidentmanagementteams', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var output = products
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Incidentmanagementteam.allincidentmanagementteam(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'selectalldetails')
  request.addParameter('id', TYPES.VarChar, req.body.im_id)
  request.addParameter('imu_id', TYPES.VarChar, product.imu_id)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}
function selectincidentmanagementteam (req, res, product) {
  var products = []
  var request = new Request('dbo.Incidentmanagementteams', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Incidentmanagementteam.selectincidentmanagementteam(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'selectincidentmanagementteam')
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}

function addimsubteam (req, res, statementName) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Incidentmanagementteams', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Incidentmanagementteam.addimteam(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (statementName != 'addimteam') {
    if (req.body.id) {
      request.addParameter('id', TYPES.VarChar, req.body.id)
    }
  }
  if (statementName == 'addimsubteam' || statementName == 'addimteam') {
    if (statementName == 'addimteam') {
      if (req.body.imu_id) {
        request.addParameter('imu_id', TYPES.VarChar, req.body.imu_id)
      }
    } else {
      request.addParameter('imu_id', TYPES.VarChar, req.body.imu_id)
    }
  }
  if (statementName != 'addimmanager') {
    request.addParameter('im_id', TYPES.VarChar, req.body.im_id)
  }

  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('Createdby', TYPES.VarChar, req.body.userid)
  request.addParameter('Name', TYPES.VarChar, req.body.name)
  request.addParameter('Position', TYPES.VarChar, req.body.position)
  request.addParameter('Phone', TYPES.VarChar, req.body.phone)
  request.addParameter('Email', TYPES.VarChar, req.body.email)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  dbConnector.callProcedure(request)
}

function deletesubteam (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Incidentmanagementteams', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)

  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}
function selectimt_sub (req, res, product) {
  var products = []
  var request = new Request('dbo.Incidentmanagementteams', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Incidentmanagementteam.selectincidentmanagementteam(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'selectimt_sub')
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('im_id', TYPES.VarChar, req.body.im_id)
  dbConnector.callProcedure(request)
}
var controller = {
  allincidentmanagementteam: function (req, res) {
    allincidentmanagementteam(req, res)
  },
  addimmanager: function (req, res) {
    addimsubteam(req, res, 'addimmanager')
  },
  selectincidentmanagementteam: function (req, res) {
    selectincidentmanagementteam(req, res)
  },
  addimteam: function (req, res) {
    addimsubteam(req, res, 'addimteam')
  },
  addimsubteam: function (req, res) {
    addimsubteam(req, res, 'addimsubteam')
  },
  deletesubteam: function (req, res) {
    deletesubteam(req, res, 'deletesubteam')
  },
  deletesubteamdetails: function (req, res) {
    deletesubteam(req, res, 'deletesubteamdetails')
  },
  addimt_sub: function (req, res) {
    addimsubteam(req, res, 'addimt_sub')
  },
  selectimt_sub: function (req, res) {
    selectimt_sub(req, res)
  },
  deleteimt_sub: function (req, res) {
    deletesubteam(req, res, 'deleteimt_sub')
  }
}
module.exports = controller
