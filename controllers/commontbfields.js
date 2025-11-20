var sql = require('mssql')
var mssql = require('../config/db')()
var database = mssql.mssqldbConfig

var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Identity = require('../models/identity')
var Bdorisk = require('../models/bdorisk')
var async = require('async')
var recordcount = require('../models/recordcount')
var config = require('../config')
var nodemailer = require('nodemailer')
var forEach = require('async-foreach').forEach
function commondata (details) {
  sql.connect(database).then(function () {
    var request = new sql.Request()
    if (details.$flg == 'Create') {
      request.input('createddate', sql.VarChar, details.createddate)
      request.input('createdby', sql.VarChar, details.createdby)
      request.input('createdip', sql.VarChar, details.createdip)
      request.input('id', sql.Int, details.id)
      request.query('UPDATE ' + details.table +
      ' SET createddate=@createddate,createdby=@createdby,createdip=@createdip where id = @id').then(
        function (recordset) {
          // This is intentional
        }).catch(function (err) {
        console.log('error13')
      })
    } else if (details.$flg == 'Update') {
      request.input('updateddate', sql.VarChar, details.updateddate)
      request.input('updatedby', sql.VarChar, details.updatedby)
      request.input('updatedip', sql.VarChar, details.updatedip)
      request.input('id', sql.Int, details.id)
      request.query('UPDATE ' + details.table +
      ' SET updateddate=@updateddate,updatedby=@updatedby,updatedip=@updatedip where id = @id').then(
        function (recordset) {
          // This is intentional
        }).catch(function (err) {
        console.log('error1')
      })
    }
  }).catch(function (err) {
    console.log('error2')
  })
}
function counterid (req, res, countername, prefix, cb) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var count = products[0].id + 1
      var output = prefix + '-' + count
      var result = []
      result.push(count, output)
      dbConnector.closeConnection(request.__connection)
      return cb(result)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Lastinsertedid')
  request.addParameter('Name', TYPES.VarChar, countername)
  dbConnector.callProcedure(request)
}
function counteridorganisation (req, res, countername, prefix, orgId, cb) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      var count = products[0].id + 1
      var output = prefix + '-' + count
      var result = []
      result.push(count, output)

      dbConnector.closeConnection(request.__connection)
      return cb(result)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Lastinsertedidorg')
  request.addParameter('Name', TYPES.VarChar, countername)
  request.addParameter('id', TYPES.Int, orgId)

  dbConnector.callProcedure(request)
}

