var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdoasset = require('../models/bdoasset')
var Bdoclauses = require('../models/bdoclauses')
var Identity = require('../models/identity')
var async = require('async')
var Commontbfields = require('../controllers/commontbfields')
var config = require('../config')
var fs = require('fs')
function addbdoclauses (req, res) {
  var countername = 'Bdoclauses'
  var prefix = config.bdoclause_prefix
  Commontbfields.counterid(req, res, countername, prefix, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Clauses', function (err, rowCount) {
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
    request.addParameter('StatementType', TYPES.VarChar, 'Insert')
    request.addParameter('clause_reference', TYPES.VarChar, req.body.clause_reference)
    request.addParameter('clausedescription', TYPES.VarChar, req.body.clause_description)
    request.addParameter('recommendedaction', TYPES.VarChar, req.body.recommendedaction)
    if (req.body.regulations) {
      request.addParameter('regulation', TYPES.VarChar, req.body.regulations.id)
    }
    if (req.body.best_practice) {
      request.addParameter('best_practice', TYPES.VarChar, req.body.best_practice.id)
    }
    if (req.body.internalprocedure) {
      request.addParameter('internal_procedure', TYPES.VarChar, req.body.internalprocedure.id)
    }
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)

    dbConnector.callProcedure(request)
  })
}
function updatebdoclauses (req, res) {
  var products = []
  var request = new Request('dbo.Clauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    products.push(new Bdoasset.update(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('clause_reference', TYPES.VarChar, req.body.clause_reference)
  request.addParameter('clausedescription', TYPES.VarChar, req.body.clause_description)
  request.addParameter('recommendedaction', TYPES.VarChar, req.body.recommendedaction)
  if (req.body.regulations) {
    request.addParameter('regulation', TYPES.VarChar, req.body.regulations.id)
  }
  if (req.body.best_practice) {
    request.addParameter('best_practice', TYPES.VarChar, req.body.best_practice.id)
  }
  if (req.body.internalprocedure) {
    request.addParameter('internal_procedure', TYPES.VarChar, req.body.internalprocedure.id)
  }
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}

function bdoupdateclause (req, res, details) {
  var products = []
  var request = new Request('dbo.Clauses', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdoclauses.bdoupdateclause(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

function uploadclauses (req, res, result, cb) {
  var count
  if (result['Clause Title']) {
    var countername = 'Bdoclauses'
    var prefix = config.bdoclause_prefix
    Commontbfields.counterid(req, res, countername, prefix, function (uploadcount) {
      var counter = uploadcount[0]
      var referenceno = uploadcount[1]
      var request = new Request('dbo.Clauses', function (err, rowCount) {
        if (err) {
          console.log(err)
          count = 0
          return cb(count)
        } else {
          count = 1
          dbConnector.closeConnection(request.__connection)
          return cb(count)
        }
      })
      var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
      var ip = req.session.ipaddress
      request.addParameter('StatementType', TYPES.VarChar, 'uploadclauses')
      request.addParameter('clause_reference', TYPES.VarChar, result['Clause Title'])
      request.addParameter('clausedescription', TYPES.VarChar, result['Clause Description'])
      request.addParameter('regulation', TYPES.VarChar, result['Legal and Regulatory'])
      request.addParameter('best_practice', TYPES.VarChar, result['Best Practices'])
      request.addParameter('internal_procedure', TYPES.VarChar, result['Policies and Procedures'])
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      request.addParameter('Name', TYPES.VarChar, countername)
      request.addParameter('Referenceno', TYPES.VarChar, referenceno)
      request.addParameter('Referencecount', TYPES.VarChar, counter)
      request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
      dbConnector.callProcedure(request)
    })
  } else {
    count = 0
    return cb(count)
  }
}

function bdoclauseregulatorydetails (req, res) {
  var products = []
  var request = new Request('dbo.Clauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdoclauses.getregulatorydetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'bdoclauseregulatorydetails')

  dbConnector.callProcedure(request)
}

var controller = {
  addbdoclauses: function (req, res) {
    addbdoclauses(req, res)
  },

  bdoupdateclause: function (req, res) {
    var details = {
      id: req.params.id
    }
    bdoupdateclause(req, res, details)
  },

  updatebdoclauses: function (req, res) {
    updatebdoclauses(req, res)
  },
  uploadclauses: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0

    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadclauses(req, res, eachresult, function (count) {
        originalcount = originalcount + count
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('err', err)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        fs.unlink('./uploads/' + req.file.filename, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted organisationreport')
        })
      }
    })
  },
  bdoclauseregulatorydetails: function (req, res) {
    bdoclauseregulatorydetails(req, res)
  }
}

module.exports = controller
