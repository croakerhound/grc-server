var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var config = require('../config')
var Commontbfields = require('../controllers/commontbfields')
var Identity = require('../models/identity')
var Organisationcontrol = require('../models/organisationcontrol')
function ccaddorgcontrol (req, res, details) {
  var countername = 'cc_managecontrol'
  var prefix = details.prefix + '-' + config.bdo_cm_control_prefix
  Commontbfields.counteridorganisation(req, res, countername, prefix, details.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.CMorganisationcontrol', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)

        res.json(products)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('orgid', TYPES.VarChar, details.org_id)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('StatementType', TYPES.VarChar, 'Addcontrolsoforg')
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Objective_id', TYPES.VarChar, details.objective)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    request.addParameter('control_rolestatus', TYPES.VarChar, req.body.control_rolestatus)
    dbConnector.callProcedure(request)
  })
}
function ccmodifycontrols (req, res) {
  var modifycontroldetails = []
  var request = new Request('dbo.CMorganisationcontrol', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(modifycontroldetails)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type == 'cm_summary_of_deficiencies') {
      modifycontroldetails.push(new Organisationcontrol.cm_deficiencies_details(columns))
    } else {
      modifycontroldetails.push(new Organisationcontrol.modifycontroldetails(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'modifycontroldetails')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('id', TYPES.Int, req.body.control_id)
  dbConnector.callProcedure(request)
}
var controller = {
  ccaddorgcontrol: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      description: req.body.description,
      title: req.body.title,
      objective: req.body.objective,
      languageid: req.body.languageid,
      prefix: req.body.prefix

    }
    ccaddorgcontrol(req, res, details)
  },
  ccmodifycontrols: function (req, res) {
    ccmodifycontrols(req, res)
  }
}
module.exports = controller
