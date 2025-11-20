var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var async = require('async')
var Organisationmodel = require('../models/organisation')
var ComplianceStatus = require('../models/compliance_status')
var config = require('../config')
var Healthandsafety = require('../models/healthandsafety')

var Bdorisk = require('../models/bdorisk')
var Overview = require('../models/overview')
function healthandsafetyclauses (req, res, cb) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetyclauses(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetyclauses')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  request.addParameter('regulationsdetailsid', TYPES.Int, req.body.regulationsdetailsid)
  request.addParameter('page', TYPES.VarChar, req.body.page)
  dbConnector.callProcedure(request)
}
function healthandsafetypolicies (req, res, cb) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetypolicies(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetypolicies')
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function dashboardControlFailed (req, res, manageriskId, cb) {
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
          answerdetails[j].status = 'fail'
        }
      }
      return cb(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'dashboard_control_failed')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}
function compliancecontrolfailedstatus (req, res, cb) {
  var controlfailed = []
  var j
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      dashboardControlFailed(req, res, '', function (response) {
        async.each(req.body.array_clause, function (value, callback) {
          value.controls = []
          for (j in controlfailed) {
            if (value.org_clause_id === controlfailed[j].org_risk_id) {
              value.controls.push(controlfailed[j])
            }
          }
          controlresult(response, value.controls, function (controls) {
            value.controls = controls
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            return cb(req.body.array_clause)
          }
        })
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new Bdorisk.assessmentcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessmentcontrolfailedstatus')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}
function controlresult (getanswersstatus, control, cb) {
  var i
  for (i in control) {
    var flag = false
    for (var m in getanswersstatus) {
      if (getanswersstatus[m].control_id === control[i].id && getanswersstatus[m].type === control[i].type) {
        if (getanswersstatus[m].status === 'minor_fail' || getanswersstatus[m].status === 'major_fail' ||
															   getanswersstatus[m].status === 'fail') {
          control[i].fail = 'Failed'
          break
        } else {
          if (getanswersstatus[m].status === 'pass') {
            control[i].fail = 'Passed'
          } else {
            flag = true
          }
        }
      }
    }
    if (flag === true && control[i].fail !== 'Failed') {
      control[i].fail = 'Pending'
    }
    if (control[i].fail === 'Passed') {
      if (control[i].linkwith_control_status) {
        control[i].fail = control[i].linkwith_control_status
      }
    } else if (control[i].fail === 'Pending' && control[i].linkwith_control_status === 'Failed') {
      control[i].fail = 'Failed'
    } else if (!control[i].fail) {
      control[i].fail = control[i].linkwith_control_status
    }
  }
  return cb(control)
}

function healthandsafetyactiondetails (req, res, cb) {
  var products = []
  var request = new Request('dbo.Healthandsafety', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Healthandsafety.healthandsafetyactiondetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'healthandsafetyactiondetails')
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)

  dbConnector.callProcedure(request)
}
function initfunction (req, res, regulations, type, organisationId, orgmodule, cb) {
  var p
  var k
  var j
  var i
  
  req.body.orgid = organisationId
  req.body.regulationsdetailsid = regulations.details.id
  req.body.page = type
  healthandsafetyclauses(req, res, function (response) {
    if (response != '') {
      var healthclauses = response

      var arrayOrgClauseId = []
      var arrayClause = []
      for (i in healthclauses) {
        if (healthclauses[i].id) {
          arrayOrgClauseId.push(healthclauses[i].id)
          arrayClause.push({ org_clause_id: healthclauses[i].id })
        }
      }
      req.body.array_org_clause_id = arrayOrgClauseId
      req.body.array_clause = arrayClause
      req.body.module = orgmodule
      healthandsafetypolicies(req, res, function (response0) {
        if (response0) {
          for (i in healthclauses) {
            if (healthclauses[i].id) {
              healthclauses[i].policies = []
              for (j in response0) {
                if (healthclauses[i].id === response0[j].id) {
                  if (healthclauses[i].policies) {
                    healthclauses[i].policies.push(response0[j])
                  }
                }
              }
              healthclauses[i].policiescountpass = 0
              healthclauses[i].policiescountfail = 0
              healthclauses[i].policiescountpending = 0
              for (k in healthclauses[i].policies) {
                if (healthclauses[i].policies[k].overall_result === 'pass') {
                  healthclauses[i].policiescountpass = healthclauses[i].policiescountpass + 1
                } else if (healthclauses[i].policies[k].overall_result === 'fail') {
                  healthclauses[i].policiescountfail = healthclauses[i].policiescountfail + 1
                } else {
                  healthclauses[i].policiescountpending = healthclauses[i].policiescountpending + 1
                }
              }

              if (healthclauses[i].policiescountfail > 0) {
                healthclauses[i].policy1 = 'Not_compliant'
              } else if ((healthclauses[i].policiescountpending == healthclauses[i].policies.length) && (healthclauses[i].policies.length > 0)) {
                healthclauses[i].policy1 = 'Pending'
              } else if (healthclauses[i].policies.length > 0) {
                healthclauses[i].policy1 = 'Compliant'
              }
            }
            if (!healthclauses[i].policymappinginfo) {
              healthclauses[i].policy1 = 'Not_compliant'
            }
          }
        }
        compliancecontrolfailedstatus(req, res, function (response1) {
          for (i in healthclauses) {
            if (healthclauses[i].id) {
              healthclauses[i].task = []

              for (j in response1) {
                if (healthclauses[i].id === response1[j].org_clause_id) {
                  for (p in response1[j].controls) {
                    healthclauses[i].task.push(response1[j].controls[p])
                  }
                }
              }
              healthclauses[i].countpass = 0
              healthclauses[i].countfail = 0
              healthclauses[i].countpending = 0
              for (k in healthclauses[i].task) {
                if (healthclauses[i].task[k].fail === 'Pending') {
                  healthclauses[i].countpending = healthclauses[i].countpending + 1
                }
                if (healthclauses[i].task[k].fail === 'Passed') {
                  healthclauses[i].countpass = healthclauses[i].countpass + 1
                  
                } else if (healthclauses[i].task[k].fail === 'Failed') {
                  healthclauses[i].countfail = healthclauses[i].countfail + 1
                  
                }
              }

              if (healthclauses[i].countfail > 0) {
                healthclauses[i].taskpolicy1 = 'Not_compliant'
              } else if ((healthclauses[i].countpending == healthclauses[i].task.length) && (healthclauses[i].task.length > 0)) {
                healthclauses[i].taskpolicy1 = 'Pending'
              } else if (healthclauses[i].task.length > 0) {
                healthclauses[i].taskpolicy1 = 'Compliant'
              }
            }
          }
          healthandsafetyactiondetails(req, res, function (response2) {
            if (response2) {
              for (i in healthclauses) {
                if (healthclauses[i].id) {
                  healthclauses[i].action = []
                  for (j in response2) {
                    if (healthclauses[i].id === response2[j].id) {
                      healthclauses[i].action.push(response2[j])
                    }
                  }

                  healthclauses[i].actioncountfail = 0
                  healthclauses[i].actioncountpass = 0
                  healthclauses[i].actioncountyellow = 0
                  healthclauses[i].actioncountgrey = 0
                  for (k in healthclauses[i].action) {
                    if (healthclauses[i].action[k].hourglassstatus > 0 && healthclauses[i].action[k].hourglassstatus <= 50) {
                      healthclauses[i].actioncountfail = healthclauses[i].actioncountfail + 1
                    } else if (healthclauses[i].action[k].hourglassstatus > 50 && healthclauses[i].action[k].hourglassstatus <= 90) {
                      healthclauses[i].actioncountyellow = healthclauses[i].actioncountyellow + 1
                    } else if (healthclauses[i].action[k].hourglassstatus === 100) {
                      healthclauses[i].actioncountpass = healthclauses[i].actioncountpass + 1
                    } else {
                      healthclauses[i].actioncountgrey = healthclauses[i].actioncountgrey + 1
                    }
                  }
                  if (healthclauses[i].actioncountfail > 0 || healthclauses[i].actioncountyellow > 0) {
                    healthclauses[i].taskaction1 = 'Not_completed'
                  } else if ((healthclauses[i].actioncountgrey == healthclauses[i].action.length) && (healthclauses[i].action.length > 0)) {
                    healthclauses[i].taskaction1 = 'Pending'
                  } else if (healthclauses[i].action.length > 0) {
                    healthclauses[i].taskaction1 = 'Completed'
                  }
                }
              }
            }
            var countthumbsup = 0

            for (i = 0; i < healthclauses.length; i++) {
              if ((healthclauses[i].policy1 === 'Not_compliant') || (healthclauses[i].taskpolicy1 === 'Not_compliant') || (healthclauses[i].taskaction1 === 'Not_completed')) {
                healthclauses[i].thumbs = 'down'
              } else if ((healthclauses[i].policy1 === 'Pending' || !healthclauses[i].policy1) && (healthclauses[i].taskpolicy1 === 'Pending' || !healthclauses[i].taskpolicy1) && (healthclauses[i].taskaction1 === 'Pending' || !healthclauses[i].taskaction1)) {
                healthclauses[i].thumbs = 'horizontal'
              } else if ((healthclauses[i].policy1 === 'Compliant') || (healthclauses[i].taskpolicy1 === 'Compliant') || (healthclauses[i].taskaction1 === 'Completed')) {
                countthumbsup = countthumbsup + 1
              }
            }
            regulations.percentage = ((countthumbsup) / (healthclauses.length)) * 100
            cb()
          })
        })
      })
    } else {
      regulations.percentage = 0
      cb()
    }
  })
}
function compliancetrendstatus (req, res) {
  var organisation = []
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([])
      settings(req, res, function (response) {
        async.eachSeries(organisation, function (organisation2, callback) {
          compliancetrendstatusdetails(req, res, organisation2, response, function (regulations) {
            if (regulations != '') {
              async.eachSeries(regulations, function (item, callback2) {
                complianceStatusAdd(req, res, organisation2, item, function (regulations2) {
                  callback2()
                })
              }, function (err2) {
                if (err2) {
                  console.log('A file failed to process')
                } else {
                  console.log('11111111')
                  callback()
                }
              })
            } else {
              callback()
            }
          })
        }, function (err3) {
          if (err3) {
            console.log('A file failed to process')
          } else {
            console.log('sdfsd')
          }
        })
      })
    }
  })
  request.on('row', function (columns) {
    organisation.push(new ComplianceStatus.status(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'organisationdetails')
  dbConnector.callProcedure(request)
}
function complianceStatusAdd (req, res, organisation, regulations, cb) {
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      return cb()
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'compliance_status_add')
  request.addParameter('id', TYPES.Int, organisation.id)
  request.addParameter('date', TYPES.VarChar, isodate)
  request.addParameter('percentage', TYPES.VarChar, regulations.percentage)
  request.addParameter('item_id', TYPES.VarChar, regulations.details.id)
  request.addParameter('name', TYPES.VarChar, regulations.details.name)
  request.addParameter('type', TYPES.VarChar, regulations.type)
  dbConnector.callProcedure(request)
}
function settings (req, res, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationmodel.settings(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'settings')
  dbConnector.callProcedure(request)
}

function getregulatorydetails (req, res, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationmodel.getregulatorydetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getregulatorydetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function compliancetrendstatusdetails (req, res, organisation, response, cb) {
  var j
  var i
  if (organisation.organisationsettings) {
    var organisationsettings = organisation.organisationsettings.split(',')
    var urlArray = 0
    for (i in response) {
      for (j in organisationsettings) {
        if (organisationsettings[j] == response[i].id) {
          if (response[i].module_id === 'enterprise_risk') {
            urlArray = urlArray + 1
          }
          if (response[i].module_id === 'compliance_management') {
            urlArray = urlArray + 1
          }
        }
      }
    }
    var orgmodule = 'null'
    if (urlArray == 2) {
      orgmodule = 'ermcc'
    }
    req.body.id = organisation.id
    getregulatorydetails(req, res, function (response2) {
      var regulations = response2
      if (response2.length != 0) {
        async.eachSeries(regulations, function (item, callback) {
          initfunction(req, res, item, item.type, organisation.id, orgmodule, function () {
            callback()
          })
        }, function (err) {
          if (err) {
            console.log('A file failed to process')
          } else {
            return cb(regulations)
          }
        })
      }
    })
  }
}

function complianceTrendLine (req, res, cb) {
  var products = []
  var request = new Request('dbo.CMDashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationmodel.compliance_trend_line(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'compliance_trend_line')
  request.addParameter('id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function cmcontrolfailedstatus (req, res) {
  var controlfailed = []
  var request = new Request('dbo.Overview', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      dashboardControlFailed(req, res, '', function (response) {
        controlresult(response, controlfailed, function (controls) {
          res.json(controls)
        })
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new Overview.cmcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmcontrolfailedstatus')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_org_clause_id', TYPES.VarChar, (req.body.array_org_clause_id).toString())
  dbConnector.callProcedure(request)
}
var controller = {
  compliancetrendstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      compliancetrendstatus(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  compliance_trend_line: function (req, res) {
    complianceTrendLine(req, res)
  },
  cmcontrolfailedstatus: function (req, res) {
    cmcontrolfailedstatus(req, res)
  },
  compliancecontrolfailedstatus: function (req, res) {
    compliancecontrolfailedstatus(req, res, function (response1) {
      res.json(response1)
    })
  }
}
module.exports = controller
