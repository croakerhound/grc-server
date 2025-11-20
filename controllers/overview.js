
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdorisk = require('../models/bdorisk')
var Overview = require('../models/overview')

function assessmentStatus (req, res) {
  var answerdetails = []
  var j
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status && answerdetails[j].questioncreateddate) {
          answerdetails[j].status = 'Overdue'
        }
      }
      assessmentStatus2(req, res, answerdetails, 'assessment_status_policies')
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Overview.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessment_status')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}
function assessmentStatus2 (req, res, answerdetails, statementName) {
  var j
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status && answerdetails[j].questioncreateddate) {
          answerdetails[j].status = 'Overdue'
        }
      }
      if (statementName === 'assessment_status_policies') {
        assessmentStatus2(req, res, answerdetails, 'assessment_status3')
      } else {
        res.json(answerdetails)
      }
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Overview.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function testassessmentStatus (req, res) {
  var answerdetails = []
  var j
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status && answerdetails[j].questioncreateddate) {
          answerdetails[j].status = 'Overdue'
        }
      }
      testassessmentStatusPolicies(req, res, answerdetails, 'testassessment_status_policies')
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'testassessment_status')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function testassessmentStatusPolicies (req, res, answerdetails, statementName) {
  var j
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status && answerdetails[j].questioncreateddate) {
          answerdetails[j].status = 'Overdue'
        }
      }
      if (statementName === 'testassessment_status_policies') {
        testassessmentStatusPolicies(req, res, answerdetails, 'testassessment_status3')
      } else {
        res.json(answerdetails)
      }
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function actionstatusChartvalues (req, res) {
  var implemented = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      actionstatusChartvalues2(req, res, implemented)
    }
  })
  request.on('row', function (columns) {
    implemented.push(new Overview.getactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'actionstatus_chartvalues')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function actionstatusChartvalues2 (req, res, implemented) {
  var notimplemented = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      actionstatusChartvalues3(req, res, implemented, notimplemented)
    }
  })
  request.on('row', function (columns) {
    notimplemented.push(new Overview.getactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'actionstatus_chartvalues2')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function actionstatusChartvalues3 (req, res, implemented, notimplemented) {
  var partlyimplemented = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ implemented: implemented, notimplemented: notimplemented, partlyimplemented: partlyimplemented }])
    }
  })
  request.on('row', function (columns) {
    partlyimplemented.push(new Overview.getactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'actionstatus_chartvalues3')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}

function assessmentLink (req, res) {
  var assessmentLinkWithRisk = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      assessmentLinkClause(req, res, assessmentLinkWithRisk)
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithRisk.push(new Overview.assessment_link_with_risk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessment_link_with_risk')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}
function assessmentLinkClause (req, res, assessmentLinkWithRisk) {
  var assessmentLinkWithClause = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ assessment_link_with_clause: assessmentLinkWithClause, assessment_link_with_risk: assessmentLinkWithRisk }])
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithClause.push(new Overview.assessment_link_with_clause(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessment_link_with_clause')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}

function testLinkWithRisk (req, res) {
  var assessmentLinkWithClause = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ assessment_link_with_clause: assessmentLinkWithClause }])
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithClause.push(new Overview.assessment_link_with_clause(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'test_link_with_clause')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}

function controlStatusLinkWithRisk (req, res) {
  var assessmentLinkWithRisk = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlStatusLinkWithClause(req, res, assessmentLinkWithRisk)
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithRisk.push(new Overview.control_status_link_with_risk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_status_link_with_risk')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}
function controlStatusLinkWithClause (req, res, assessmentLinkWithRisk) {
  var assessmentLinkWithClause = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlStatusLinkWithTracker(req, res, assessmentLinkWithRisk, assessmentLinkWithClause)
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithClause.push(new Overview.control_status_link_with_clause(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_status_link_with_clause')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}
function controlStatusLinkWithTracker (req, res, assessmentLinkWithRisk, assessmentLinkWithClause) {
  var assessmentLinkWithTracker = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([{ assessment_link_with_clause: assessmentLinkWithClause, assessment_link_with_risk: assessmentLinkWithRisk, assessment_link_with_tracker: assessmentLinkWithTracker }])
    }
  })
  request.on('row', function (columns) {
    assessmentLinkWithTracker.push(new Overview.assessment_link_with_tracker(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessment_link_with_tracker')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_assessment', TYPES.VarChar, (req.body.array_assessment).toString())
  dbConnector.callProcedure(request)
}

function allorgclauseids (req, res) {
  var products = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Overview.allorgclauseids(columns))
  })
  var query = ''
  var select = ''
  var where = ''
  where += "(B.archive IS NULL or B.archive='false')"
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('StatementType', TYPES.VarChar, 'allorgclauseids')
  dbConnector.callProcedure(request)
}
var controller = {
  assessment_status: function (req, res) {
    assessmentStatus(req, res)
  },
  testassessment_status: function (req, res) {
    testassessmentStatus(req, res)
  },
  actionstatus_chartvalues: function (req, res) {
    actionstatusChartvalues(req, res)
  },
  assessment_link_with_risk: function (req, res) {
    assessmentLink(req, res)
  },
  test_link_with_risk: function (req, res) {
    testLinkWithRisk(req, res)
  },
  control_status_link_with_risk: function (req, res) {
    controlStatusLinkWithRisk(req, res)
  },
  allorgclauseids: function (req, res) {
    allorgclauseids(req, res)
  }

}
module.exports = controller
