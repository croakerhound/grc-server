var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var fs = require('fs')
var config = require('../config')
var InternalauditController = require('../controllers/internalaudit')
function validatecomplianceNonConformity (req, res) {
  var request = new Request('dbo.Compliance_non_conformities', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json([])
      dbConnector.closeConnection(request.__connection)
      if (req.body.status === '100') {
        InternalauditController.mailtovalidated_by_useraftercompleted(req, res, req.body.validatedby, req.body.title)
      }
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'validatecompliance_non_conformity')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  request.addParameter('compliance_id', TYPES.Int, req.body.compliance_id)
  request.addParameter('remedialactionid', TYPES.Int, req.body.remedialactionid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function compliancesavefollowupdetails (req, res) {
  InternalauditController.compliancesavefollowupdetails(req, res)
}

function complianceRemedialdetails (req, res) {
  InternalauditController.compliance_remedialdetails(req, res)
}
function deleteimagecompliance (req, res) {
  var products = []
  var request = new Request('dbo.Compliance_non_conformities', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)

      if (req.body.item === 'conformity' || req.body.item === 'recommendations' || req.body.item === 'followup' || req.body.item === 'remarks_cnc') {
        var table = 'compliance_non_conformities'
      }

      fs.unlink(config.fileuploadpath + table + '/' + req.body.orgid + '/' + req.body.id + '/' + req.body.item + '/' +
      req.body.filename, function (error) {
        if (error) {
          throw error
        }
      })
    }
  })
  request.addParameter('item', TYPES.VarChar, req.body.item)
  request.addParameter('StatementType', TYPES.VarChar, 'deleteimagecompliance')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function compliancepreviousstatuses (req, res) {
  InternalauditController.compliancepreviousstatuses(req, res)
}
var controller = {
  validatecompliance_non_conformity: function (req, res, result) {
    validatecomplianceNonConformity(req, res)
  },
  compliancesavefollowupdetails: function (req, res, result) {
    compliancesavefollowupdetails(req, res)
  },
  compliance_remedialdetails: function (req, res, result) {
    complianceRemedialdetails(req, res)
  },
  deleteimagecompliance: function (req, res) {
    deleteimagecompliance(req, res)
  },
  compliancepreviousstatuses: function (req, res) {
    compliancepreviousstatuses(req, res)
  }

}
module.exports = controller