function noofrecords (req, res, cb) {
  var products1 = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (products1[0]) {
        return cb(products1[0])
      } else {
        return cb(products1)
      }
    }
  })
  request.on('row', function (columns) {
    products1.push(new Bdorisk.Product4(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Noofrecords')
  request.addParameter('Id', TYPES.Int, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
function counteridbdo (req, res, countername, cb) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var count = products[0].id + 1
      var num = pad(products[0].id + 1, 5, 0)
      var output = 'KLM-' + num
      var result = []
      result.push(count, output)
      dbConnector.closeConnection(request.__connection)
      return cb(result)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Lastinsertedid')
  request.addParameter('Name', TYPES.VarChar, countername)
  dbConnector.callProcedure(request)
}

function controlfailedstatus (req, res, managerisk_id, statementName, cb) {
  var details = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName == 'controlratingtest') {
        answerresult(req, res, managerisk_id, details, 'answerresulttest', function (result2) {
          return cb(result2)
        })
      } else {
        answerresult(req, res, managerisk_id, details, 'answerresult', function (result2) {
          return cb(result2)
        })
      }
    }
  })
  request.on('row', function (columns) {
    details.push(new Bdorisk.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, managerisk_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function answerresult (req, res, managerisk_id, details, statementName, cb) {
  var answerdetails = []
  var i
  var j
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (i in details) {
        for (j in answerdetails) {
          if (details[i].id == answerdetails[j].id && details[i].type == answerdetails[j].type) {
            if (answerdetails[j].identifier) {
              details[i].status = answerdetails[j].identifier
            } else {
              details[i].status = 'fail'
            }
            break
          }
        }
      }
      return cb(details)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, managerisk_id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function dashboard_control_failed (req, res, managerisk_id, statementName, cb) {
  var answerdetails = []
  var j
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in answerdetails) {
        if (!answerdetails[j].status) {
          answerdetails[j].status = 'fail'
        }
      }
      return cb(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.dashboard_control_failed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('id', TYPES.VarChar, managerisk_id)
  dbConnector.callProcedure(request)
}
function action_status (req, res) {
  var answerdetails = []
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.action_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'action_status')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_oforg_risk_id', TYPES.VarChar, (req.body.array_oforg_risk_id).toString())
  dbConnector.callProcedure(request)
}

function assessmentcontrolfailedstatus (req, res) {
  var controlfailed = []
  var j
  var i
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      async.each(req.body.risk, function (value, callback) {
        value.controls = []
        for (j in controlfailed) {
          if (value.org_risk_id == controlfailed[j].org_risk_id) {
            value.controls.push(controlfailed[j])
          }
        }
        dashboard_control_failed(req, res, value.org_risk_id, 'dashboard_control_failed', function (response2) {
          value.controls = controlresult(response2, value.controls, value)
          
          dashboard_control_failed(req, res, value.org_risk_id, 'testsdashboard_control_failed', function (response) {
            value.controls2 = controlresult(response, value.controls, value)

            for (i in value.controls2) {
              value.controls.push(value.controls2[i])
            }
            callback()
          })
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(req.body.risk)
          
        }
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new Bdorisk.assessmentcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessmentcontrolfailedstatus')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_oforg_risk_id', TYPES.VarChar, (req.body.array_oforg_risk_id).toString())
  dbConnector.callProcedure(request)
}
function flipback (req, res, cb) {
  var controlfailed = []
  var j
  var i
  var request = new Request('dbo.Organisationrisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      async.each(req.body.risk, function (value, callback) {
        value.controls = []
        for (j in controlfailed) {
          if (value.org_risk_id == controlfailed[j].org_risk_id) {
            value.controls.push(controlfailed[j])
          }
        }
        dashboard_control_failed(req, res, value.org_risk_id, 'dashboard_control_failed', function (response) {
          value.controls = controlresult(response, value.controls, value)
          dashboard_control_failed(req, res, value.org_risk_id, 'testsdashboard_control_failed', function (response2) {
            value.controls2 = controlresult(response2, value.controls, value)

            for (i in value.controls2) {
              value.controls.push(value.controls2[i])
            }
            callback()
          })
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          return cb(req.body.risk)
        }
      })
    }
  })
  request.on('row', function (columns) {
    controlfailed.push(new Bdorisk.assessmentcontrolfailedstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessmentcontrolfailedstatus')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('array_oforg_risk_id', TYPES.VarChar, (req.body.array_oforg_risk_id).toString())

  dbConnector.callProcedure(request)
}
function controlresult (getanswersstatus, control, value) {
  var i
  var m
  for (i in control) {
    for (m in getanswersstatus) {
      if (getanswersstatus[m].control_id == control[i].id && getanswersstatus[m].type == control[i].type) {
        if (getanswersstatus[m].status == 'minor_fail' || getanswersstatus[m].status == 'major_fail' ||
					getanswersstatus[m].status == 'fail') {
          control[i].fail = 'Failed'
          value.status = 'Failed'
          break
        }
      }
    }
    if (control[i].linkwith_control_status == 'Failed') {
      control[i].fail = 'Failed'
      value.status = 'Failed'
    }
  }
  return control
}
function pad (n, width, z) {
  z = z || '0'
  n = n + ''
  return n.length >= width ? n : new Array(width - n.length + 1).join(z) + n
}

function controlstatus (req, res, managerisk_id, cb) {
  var details = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlstatusresult(req, res, managerisk_id, details, function (result2) {
        return cb(result2)
      })
    }
  })
  request.on('row', function (columns) {
    details.push(new Bdorisk.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlstatus')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function controlstatusresult (req, res, managerisk_id, details, cb) {
  var answerdetails = []
  var i
  var j
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (i in details) {
        for (j in answerdetails) {
          if (details[i].id == answerdetails[j].id) {
            if (answerdetails[j].identifier) {
              details[i].status = answerdetails[j].identifier
              if ((answerdetails[j].identifier == 'minor_fail') || (answerdetails[j].identifier == 'major_fail') || (answerdetails[j].identifier == 'fail')) {
                details[i].autofailed = 'N'
              }
            } else {
              details[i].autofailed = 'Y'
              details[i].status = 'fail'
            }
            break
          }
        }
      }
      return cb(details)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlstatusresult')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)

  dbConnector.callProcedure(request)
}

function linkWithErmStatus (req, res) {
  var answerdetails = []
  var request = new Request('dbo.Organisationrisk', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.link_with_erm_status(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'link_with_erm_status')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_oforg_risk_id', TYPES.VarChar, (req.body.array_oforg_risk_id).toString())
  dbConnector.callProcedure(request)
}
function controlLibaryControlStatus (req, res, managerisk_id, cb) {
  var details = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlLibaryAnswerStatus(req, res, managerisk_id, details, function (result2) {
        return cb(result2)
      })
    }
  })
  request.on('row', function (columns) {
    details.push(new Bdorisk.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_libary_control_status')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_ofcontrol_id', TYPES.VarChar, (req.body.array_ofcontrol_id).toString())
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function controlLibaryAnswerStatus (req, res, managerisk_id, details, cb) {
  var answerdetails = []
  var i
  var j
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (i in details) {
        for (j in answerdetails) {
          if (req.body.module == 'soc_reporting') {
            if ((details[i].id == answerdetails[j].id) && (details[i].type == answerdetails[j].type)) {
              if (answerdetails[j].identifier) {
                details[i].status = answerdetails[j].identifier
              } else {
                details[i].status = 'fail'
              }
              break
            }
          } else {
            if (details[i].id == answerdetails[j].id) {
              if (answerdetails[j].identifier) {
                details[i].status = answerdetails[j].identifier
              } else {
                details[i].status = 'fail'
              }
              break
            }
          }
        }
      }
      return cb(details)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Bdorisk.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_libary_answer_status')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('array_ofcontrol_id', TYPES.VarChar, (req.body.array_ofcontrol_id).toString())
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function getRecordCount (req, res, product, spName, statementName, cb) {
  var record = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      console.log('record[0].count', record[0].count)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchkey != '') {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  }
  dbConnector.callProcedure(request)
}
function nodeMailerFun (products, content) {
  var transporter = nodemailer.createTransport(config.smtp_setting)
  var mailOptions = {
    from: config.from_email, // sender address
    to: products[1].email, // list of receivers
    subject: products[0].subject, // Subject line
    html: content, // html body
    /* attachments: [{
      filename: 'logo.jpg',
      path: 'https://grc-connect.com/assets/layouts/layout2/img/GRC-Logo.png',
      cid: 'logo1' 
    }] */
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error)
    } else {
      console.log('Message sent: ' + info)
    }
  })
}
function commonForLoops (body, type, logger) {
  forEach(body[0].details, function (details, index, arr) {
    var done = this.async();
    (function addItem (details2) {
      cronNodeMailFun(details2, body[0].products, type, logger, function (count) {
        if (count) {
          done()
        }
      })
    })(details)
  }, function (notAborted, arr2) {
    console.log('completed')

    forEach(body[1].details, function (details, index, arr3) {
      var done = this.async();
      (function addItem (details2) {
        cronNodeMailFun(details2, body[1].products, type, logger, function (count2) {
          if (count2) {
            done()
          }
        })
      })(details)
    }, function (notAborted2, arr4) {
      console.log('completed2')
    })
  })
}
function cronNodeMailFun (body, products, type, logger, cb) {
  var content = products.description
  content = content.replace('[name]', body.firstname)
  var output = []
  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = products.subject
  var mailOptions = {
    from: config.from_email, // sender address
    to: body.email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('error', error)
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'false', 'Type:', type, 'Details:', body)
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      logger.info('Email:', body.email, 'Time:', new Date(), 'Success:', 'true', 'Type:', type, 'Details:', body)
      return cb(output)
    }
  })
}

function savefilterdetails (req, res, product, spName, statementName, cb) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('dashboardbuilderid', TYPES.VarChar, product.dashboardbuilderid)
  request.addParameter('userid', TYPES.VarChar, product.userid)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('report_no', TYPES.VarChar, product.report_no)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  request.addParameter('userboardreport_id', TYPES.Int, product.userboardreport_id)
  dbConnector.callProcedure(request)
}
var controller = {
  commondata: function (details) {
    commondata(details)
  },
  counterid: function (req, res, countername, prefix, cb) {
    counterid(req, res, countername, prefix, cb)
  },
  counteridorganisation: function (req, res, countername, prefix, org_id, cb) {
    counteridorganisation(req, res, countername, prefix, org_id, cb)
  },
  noofrecords: function (req, res, cb) {
    noofrecords(req, res, cb)
  },
  counteridbdo: function (req, res, countername, cb) {
    counteridbdo(req, res, countername, cb)
  },
  controlfailedstatus: function (req, res) {
    controlfailedstatus(req, res, req.body.id, 'controlfailedstatus', function (response) {
      res.json(response)
    })
  },
  controlratingtest: function (req, res) {
    controlfailedstatus(req, res, req.body.id, 'controlratingtest', function (response) {
      res.json(response)
    })
  },
  control_libary_control_status: function (req, res) {
    controlLibaryControlStatus(req, res, req.body.id, function (response) {
      res.json(response)
    })
  },
  assessmentcontrolfailedstatus: function (req, res) {
    assessmentcontrolfailedstatus(req, res)
  },
  action_status: function (req, res) {
    action_status(req, res)
  },

  controlstatus: function (req, res) {
    controlstatus(req, res, req.body.id, function (response) {
      res.json(response)
    })
  },
  flipback: function (req, res, cb) {
    flipback(req, res, cb)
  },
  link_with_erm_status: function (req, res) {
    linkWithErmStatus(req, res)
  },
  getRecordCount: function (req, res, product, spName, statementName, cb) {
    getRecordCount(req, res, product, spName, statementName, cb)
  },
  nodeMailerFun: function (products, content) {
    nodeMailerFun(products, content)
  },
  commonForLoops: function (body, type, logger) {
    commonForLoops(body, type, logger)
  },
  cronNodeMailFun: function (body, products, type, logger, cb) {
    cronNodeMailFun(body, products, type, logger, cb)
  },
  savefilterdetails: function (req, res, product, spName, statementName, cb) {
    savefilterdetails(req, res, product, spName, statementName, cb)
  }
}
module.exports = controller
