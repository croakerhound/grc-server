var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Identity = require('../models/identity')

var async = require('async')
var Cmclause = require('../models/cmclause')
var Organisationcontrol = require('../models/organisationcontrol')
var Commonfile = require('../controllers/commontbfields')
var btoa = require('btoa')
function cmvalidatedetails (req, res, spName, statementName) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
      mailtoActionowner(req, res, req.body.assignedto.id, req.body.risk_reference_number, statementName)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (statementName === 'Validatedetails') {
    request.addParameter('id', TYPES.Int, req.body.id)
  }

  request.addParameter('validate', TYPES.VarChar, req.body.validate)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('actionid', TYPES.Int, req.body.action_id)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('treatmentplan', TYPES.VarChar, req.body.treatmentplan)
  request.addParameter('treatmentplan_monitor', TYPES.VarChar, req.body.treatmentplan_monitor)
  request.addParameter('assignedto', TYPES.Int, req.body.assignedto.id)
  request.addParameter('validatedby', TYPES.Int, req.body.validatedby.id)
  request.addParameter('timeline', TYPES.VarChar, req.body.startondate)
  request.addParameter('cost', TYPES.Int, req.body.cost)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function mailtoActionowner (req, res, assignedto, riskReferenceNumber, statementName) {
  if (req.session.user[0].email_setting !== 'no_email') {
    if (statementName === 'Validatedetails') {
      var identifier = 'CM_CLAUSE_TREATMENT_VALIDATION'
    } else {
      identifier = 'GDPR_TREATMENT_VALIDATION'
    }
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
    request.addParameter('id', TYPES.VarChar, assignedto)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function cmgetactiondetails (req, res) {
  var products = []
  var request = new Request('dbo.Cmclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Cmclause.getactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getactiondetails')
  request.addParameter('clause_id', TYPES.VarChar, req.body.clause_id)
  if (req.body.risk_id[0]) {
    request.addParameter('risk_id', TYPES.VarChar, req.body.risk_id.toString())
  } else {
    request.addParameter('risk_id', TYPES.VarChar, 0)
  }
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)

  dbConnector.callProcedure(request)
}
function cmsavetreatmentstatus (req, res, spName, statementName) {
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var products = []
  var request = new Request(spName, function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  if (statementName === 'cmsavetreatmentstatus') {
    request.addParameter('id', TYPES.Int, req.body.clauseid)
  }
  request.addParameter('treatment', TYPES.VarChar, req.body.treatmentid)
  request.addParameter('Comment', TYPES.VarChar, req.body.remarks)
  request.addParameter('hourglassstatus', TYPES.VarChar, req.body.status)

  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function saveactiondetails (req, res, treatments, spName, statementName) {
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if ((!treatments.actionid) && (treatments.validatedby.id)) {
        mailtovalidatedByUser(req, res, treatments.validatedby.id, statementName)
      }
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  if (statementName !== 'gdprsaveactiondetails') {
    request.addParameter('id', TYPES.Int, req.body.clauseid)
  }
  request.addParameter('treatment', TYPES.Int, treatments.action_id)
  request.addParameter('treatmentplan', TYPES.VarChar, treatments.treatmentplan)
  request.addParameter('comment', TYPES.VarChar, treatments.comment)
  request.addParameter('treatmentplan_monitor', TYPES.VarChar, treatments.treatmentplan_monitor)
  request.addParameter('assignedto', TYPES.Int, treatments.assignedto.id)
  request.addParameter('validatedby', TYPES.Int, treatments.validatedby.id)
  request.addParameter('timeline', TYPES.VarChar, treatments.startondate)
  request.addParameter('cost', TYPES.Int, treatments.cost)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function decode (str, salt1, salt2) {
  var res1 = salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}
function mailtovalidatedByUser (req, res, riskmoderator, statementName) {
  if (req.session.user[0].email_setting !== 'no_email') {
    if (statementName === 'gdprsaveactiondetails') {
      var identifier = 'GDPR_VALIDATE_TREATMENT'
    } else {
      identifier = 'CM_VALIDATE_TREATMENT'
    }

    var products = []
    var request = new Request('dbo.Managerisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[name]', products[1].firstname)

        content = content.replace('[risk_id]', decode(req.body.clauseid, 'GTYR997FFDG', 'MNH887JGT'))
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
function trackerassessmentfilterdetails (req, res) {
  var products = []
  if (req.body.filtereddata) {
    async.each(req.body.filtereddata, function (product, callback) {
      saveassessmentfilter(req, res, product, function (count) {
        products = count
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(products)
      }
    })
  }
}

function saveassessmentfilter (req, res, product, cb) {
  var filter = []
  var request = new Request('dbo.Cmclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(filter)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Cmclause.getrisklibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savefilterdetails')
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  dbConnector.callProcedure(request)
}
function trackergetAssessmentFilter (req, res) {
  var filter = []

  var request = new Request('dbo.Cmclause', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Cmclause.getrisklibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getAssessmentFilter')
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function deleteremedialaction (req, res) {
  var products = []
  var request = new Request('dbo.Cmclause', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deleteremedialaction')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function cmuploadtreatment (req, res, spName, statementName) {
  // console.log('req.body',req.body)
  var products = []
  var request = new Request(spName, function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.actionid)
  if (req.file) {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('filelink', TYPES.VarChar, req.file.originalname)
  }
  dbConnector.callProcedure(request)
}

function allactiondetails (req, res) {
  var result2 = []
  async.each(req.body.control_details, function (product, callback) {
    getriskdetails(req, res, product, function (count2) {
      result2.push({ risk: count2 })
      callback()
    })
  }, function (err) {
    if (err) {
      console.log('A file failed to process')
    } else {
      res.json(result2)
    }
  })
}

function getriskdetails (req, res, product, cb) {
  var products = []
  if (product) {
    var request = new Request('dbo.Cmclause', function (err, rowCount) {
      if (err) {
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        return cb(products)
      }
    })
    request.on('row', function (columns) {
      products.push(new Cmclause.getriskdetails(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'getriskdetails')
    request.addParameter('id', TYPES.VarChar, product.id)
    request.addParameter('type', TYPES.VarChar, product.type)
    request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
    dbConnector.callProcedure(request)
  } else {
    return cb(products)
  }
}

function getmanageriskid (req, res) {
  var products = []
  async.each(req.body.risk_id, function (product, callback) {
    getmanageriskiddetails(req, res, product, function (count) {
      // products.push(count)
      products.push({ risk: count })
      callback()
    })
  }, function (err4) {
    if (err4) {
      console.log('A file failed to process')
    } else {
      res.json(products)
    }
  })
}

function getmanageriskiddetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Cmclause', function (err4, rowCount) {
    if (err4) {
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'getmanageriskiddetails')
  request.addParameter('id', TYPES.VarChar, product.org_risk_id)
  dbConnector.callProcedure(request)
}

var controller = {
  cmvalidatedetails: function (req, res) {
    cmvalidatedetails(req, res, 'dbo.Cmclause', 'Validatedetails')
  },
  gdprvalidatedetails: function (req, res) {
    cmvalidatedetails(req, res, 'dbo.Gdprtreatment', 'gdprvalidatedetails')
  },
  cmgetactiondetails: function (req, res) {
    cmgetactiondetails(req, res)
  },
  cmsavetreatmentstatus: function (req, res) {
    cmsavetreatmentstatus(req, res, 'dbo.Cmclause', 'cmsavetreatmentstatus')
  },
  gdprsavetreatmentstatus: function (req, res) {
    cmsavetreatmentstatus(req, res, 'dbo.Gdprtreatment', 'gdprsavetreatmentstatus')
  },
  cmsaveactiondetails: function (req, res) {
    
    if (req.body.treatments.actiontype === 'ermaction') {
      saveactiondetails(req, res, req.body.treatments, 'dbo.Cmclause', 'saveactiondetails')
    } else {
      saveactiondetails(req, res, req.body.treatments, 'dbo.Cmclause', 'cmsaveactiondetails')
    }
  },
  gdprsaveactiondetails: function (req, res) {
    saveactiondetails(req, res, req.body.treatments, 'dbo.Gdprtreatment', 'gdprsaveactiondetails')
  },
  trackerassessmentfilterdetails: function (req, res) {
    trackerassessmentfilterdetails(req, res)
  },
  trackergetAssessmentFilter: function (req, res) {
    trackergetAssessmentFilter(req, res)
  },
  deleteremedialaction: function (req, res) {
    deleteremedialaction(req, res)
  },
  cmuploadtreatment: function (req, res) {
    cmuploadtreatment(req, res, 'dbo.Cmclause', 'cmuploadtreatment')
  },
  gdpruploadtreatment: function (req, res) {
    cmuploadtreatment(req, res, 'dbo.Gdprtreatment', 'gdpruploadtreatment')
  },
  allactiondetails: function (req, res) {
    allactiondetails(req, res)
  },
  getmanageriskid: function (req, res) {
    getmanageriskid(req, res)
  }

}
module.exports = controller
