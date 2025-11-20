var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Organisationcontrol = require('../models/organisationcontrol')
var recordcount = require('../models/recordcount')

function archivedControlsList (req, res, details) {
  var products = []
  var request = new Request('dbo.Archived_risks_controls', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (details.searchkey !== '') {
        getRecordCountarchivedControls(req, res, details, 'Searcharchived_controls', function (count) { // calls for getting the row count
          res.json([{ controls: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCountarchivedControls(req, res, details, 'Countarchived_controls', function (count) { // calls for getting the row count
          res.json([{ controls: products, count: count, perpage: details.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Orgcontrols(columns))
  })
  request.addParameter('Orgid', TYPES.VarChar, details.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'Paginationcontrols')
  request.addParameter('pagenumber', TYPES.VarChar, details.pageno)
  request.addParameter('pagesize', TYPES.VarChar, details.perpage)
  request.addParameter('sort', TYPES.VarChar, details.sort)
  request.addParameter('sorder', TYPES.VarChar, details.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, details.searchkey)
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}

function getRecordCountarchivedControls (req, res, product, statementName, cb) {
  var record = []

  var request = new Request('dbo.Archived_risks_controls', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('Module', TYPES.VarChar, product.module)
  if (product.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }

  dbConnector.callProcedure(request)
}

var controller = {
  archived_controls_list: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
      module: req.body.module
    }

    archivedControlsList(req, res, details)
  }
}
module.exports = controller
