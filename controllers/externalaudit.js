var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Externalaudit = require('../models/externalaudit')
var config = require('../config')
var Organisationcontrol = require('../models/organisationcontrol')
var InternalauditController = require('../controllers/internalaudit')
var Commonfile = require('../controllers/commontbfields')
function saveexternalaudit (req, res) {
  var risk = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Externalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risk)
      if (!req.body.id) {
        InternalauditController.mailtovalidated_by_user(req, res, req.body.validatedby.id, req.body.title, 'VALIDATE_OBSERVATION_EXTERNAL')
      }
      if (req.body.notifymoderator === true && req.body.riskmoderator) {
        linkwithermemail(req, res, risk[0].id)
      }
    }
  })
  request.on('row', function (columns) {
    risk.push(new Externalaudit.saveexternalaudit(columns))
  })
  if (req.body.riskrating) {
    request.addParameter('riskrating', TYPES.Int, req.body.riskrating.id)
  }
  if (req.body.risk) {
    request.addParameter('risk', TYPES.Int, req.body.risk.id)
  }
  if (req.body.control) {
    request.addParameter('control', TYPES.Int, req.body.control.control_id)
  }
  request.addParameter('StatementType', TYPES.VarChar, 'saveexternalaudit')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('departmenthead', TYPES.Int, req.body.departmenthead.id)
  request.addParameter('detailedobservation', TYPES.VarChar, req.body.detailedobservation)
  request.addParameter('impact', TYPES.VarChar, req.body.impact)
  request.addParameter('recommendations', TYPES.VarChar, req.body.recommendations)
  request.addParameter('remedialactionplan', TYPES.VarChar, req.body.remedialactionplan)
  request.addParameter('actionowner', TYPES.Int, req.body.actionowner.id)
  request.addParameter('timelineagreed', TYPES.VarChar, req.body.timelineagreed)
  request.addParameter('cost', TYPES.VarChar, req.body.cost)
  request.addParameter('validatedby', TYPES.Int, req.body.validatedby.id)
  request.addParameter('type', TYPES.Int, req.body.trackeroption.reference_id)
  request.addParameter('assertion', TYPES.Int, req.body.Assertions)
  request.addParameter('frameworkreference', TYPES.Int, req.body.Frameworkreferences)
  request.addParameter('framework', TYPES.Int, req.body.Framework)
  request.addParameter('riskcategory', TYPES.Int, req.body.Category)
  request.addParameter('department', TYPES.Int, req.body.Departments)
  request.addParameter('location', TYPES.Int, req.body.Location)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Name', TYPES.VarChar, 'externalaudit')
  request.addParameter('prefix', TYPES.VarChar, req.session.prefix + '-' + config.bdo_ea_prefix + '-')
  request.addParameter('link_to_erm', TYPES.VarChar, req.body.linktoerm)
  if (req.body.riskmoderator) {
    request.addParameter('risk_moderator', TYPES.Int, req.body.riskmoderator.id)
  }
  request.addParameter('notify_moderator', TYPES.VarChar, req.body.notifymoderator)
  dbConnector.callProcedure(request)
}

function linkwithermemail (req, res, externalAuditId) {
  if (req.session.user[0].email_setting != 'no_email') {
    var identifier = 'LINK_WITH_ERM'
    var products = []
    var request = new Request('dbo.Externalaudit', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (products != '') {
          var content = products[0].description
          content = content.replace('[name]', products[1].firstname)
          Commonfile.nodeMailerFun(products, content)
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectemaildetails')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, req.body.riskmoderator.id)
    request.addParameter('external_audit_id', TYPES.VarChar, externalAuditId)

    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function modifyexternalaudit (req, res) {
  var audit = []
  var request = new Request('dbo.Externalaudit', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(audit)
    }
  })
  request.on('row', function (columns) {
    audit.push(new Externalaudit.modifyexternalaudit(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'modifyexternalaudit')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}

function validateexternalaudit (req, res) {
  InternalauditController.validateexternalaudit(req, res)
}
function externalsavefollowupdetails (req, res) {
  InternalauditController.externalsavefollowupdetails(req, res)
}

function externalactiondetails (req, res) {
  InternalauditController.externalactiondetails(req, res)
}
function externalpreviousstatuses (req, res) {
  InternalauditController.externalpreviousstatuses(req, res)
}
var controller = {
  saveexternalaudit: function (req, res) {
    saveexternalaudit(req, res)
  },
  modifyexternalaudit: function (req, res) {
    modifyexternalaudit(req, res)
  },
  validateexternalaudit: function (req, res, result) {
    validateexternalaudit(req, res)
  },

  externalsavefollowupdetails: function (req, res, result) {
    externalsavefollowupdetails(req, res)
  },
  externalactiondetails: function (req, res, result) {
    externalactiondetails(req, res)
  },
  externalpreviousstatuses: function (req, res, result) {
    externalpreviousstatuses(req, res)
  }

}
module.exports = controller
