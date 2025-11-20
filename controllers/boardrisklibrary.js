var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Boardrisklibrary = require('../models/boardrisklibrary')
function getRecordCount (req, res, product, statementName, cb) {
  var record = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (record[0]) {
        return cb(record[0].recordcount)
      } else {
        return cb(0)
      }
    }
  })
  request.on('row', function (columns) {
    record.push(new Boardrisklibrary.getRecordCount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function listboardrisklibrary (req, res) {
  var products = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.searchkey !== '') {
        getRecordCount(req, res, req.body, 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: req.session.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        if (products.length > 0) {
          getRecordCount(req, res, req.body, 'Count', function (count) { // calls for getting the row count
            res.json([{ standards: products, count: count, perpage: req.session.perpage }]) // sending the response
            dbConnector.closeConnection(request.__connection)
          })
        } else {
          res.json([{ standards: products, count: 0, perpage: req.session.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        }
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Boardrisklibrary.listboardrisklibrary(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('Pagesize', TYPES.VarChar, req.session.perpage)
  request.addParameter('sort', TYPES.VarChar, req.body.sort)
  request.addParameter('sorder', TYPES.VarChar, req.body.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('language', TYPES.VarChar, req.body.language)

  dbConnector.callProcedure(request)
}
function boardriskcategory (req, res) {
  var products = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Boardrisklibrary.listboardrisklibrary(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'boardriskcategory')
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('language', TYPES.VarChar, req.body.language)

  dbConnector.callProcedure(request)
}
function boardobjectives (req, res) {
  var products = []
  var request = new Request('dbo.Boardrisk_library', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Boardrisklibrary.listboardrisklibrary(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'boardobjectives')
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('language', TYPES.VarChar, req.body.language)

  dbConnector.callProcedure(request)
}
function addboardrisk (req, res) {
  var boardrisk = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(boardrisk)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'addboardrisk')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('description', TYPES.VarChar, req.body.description)
  request.addParameter('dateapproved', TYPES.VarChar, req.body.dateapproved)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function addboardcategory (req, res) {
  var boardcategory = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(boardcategory)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'addboardcategory')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('board_risk_id', TYPES.Int, req.body.board_risk_id)
  request.addParameter('board_risk_category_id', TYPES.Int, req.body.board_risk_category_id)
  request.addParameter('boardobjective_id', TYPES.Int, req.body.boardobjective_id)
  request.addParameter('item', TYPES.VarChar, req.body.item)

  dbConnector.callProcedure(request)
}
function checkBeforeDeleteboardrisk (req, res) {
  var managerisks = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(managerisks)
    }
  })
  request.on('row', function (columns) {
    managerisks.push(new Boardrisklibrary.checkBeforeDeleteboardrisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'checkBeforeDeleteboardrisk')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('board_risk_id', TYPES.Int, req.body.board_risk_id)
  dbConnector.callProcedure(request)
}

function deleteboardrisk (req, res) {
  var managerisks = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var arrayofattrid = (managerisks[0].attrid).split(',')
      var i
      for (i in arrayofattrid) {
        if (arrayofattrid[i] == req.body.board_risk_id) {
          var index = arrayofattrid.indexOf(arrayofattrid[i])
          arrayofattrid.splice(index, 1)
        }
      }
      updateanddeleteboardrisk(req, res, (arrayofattrid.toString()), function (count) {
        res.json(managerisks) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    managerisks.push(new Boardrisklibrary.deleteboardrisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deleteboardrisk')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)

  dbConnector.callProcedure(request)
}
function updateanddeleteboardrisk (req, res, attrid, cb) {
  var record = []
  var request = new Request('dbo.Boardrisk_library', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'updateanddeleteboardrisk')
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('board_risk_id', TYPES.Int, req.body.board_risk_id)
  request.addParameter('attrid', TYPES.VarChar, attrid)
  dbConnector.callProcedure(request)
}
var controller = {
  listboardrisklibrary: function (req, res) {
    listboardrisklibrary(req, res)
  },
  boardriskcategory: function (req, res) {
    boardriskcategory(req, res)
  },
  boardobjectives: function (req, res) {
    boardobjectives(req, res)
  },
  addboardrisk: function (req, res) {
    addboardrisk(req, res)
  },
  addboardcategory: function (req, res) {
    addboardcategory(req, res)
  },
  checkBeforeDeleteboardrisk: function (req, res) {
    checkBeforeDeleteboardrisk(req, res)
  },
  deleteboardrisk: function (req, res) {
    deleteboardrisk(req, res)
  }
}
module.exports = controller
