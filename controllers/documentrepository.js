var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Documentrepository = require('../models/documentrepository')

function documentrepoUpload (req, res) {
  var theme = []
  var filesize = ((req.file.size) / (1024 * 1024)).toFixed(2)
  var request = new Request('dbo.Documentrepository', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new Documentrepository.documentrepoUpload(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'documentrepoUpload')
  request.addParameter('sectionid', TYPES.Int, req.body.sectionid)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('filesize', TYPES.VarChar, filesize)
  request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
  dbConnector.callProcedure(request)
}

var controller = {

  documentrepoUpload: function (req, res) {
    documentrepoUpload(req, res)
  }
}
module.exports = controller
