var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Organisationcontrol = require('../models/organisationcontrol')

var Gdprincidentmanagement = require('../models/risktracker')
var async = require('async')
var Identity = require('../models/identity')
var Commonfile = require('../controllers/commontbfields')
function gdprsaveincidentmanagementdetails (req, res) {
  var departments = []
  var request = new Request('dbo.Gdprincidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(departments)
      if (req.body.validatedby2) {
        if (!req.body.incidentmanagementid && req.session.user[0].id != req.body.validatedby2.id) {
          mailtovalidatedByUser(req, res, req.body.validatedby2.id, req.body.title)
        }
      }
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'saveincidentmanagementdetails')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('incident_id', TYPES.Int, req.body.incidentid)
  request.addParameter('incident_classified', TYPES.VarChar, req.body.incident_classified)
  request.addParameter('timelineagreed', TYPES.VarChar, req.body.timelineagreed)
  request.addParameter('action_tracking', TYPES.VarChar, req.body.actiontracking)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  if (req.body.closedby) {
    request.addParameter('closed_by', TYPES.Int, req.body.closedby.id)
  }
  request.addParameter('date_closed', TYPES.VarChar, req.body.dateclosed)
  request.addParameter('follow_up', TYPES.VarChar, req.body.followup)
  request.addParameter('remedial_action_plan', TYPES.VarChar, req.body.remedialactionplan)
  request.addParameter('track', TYPES.VarChar, req.body.track)
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.Int, req.body.languageid)
  request.addParameter('remarks', TYPES.VarChar, req.body.remarks)
  if (req.body.incidentmanagementid) {
    request.addParameter('incidentmanagementid', TYPES.Int, req.body.incidentmanagementid)
  }
  if (req.body.actionowner) {
    request.addParameter('actionowner', TYPES.Int, req.body.actionowner.id)
  }
  if (req.body.validatedby2) {
    request.addParameter('validatedby', TYPES.Int, req.body.validatedby2.id)
  }
  request.addParameter('validate', TYPES.VarChar, req.body.validate2)
  request.addParameter('status_update', TYPES.VarChar, req.body.status_update)
  request.addParameter('update_date1', TYPES.VarChar, req.body.updatedate1)
  request.addParameter('update_date2', TYPES.VarChar, req.body.updatedate2)
  request.addParameter('update_date3', TYPES.VarChar, req.body.updatedate3)
  dbConnector.callProcedure(request)
}
function mailtovalidatedByUser (req, res, riskmoderator, title) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier = 'VALIDATE_OBSERVATION_INCIDENT'
    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[name]', products[1].firstname)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Organisationcontrol.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskmoderator)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function gdprreportmappingelem (req, res, product) {
  var products = []
  var request = new Request('dbo.Gdprincidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []

      async.each(products, function (item, callback) {
        gdprreportalldetails(req, res, item, function (count) {
          result.push(count)
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(result)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Gdprincidentmanagement.Reportmappingelem(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdprreportmappingelem')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, product.orgid)
  
  dbConnector.callProcedure(request)
}
// selecting mapping elements description
function gdprreportalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Gdprincidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var output = { tabledetails: product, mappingelements: products }
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Gdprincidentmanagement.Reportalldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdprreportalldetails')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('listreport', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}
function gdprsurveyquestions (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Gdprincidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        addsurveyresponse(req, res, details.rating[j], details, products[0].id)
      }

      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'gdprsurveyquestions')
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('id', TYPES.VarChar, req.body.questionid)
  request.addParameter('data', TYPES.VarChar, req.body.data)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function addsurveyresponse (req, res, details, detailsapi, questionid) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }
  var request = new Request('dbo.Gdprincidentmanagements', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  
  request.addParameter('StatementType', TYPES.VarChar, 'addsurveyresponse')
  if (details.id != '') {
    request.addParameter('id', TYPES.Int, details.id)
  }
  request.addParameter('response', TYPES.VarChar, response)
  request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  request.addParameter('questionid', TYPES.Int, questionid)
  dbConnector.callProcedure(request)
}
var controller = {
  gdprsaveincidentmanagementdetails: function (req, res) {
    gdprsaveincidentmanagementdetails(req, res)
  },
  gdprreportmappingelem: function (req, res) {
    var product = {
      orgid: req.body.orgid
    }
    gdprreportmappingelem(req, res, product)
  },
  gdprsurveyquestions: function (req, res) {
    var details = {
      addquestion: req.body.addquestion,
      orgid: req.body.orgid,
      id: req.body.id,
      rating: req.body.rating
    }
    gdprsurveyquestions(req, res, details)
  }
}
module.exports = controller
