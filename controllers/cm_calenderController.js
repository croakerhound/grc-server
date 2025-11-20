process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var User = require('../models/user')
var crypto = require('crypto')

crypto.randomBytes(4).toString('hex')
var UserController = require('../controllers/usermanagement')
function cmlistcalenderquery (req, res) {
  UserController.cmlistcalenderquery(req, res)
}

function cmlinktoermDetails (req, res) {
  UserController.cmlinktoerm_details(req, res)
}

function cmlistcalendertreatmentrisk (req, res) {
  UserController.cmlistcalendertreatmentrisk(req, res)
}

function cmlistcalendercontrols (req, res) {
  UserController.cmlistcalendercontrols(req, res)
}

function cmlistcalenderpolicies (req, res) {
  UserController.cmlistcalenderpolicies(req, res)
}

function cmtestlistcalendercontrols (req, res) {
  UserController.cmtestlistcalendercontrols(req, res)
}
function cmlistcalenderriskdetails (req, res) {
  UserController.cmlistcalenderriskdetails(req, res)
}

function tasklistcalendercontrols (req, res) {
  UserController.tasklistcalendercontrols(req, res)
}
function cmNotificationcount (req, res) {
  var details = []
  var request = new Request('dbo.CM_Calendar', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    details.push(new User.cm_notificationcount(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cm_notificationcount')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('risk_moderator', TYPES.Int, req.body.id)
  request.addParameter('orgid', TYPES.Int, req.body.org_id)
  if (req.body.date) {
    request.addParameter('date', TYPES.VarChar, req.body.date)
  }
  dbConnector.callProcedure(request)
}
/** Calenderlist api end***/
var controller = {

  cmlistcalenderquery: function (req, res) {
    cmlistcalenderquery(req, res)
  },
  cmlinktoerm_details: function (req, res) {
    cmlinktoermDetails(req, res)
  },
  cmlistcalendertreatmentrisk: function (req, res) {
    cmlistcalendertreatmentrisk(req, res)
  },
  cmlistcalendercontrols: function (req, res) {
    cmlistcalendercontrols(req, res)
  },
  cmlistcalenderpolicies: function (req, res) {
    cmlistcalenderpolicies(req, res)
  },
  cmtestlistcalendercontrols: function (req, res) {
    cmtestlistcalendercontrols(req, res)
  },
  cmlistcalenderriskdetails: function (req, res) {
    cmlistcalenderriskdetails(req, res)
  },
  tasklistcalendercontrols: function (req, res) {
    tasklistcalendercontrols(req, res)
  },
  cm_notificationcount: function (req, res) {
    cmNotificationcount(req, res)
  }

}
module.exports = controller
