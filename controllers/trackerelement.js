var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Trackerelement = require('../models/trackerelement')
var recordcount = require('../models/recordcount')
var async = require('async')
function linkrisksorg (req, res) {
  var products = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Trackerelement.linkrisksorg(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'linkrisksorg')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function trackerelements (req, res) {
  var products = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      getRecordCount(req, res, function (count) { // calls for getting the row count
        res.json([{ standards: products, count: count, perpage: req.session.perpage }]) // sending the response
        dbConnector.closeConnection(request.__connection)
      })
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Trackerelement.trackerelements(columns))
  })
  if (req.body.filter) {
    if (req.body.filter.type) {
      request.addParameter('identifier', TYPES.VarChar, req.body.filter.type.identifier)
    }
    if (req.body.filter.type2) {
      request.addParameter('identifier', TYPES.VarChar, req.body.filter.type2.identifier)
    }
  }
  request.addParameter('StatementType', TYPES.VarChar, 'trackerelements')
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchcom)
  request.addParameter('Pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('Pagesize', TYPES.VarChar, req.session.perpage)
  request.addParameter('id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}
function getRecordCount (req, res, cb) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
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
  if (req.body.filter) {
    if (req.body.filter.type) {
      request.addParameter('identifier', TYPES.VarChar, req.body.filter.type.identifier)
    }
    if (req.body.filter.type2) {
      request.addParameter('identifier', TYPES.VarChar, req.body.filter.type2.identifier)
    }
  }
  request.addParameter('StatementType', TYPES.VarChar, 'Count')
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchcom)
  request.addParameter('id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}

function saveconfirmedRisk (req, res, eachRisk, statementName, cb) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (record[0]) {
        eachRisk.tracker_table_id = record[0].count
      }
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('tracker_element_id', TYPES.Int, req.body.tracker_element_id)
  if (statementName === 'saveconfirmed_control') {
    request.addParameter('control_id', TYPES.Int, eachRisk.controls.id)
  } else {
    if (eachRisk.risks) {
      request.addParameter('org_risk_id', TYPES.Int, eachRisk.risks.id)
    }
  }

  request.addParameter('tracker_type', TYPES.VarChar, req.body.type)
  request.addParameter('tracker_table_id', TYPES.Int, eachRisk.tracker_table_id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function savecontrolstatus (req, res, eachControl, cb) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savecontrolstatus')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  if (eachControl.controls) {
    request.addParameter('control_id', TYPES.Int, eachControl.controls.id)
  }
  request.addParameter('controlstatus', TYPES.VarChar, req.body.controlstatus)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function schedulerisk (req, res, eachRisk, cb) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)

      return cb(record)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'schedulerisk')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('org_risk_id', TYPES.Int, eachRisk.risks.id)
  dbConnector.callProcedure(request)
}
function risktrackerelements (req, res) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      console.log('record', record.length)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Trackerelement.risktrackerelements(columns, req.body.type))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktrackerelements')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('location', TYPES.Int, req.body.location)
  dbConnector.callProcedure(request)
}
function controltrackerelements (req, res) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Trackerelement.controltrackerelements(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controltrackerelements')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}
function deletelinkedrisk (req, res) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Trackerelement.deletelinkedrisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletelinkedrisk')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('tracker_element_id', TYPES.Int, req.body.tracker_element_id)
  request.addParameter('org_risk_id', TYPES.Int, req.body.riskelement)
  request.addParameter('tracker_type', TYPES.VarChar, req.body.type)

  dbConnector.callProcedure(request)
}
function deletelinkedcontrol (req, res) {
  var record = []
  var request = new Request('dbo.Trackerelement', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Trackerelement.deletelinkedcontrol(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletelinkedcontrol')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('tracker_element_id', TYPES.Int, req.body.tracker_element_id)
  request.addParameter('control_id', TYPES.Int, req.body.controlelement)
  request.addParameter('tracker_type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function linkWithErmControl (req, res) {
  var answerdetails = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Trackerelement.link_with_erm_control(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'link_with_erm_control')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_ofcontrol_id', TYPES.VarChar, (req.body.array_ofcontrol_id).toString())
  dbConnector.callProcedure(request)
}

function trackerelementFilter (req, res) {
  var products = []
  if (req.body.filtereddata) {
    async.each(req.body.filtereddata, function (product, callback) {
      savetrackerelementFilter(req, res, product, 'savetrackerelement_filter', function (count) {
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

function savetrackerelementFilter (req, res, product, statementName, cb) {
  var products = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  dbConnector.callProcedure(request)
}

function trackerelementClear (req, res) {
  var answerdetails = []
  var request = new Request('dbo.Trackerelement', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(answerdetails)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'trackerelement_clear')
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('table', TYPES.VarChar, req.body.table)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}

function gettrackerelementFilter (req, res, statementName) {
  var filter = []
  var request = new Request('dbo.Trackerelement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Trackerelement.gettrackerelementFilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function trackerelementControlFilter (req, res) {
  var products = []
  if (req.body.filtereddata2) {
    async.each(req.body.filtereddata2, function (product, callback) {
      savetrackerelementFilter(req, res, product, 'savetrackerelementControl_filter', function (count) {
        callback()
      })
    }, function (err2) {
      if (err2) {
        console.log('A file failed to process')
      } else {
        res.json(products)
      }
    })
  }
}

var controller = {
  linkrisksorg: function (req, res) {
    linkrisksorg(req, res)
  },
  trackerelements: function (req, res) {
    trackerelements(req, res)
  },
  confirmed_risk: function (req, res) {
    async.each(req.body.risks, function (eachRisk, callback) {
      saveconfirmedRisk(req, res, eachRisk, 'saveconfirmed_risk', function (count) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.risks)
      }
    })
  },
  confirmed_control: function (req, res) {
    async.each(req.body.controls, function (eachRisk, callback) {
      saveconfirmedRisk(req, res, eachRisk, 'saveconfirmed_control', function (count) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.controls)
      }
    })
  },

  savecontrolstatus: function (req, res) {
    async.each(req.body.controls, function (eachControl, callback) {
      savecontrolstatus(req, res, eachControl, function (count) {
        callback()
      })
    }, function (err3) {
      if (err3) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.controls)
      }
    })
  },
  schedulerisk: function (req, res) {
    async.each(req.body.risks, function (eachRisk, callback) {
      schedulerisk(req, res, eachRisk, function (count) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json([])
      }
    })
  },
  risktrackerelements: function (req, res) {
    risktrackerelements(req, res)
  },
  controltrackerelements: function (req, res) {
    controltrackerelements(req, res)
  },
  deletelinkedrisk: function (req, res) {
    deletelinkedrisk(req, res)
  },
  deletelinkedcontrol: function (req, res) {
    deletelinkedcontrol(req, res)
  },
  link_with_erm_control: function (req, res) {
    linkWithErmControl(req, res)
  },
  trackerelement_filter: function (req, res) {
    trackerelementFilter(req, res)
  },
  trackerelement_clear: function (req, res) {
    trackerelementClear(req, res)
  },
  gettrackerelementFilter: function (req, res) {
    gettrackerelementFilter(req, res, 'gettrackerelementFilter')
  },
  trackerelementControl_filter: function (req, res) {
    trackerelementControlFilter(req, res)
  },
  gettrackerelementControlFilter: function (req, res) {
    gettrackerelementFilter(req, res, 'gettrackerelementControlFilter')
  }

}
module.exports = controller
