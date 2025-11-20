process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var nodemailer = require('nodemailer')

var config = require('../config')
var User = require('../models/user')

var Email = require('../models/email')
var deepcopy = require('deepcopy')
var Controlassessment = require('../models/controlassessment')
var Organisationcontrol = require('../models/organisationcontrol')
var async = require('async')
var btoa = require('btoa')
var Commonfile = require('../controllers/commontbfields')
var cmcroncontroller = require('../controllers/cmcroncontroller')

var crondate = new Date()
var cronyear = crondate.getFullYear()
var cronmonth = crondate.getMonth() + 1
var crondt = crondate.getDate()
if (crondt < 10) {
  crondt = '0' + crondt
}
if (cronmonth < 10) {
  cronmonth = '0' + cronmonth
}
crondate = cronyear + '_' + cronmonth + '_' + crondt
var logger = require('logger').createLogger()
logger = require('logger').createLogger('logs/controlstatuscron_' + crondate + '.log')

var forEach = require('async-foreach').forEach
function controlassessmentschedular (req, res, spName, statementName) {
  var j
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var schedulardetails = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var schedulardetailsoutput = []
      var answeredquestion = []
      var openforoutput = []
      var reminderoutput = []
      var i
      for (i in schedulardetails) {
        if (schedulardetails[i].questioncreateddate) {
          answeredquestion.push(schedulardetails[i])
        }
      }
      for (i in schedulardetails) {
        if (schedulardetails[i].email) {
          var today = date
          var startson = new Date(schedulardetails[i].startson)
          var endson = new Date(schedulardetails[i].endson)
          if (schedulardetails[i].repeatfrequency === 'Daily') {
            var count = 1
            if (schedulardetails[i].repeatsnum) {
              count = 1 * (schedulardetails[i].repeatsnum)
            }
          }
          if (schedulardetails[i].repeatfrequency === 'Weekly') {
            count = 7
            if (schedulardetails[i].repeatsnum) {
              count = 7 * (schedulardetails[i].repeatsnum)
            }
          }
          if (schedulardetails[i].repeatfrequency === 'Monthly') {
            count = 30
            if (schedulardetails[i].repeatsnum) {
              count = 30 * (schedulardetails[i].repeatsnum)
            }
          }
          if (schedulardetails[i].repeatfrequency === 'Yearly') {
            count = 365
            if (schedulardetails[i].repeatsnum) {
              count = 365 * (schedulardetails[i].repeatsnum)
            }
          }
          var endsondateof2years
          
          var d1 = new Date()
          var year1 = d1.getFullYear()
          var month1 = d1.getMonth()
          var day1 = d1.getDate()
          endsondateof2years = new Date(year1, month1, day1 + 2)
          // }
          // else{
          // endsondateof2years = endson;
          // }
          for (var d = startson; d <= endsondateof2years; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+count)) {
            if (endson >= d) {
              var dd = d.getDate()
              var mm = d.getMonth() + 1 // January is 0!
              var yyyy = d.getFullYear()
              if (dd < 10) {
                dd = '0' + dd
              }
              if (mm < 10) {
                mm = '0' + mm
              }
              var questiondate = yyyy + '-' + mm + '-' + dd

              var answered = false
              var m
              for (m in answeredquestion) {
                if (((answeredquestion[m].id) == (schedulardetails[i].id)) && ((answeredquestion[m].questioncreateddate) == questiondate)) {
                  answered = true
                }
              }
              if (answered == false && schedulardetails[i].openfor) {
                // email after the open for period
                var openfordate = deepcopy(d)
                openfordate.setDate(openfordate.getDate() + schedulardetails[i].openfor)
                var openfordateyear = openfordate.getFullYear()
                var openfordatemonth = openfordate.getMonth() + 1
                var openfordatedt = openfordate.getDate()
                if (openfordatedt < 10) {
                  openfordatedt = '0' + openfordatedt
                }
                if (openfordatemonth < 10) {
                  openfordatemonth = '0' + openfordatemonth
                }
                var openfordatetoday = openfordateyear + '-' + openfordatemonth + '-' + openfordatedt
                if (today == openfordatetoday) {
                  schedulardetails[i].questiondatelinkopenfor = questiondate
                  schedulardetails[i].questionopenfor = schedulardetails[i].question + '(Date: ' + questiondate + ')'
                  openforoutput.push(schedulardetails[i])
                }

                // reminder email in the midway of open for period
                var openfordate2 = deepcopy(d)
                var reminder = Math.round((schedulardetails[i].openfor) / 2)
                var noOfdaysLeft = (schedulardetails[i].openfor) - Math.round((schedulardetails[i].openfor) / 2)
                schedulardetails[i].no_ofdays_left = noOfdaysLeft
                if (reminder > 1) {
                  openfordate2.setDate(openfordate2.getDate() + reminder)
                  var reminderyear = openfordate2.getFullYear()
                  var remindermonth = openfordate2.getMonth() + 1
                  var reminderdt = openfordate2.getDate()
                  if (reminderdt < 10) {
                    reminderdt = '0' + reminderdt
                  }
                  if (remindermonth < 10) {
                    remindermonth = '0' + remindermonth
                  }
                  var remindedatetoday = reminderyear + '-' + remindermonth + '-' + reminderdt
                  if (today == remindedatetoday) {
                    schedulardetails[i].questiondatelinkreminder = questiondate
                    schedulardetails[i].questionreminder = schedulardetails[i].question + '(Date: ' + questiondate + ')'
                    reminderoutput.push(schedulardetails[i])
                  }
                }
              }
              if (answered == false && today == questiondate) {
                schedulardetails[i].questiondatelinkschedular = questiondate
                schedulardetails[i].questionschedular = schedulardetails[i].question + '(Date: ' + questiondate + ')'
                schedulardetailsoutput.push(schedulardetails[i])
              }
            }
          }
        }
      }

      async.each(schedulardetailsoutput, function (value, callback) {
        if (statementName === 'Cmcontrolassessmentschedular') {
          value.cmtype = 'archivedriskandclause'
          cmcroncontroller.archivedriskornot(req, res, value, function (output) {
            callback()
          })
        } else {
          archivedriskornot(req, res, value, function (output) {
            callback()
          })
        }
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          async.each(openforoutput, function (value, callback) {
            if (statementName === 'Cmcontrolassessmentschedular') {
              value.cmtype = 'archivedriskandclause'
              cmcroncontroller.archivedriskornot(req, res, value, function (output) {
                callback()
              })
            } else {
              archivedriskornot(req, res, value, function (output) {
                callback()
              })
            }
          }, function (err3) {
            if (err3) {
              console.log('A file failed to process')
            } else {
              async.each(reminderoutput, function (value, callback) {
                if (statementName === 'Cmcontrolassessmentschedular') {
                  value.cmtype = 'archivedriskandclause'
                  cmcroncontroller.archivedriskornot(req, res, value, function (output) {
                    callback()
                  })
                } else {
                  archivedriskornot(req, res, value, function (output) {
                    callback()
                  })
                }
              }, function (err4) {
                if (err4) {
                  console.log('A file failed to process')
                } else {
                  var total = []
                  var schedulardetailsoutput1 = []
                  var openforoutput1 = []
                  var reminderoutput1 = []

                  schedulardetailsoutput = JSON.parse(JSON.stringify(schedulardetailsoutput))
                  openforoutput = JSON.parse(JSON.stringify(openforoutput))
                  reminderoutput = JSON.parse(JSON.stringify(reminderoutput))

                  for (i in schedulardetailsoutput) {
                    schedulardetailsoutput[i].questiondatelink = schedulardetailsoutput[i].questiondatelinkschedular
                    schedulardetailsoutput[i].question = schedulardetailsoutput[i].questionschedular
                    if (schedulardetailsoutput[i].risk === true) {
                      if (schedulardetailsoutput[i].email_setting === 'grouped_email') {
                        total.push(schedulardetailsoutput[i])
                      } else {
                        schedulardetailsoutput1.push(schedulardetailsoutput[i])
                      }
                    }
                  }
                  for (i in openforoutput) {
                    openforoutput[i].questiondatelink = openforoutput[i].questiondatelinkopenfor
                    openforoutput[i].question = openforoutput[i].questionopenfor
                    if (openforoutput[i].risk === true) {
                      if (openforoutput[i].email_setting === 'grouped_email') {
                        total.push(openforoutput[i])
                      } else {
                        openforoutput1.push(openforoutput[i])
                      }
                    }
                  }
                  for (i in reminderoutput) {
                    reminderoutput[i].questiondatelink = reminderoutput[i].questiondatelinkreminder
                    reminderoutput[i].question = reminderoutput[i].questionreminder
                    if (reminderoutput[i].risk === true) {
                      if (reminderoutput[i].email_setting === 'grouped_email') {
                        total.push(reminderoutput[i])
                      } else {
                        reminderoutput1.push(reminderoutput[i])
                      }
                    }
                  }
                  total.sort(function (a, b) {
                    var dateA = new Date(a.questiondatelink); var dateB = new Date(b.questiondatelink)
                    return dateA - dateB // sort by date ascending
                  })
                  var totalreduced = total.reduce(function (p, c) {
                    if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
                    return p
                  }, [])
                  for (i in totalreduced) {
                    totalreduced[i].question2 = []
                    for (j in total) {
                      if (totalreduced[i].email == total[j].email) {
                        totalreduced[i].question2.push('Question: ' + total[j].question + ', Control Ref. No: ' + total[j].referenceno)
                      }
                    }
                    totalreduced[i].question = (totalreduced[i].question2).join('<br>')
                  }
                  if (statementName === 'Cmcontrolassessmentschedular') {
                    cmcroncontroller.sendMail(res, schedulardetailsoutput1, openforoutput1, reminderoutput1, totalreduced)
                  } else {
                    sendMail(res, schedulardetailsoutput1, openforoutput1, reminderoutput1, totalreduced)
                  }
                }
              })
            }
          })
        }
      })

      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.Controlassessmentschedular(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Date', TYPES.VarChar, date)
  dbConnector.callProcedure(request)
}
function archivedriskornot (req, res, value, cb) {
  var risk = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      if (risk) {
        if (risk[0].riskcount > 0) {
          value.risk = true
        }
      }
      return cb(risk)
    }
  })
  request.on('row', function (columns) {
    risk.push(new User.archivedriskornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'archivedriskornot')
  request.addParameter('id', TYPES.Int, value.control_id)
  dbConnector.callProcedure(request)
}
function sendMail (res, schedulardetailsoutput, openforoutput, reminderoutput, total1) {
  var identifier = 'CNTRL_ASSMENT'
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var output = [{ details: schedulardetailsoutput, emailtemplatedetails: Identifierdetails[0] }]
      notansweredsendMail(res, output, openforoutput, reminderoutput, total1)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function notansweredsendMail (res, output, openforoutput, reminderoutput, total1) {
  var identifier = 'QUESTION_NOT_ANSWERED'
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: openforoutput, emailtemplatedetails: Identifierdetails[0] })
      remindersendMail(res, output, reminderoutput, total1)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function remindersendMail (res, output, reminderoutput, total1) {
  var identifier = 'CONTROL_ASSESSMENT_REMINDER'
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: reminderoutput, emailtemplatedetails: Identifierdetails[0] })
      
      grouped_email(res, output, total1)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function grouped_email (res, output, total1) {
  var identifier = 'GROUPED_CNTRL_ASSMENT'
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: total1, emailtemplatedetails: Identifierdetails[0] })

      res.json(output)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function sendMailaction (req, res, details, total, identifier, groupedidentifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var output = [{ details: details, products: Identifierdetails[0] }]
      
      groupedMailTracker(req, res, output, total, groupedidentifier)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function groupedMailTracker (req, res, output, total, identifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: total, products: Identifierdetails[0] })
      res.json(output)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function sendMailactiontimeline (req, res, details, total, identifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var output = [{ details: details, products: Identifierdetails[0] }]
      groupedMailactiontimeline(req, res, output, total, 'GROUPED_ACTION_TIME')
      
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function groupedMailactiontimeline (req, res, output, total, identifier) {
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount2) {
    if (err) {
      console.log("err",err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: total, products: Identifierdetails[0] })
      res.json(output)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function actiontimelinemail (req, res, statementName) {
  var i
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var schedulardetails = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (statementName === 'Actiontimelinemail') {
        var identifier = 'ACTION_TIME'
      } else {
        identifier = 'CM_ACTION_TIME'
      }

      var total = []
      var schedulardetails1 = []

      for (i in schedulardetails) {
        if (schedulardetails[i].email_setting === 'grouped_email') {
          total.push(schedulardetails[i])
        } else {
          schedulardetails1.push(schedulardetails[i])
        }
      }

      total = total.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])

      sendMailactiontimeline(req, res, schedulardetails1, total, identifier)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.Actiontimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function linkwithermcronemail (req, res, statementName) {
  var i
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var linkwitherm = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var identifier = 'LINK_WITH_ERM'
      var total = []
      var linkwithermgrouped = []
      for (i in linkwitherm) {
        if (linkwitherm[i].email_setting === 'grouped_email') {
          total.push(linkwitherm[i])
        } else {
          linkwithermgrouped.push(linkwitherm[i])
        }
      }

      total = total.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])

      sendMailaction(req, res, linkwithermgrouped, total, identifier, 'LINK_WITH_ERM')
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    linkwitherm.push(new User.internalaudittimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function complianceNonConformitieslinkwitherm (req, res) {
  var i
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var compliancelinkwitherm = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var identifier = 'LINK_WITH_ERM'
      var compliancetotal = []
      var compliancelinkwithermgrouped = []
      for (i in compliancelinkwitherm) {
        if (compliancelinkwitherm[i].email_setting === 'grouped_email') {
          compliancetotal.push(compliancelinkwitherm[i])
        } else {
          compliancelinkwithermgrouped.push(compliancelinkwitherm[i])
        }
      }

      compliancetotal = compliancetotal.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])

      sendMailaction(req, res, compliancelinkwithermgrouped, compliancetotal, identifier, 'LINK_WITH_ERM')
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    compliancelinkwitherm.push(new User.internalaudittimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'compliance_non_conformitieslinkwitherm')
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function gdprincidentlinkwitherm (req, res) {
  var i
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var gdprlinkwitherm = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var identifier = 'LINK_WITH_ERM'
      var gdprtotal = []
      var gdprlinkwithermgrouped = []
      for (i in gdprlinkwitherm) {
        if (gdprlinkwitherm[i].email_setting === 'grouped_email') {
          gdprtotal.push(gdprlinkwitherm[i])
        } else {
          gdprlinkwithermgrouped.push(gdprlinkwitherm[i])
        }
      }

      gdprtotal = gdprtotal.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])

      sendMailaction(req, res, gdprlinkwithermgrouped, gdprtotal, identifier, 'LINK_WITH_ERM')
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    gdprlinkwitherm.push(new User.internalaudittimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdprincidentlinkwitherm')
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function internalauditfollowupmail (req, res, statementName) {
  var i
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var internalaudit = []

  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var identifier
      if (statementName === 'externalaudittimelinemail') {
        identifier = 'EXTERNAL_AUDIT_TIME'
      } else if (statementName === 'incidenttimelinemail') {
        identifier = 'INCIDENT_TIMELINE'
      } else if (statementName === 'customertimelinemail') {
        identifier = 'CUSTOMER_TIMELINE'
      } else if (statementName === 'compliance_non_conformitiestimelinemail') {
        identifier = 'COMPLIANCE_NON_CONFORMITY'
      } else if (statementName === 'internalaudittimelinemail') {
        identifier = 'INTERNAL_AUDIT_TIME'
      } else {
        identifier = 'INTERNAL_AUDIT_FOLLOWUP'
      }
      var total = []
      var internalaudit1 = []
      for (i in internalaudit) {
        if (internalaudit[i].email_setting === 'grouped_email') {
          total.push(internalaudit[i])
        } else {
          internalaudit1.push(internalaudit[i])
        }
      }
      total = total.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])
      if (statementName === 'externalaudittimelinemail') {
        sendMailaction(req, res, internalaudit1, total, identifier, 'EXTERNAL_AUDIT_TIME')
      } else if (statementName === 'incidenttimelinemail') {
        sendMailaction(req, res, internalaudit1, total, identifier, 'INCIDENT_TIMELINE')
      } else if (statementName === 'customertimelinemail') {
        sendMailaction(req, res, internalaudit1, total, identifier, 'CUSTOMER_TIMELINE')
      } else if (statementName === 'compliance_non_conformitiestimelinemail') {
        sendMailaction(req, res, internalaudit1, total, identifier, 'COMPLIANCE_NON_CONFORMITY')
      } else if (statementName === 'internalaudittimelinemail') {
        sendMailaction(req, res, internalaudit1, total, identifier, 'INTERNAL_AUDIT_TIME')
      } else {
        sendMailaction(req, res, internalaudit1, total, identifier, 'INTERNAL_AUDIT_FOLLOWUP')
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    internalaudit.push(new User.internalaudittimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function openforcontrolstatus (req, res) {
  var schedulardetails = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      openforcontrolstatusanswered(req, res, schedulardetails)
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'openforcontrolstatus')
  dbConnector.callProcedure(request)
}

function openforcontrolstatusanswered (req, res, schedulardetails) {
  var j
  var i
  var answered = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      
      var allriskownersdetails = []
      forEach(schedulardetails, function (details, index, arr) {
        var done = this.async();
        (function addItem (details2) {
          controlstatusfail(req, res, details2, answered, function (count) {
            if (count) {
              for (i in count) {
                for (j in count[i]) {
                  allriskownersdetails.push(count[i][j])
                }
              }
              done()
            }
          })
        })(details)
      }, function (notAborted, arr) {
        res.json([])
        allriskownersdetails = allriskownersdetails.reduce(function (p, c) {
          if (!p.some(function (el) { return (el.control_id === c.control_id && (el.riskowner === c.riskowner)) })) p.push(c)
          return p
        }, [])
        var totalallriskowners = []
        var allriskownersdetails2 = []
        for (i in allriskownersdetails) {
          if (allriskownersdetails[i].email_setting === 'grouped_email') {
            totalallriskowners.push(allriskownersdetails[i])
          } else {
            allriskownersdetails2.push(allriskownersdetails[i])
          }
        }
        var totalallriskownersreduced = totalallriskowners.reduce(function (p, c) {
          if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
          return p
        }, [])
        for (i in totalallriskownersreduced) {
          totalallriskownersreduced[i].controls = []
          for (j in totalallriskowners) {
            if (totalallriskownersreduced[i].email == totalallriskowners[j].email) {
              totalallriskownersreduced[i].controls.push('Control Ref. No: ' + totalallriskowners[j].referenceno + ', Control: ' + totalallriskowners[j].title)
            }
          }
          totalallriskownersreduced[i].controldetails = (totalallriskownersreduced[i].controls).join('<br>')
        }
        forEach(allriskownersdetails2, function (data, index, arr6) {
          var done = this.async();
          (function addItem (data6) {
            if (data6.riskowner) {
              mailsendtoriskownerwhencontrolfail(req, res, data6, 'CONTROL_AUTO_FAILED', function (count) {
                if (count) {
                  done()
                }
              })
            } else {
              done()
            }
          })(data)
        }, function (notAborted3, arr2) {
          // This is intentional
        })
        forEach(totalallriskownersreduced, function (data, index, arr3) {
          var done = this.async();

          (function addItem (data9) {
            if (data9.riskowner) {
              mailsendtoriskownerwhencontrolfail(req, res, data9, 'GROUPED_CONTROL_AUTO_FAILED', function (count) {
                if (count) {
                  done()
                }
              })
            } else {
              done()
            }
          })(data)
        }, function (notAborted2, arr4) {
          // This is intentional
        })
      })
    }
  })
  request.on('row', function (columns) {
    answered.push(new User.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'openforcontrolstatusanswered')
  dbConnector.callProcedure(request)
}

function mailsendtoriskownerwhencontrolfail (req, res, riskownerdetails, identifier, cb) {
  var products = []

  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (riskownerdetails.email && riskownerdetails.autofailemail == 'true' && riskownerdetails.email_setting != 'no_email') {
        var content = products[0].description
        content = content.replace('[control_name]', riskownerdetails.title)
        content = content.replace('[name]', riskownerdetails.firstname)
        content = content.replace('[ref_no]', riskownerdetails.referenceno)
        content = content.replace('[control_id]', decode(riskownerdetails.control_id, 'GTYR997FFDG', 'MNH887JGT'))
        content = content.replace('[control_type]', decode(riskownerdetails.type, 'GTYR997FFDG', 'MNH887JGT'))
        content = content.replace('[control]', riskownerdetails.controldetails)
        var transporter = nodemailer.createTransport(config.smtp_setting)
        var mailOptions = {
          from: config.from_email, // sender address
          to: riskownerdetails.email, // list of receivers
          subject: products[0].subject, // Subject line
          html: content // html body
        }
        transporter.sendMail(mailOptions, function (error, info) {
          if (error) {
            console.log(error)
            logger.info('Email:', riskownerdetails.email, 'Time:', new Date(), 'Success:', 'false', 'Details:', riskownerdetails)
            return cb(error)
          } else {
            console.log('Message sent: ' + info)
            logger.info('Email:', riskownerdetails.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', riskownerdetails)
            return cb(info)
          }
        })
      } else {
        return cb([])
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Controlassessment.Selectautofailed(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectautofailed')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function controlstatusfail (req, res, schedulardetails, answered, cb) {
  
  var totalquestions = 0
  var totalanswers = 0
  if (schedulardetails.repeatfrequency === 'Daily') {
    var k = 1
    if (schedulardetails.repeatsnum) {
      k = 1 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Weekly') {
    k = 7
    if (schedulardetails.repeatsnum) {
      k = 7 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Monthly') {
    k = 30
    if (schedulardetails.repeatsnum) {
      k = 30 * (schedulardetails.repeatsnum)
    }
  }
  if (schedulardetails.repeatfrequency === 'Yearly') {
    k = 365
    if (schedulardetails.repeatsnum) {
      k = 365 * (schedulardetails.repeatsnum)
    }
  }
  var now = new Date()
  now.setUTCHours(0, 0, 0, 0)
  var startson = new Date(schedulardetails.startson)
  schedulardetails.status = 'pending'
  schedulardetails.answereddates = []
  var questionsarray = []
  var now2
  if (new Date(schedulardetails.endson) > now) {
    now2 = now
  } else {
    now2 = new Date(schedulardetails.endson)
  }
  for (var d = startson; d <= now2; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+k)) {
  
    var dd = d.getDate()
    var mm = d.getMonth() + 1 // January is 0!
    var yyyy = d.getFullYear()
    if (dd < 10) {
      dd = '0' + dd
    }
    if (mm < 10) {
      mm = '0' + mm
    }
    var questiondate = mm + '/' + dd + '/' + yyyy
    var newquestiondate = yyyy + '-' + mm + '-' + dd

    questionsarray.push(newquestiondate)
    totalquestions++
    var j
    for (j in answered) {
      if (answered[j].id == schedulardetails.id) {
        if (answered[j].questioncreateddate == questiondate) {
          totalanswers++
          schedulardetails.answereddates.push(newquestiondate)
        }
      }
    }
  }

  var filtered = questionsarray.filter(function (e) { return this.indexOf(e) < 0 }, schedulardetails.answereddates)

  var emailtoriskowner = []
  if (filtered) {
    forEach(filtered, function (filteredq, index, arr) {
      var done = this.async();
      (function addItem (filteredq2) {
        updatecontrolassessmentschedule(req, res, schedulardetails, 'autofail', filteredq2, now, function (count) {
          if (count) {
            emailtoriskowner.push(count)
            done()
          }
        })
      })(filteredq)
    }, function (notAborted, arr) {
      return cb(emailtoriskowner)
    })
  } else {
    return cb([])
  }

  // }
}
function updatecontrolassessmentschedule (req, res, schedulardetails, type, filteredq, now, cb) {
  var products = []
  if (schedulardetails.openfor) {
    var qn_date_open_field_added = new Date(filteredq)
    qn_date_open_field_added.setDate((new Date(qn_date_open_field_added)).getDate() +
    (schedulardetails.openfor))
    if (qn_date_open_field_added < now) {
      var request = new Request('dbo.Managerisk', function (err, rowCount) {
        if (err) {
          console.log(err)
          res.status(500).json({ error: err })
          return cb(products)
        } else {
          dbConnector.closeConnection(request.__connection)
          return cb(products)
        }
      })
      request.on('row', function (columns) {
        products.push(new Controlassessment.emailtoriskowneritems(columns))
      })
      var ip = req.session.ipaddress
      var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
      request.addParameter('StatementType', TYPES.VarChar, 'updatecontrolassessmentschedule')
      request.addParameter('id', TYPES.Int, schedulardetails.id)
      request.addParameter('question', TYPES.VarChar, schedulardetails.question)
      request.addParameter('stype', TYPES.VarChar, type)
      request.addParameter('orgid', TYPES.Int, schedulardetails.organisation_id)
      request.addParameter('Controlid', TYPES.Int, schedulardetails.control_id)
      request.addParameter('questioncreateddate', TYPES.VarChar, filteredq)
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      dbConnector.callProcedure(request)
    } else {
      return cb(products)
    }
  } else {
    return cb(products)
  }
}

function deletelogindetails (req, res) {
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json('Recored deleted successfully')
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletelogindetails')
  dbConnector.callProcedure(request)
}

function flipbackscore (req, res) {
  var i
  var details = []
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      req.body.array_oforg_risk_id = []
      req.body.risk = []

      for (i in details) {
        req.body.array_oforg_risk_id.push(details[i].org_risk_id)
        req.body.risk.push({
          id: details[i].id,
          org_risk_id: details[i].org_risk_id
        })
      }

      Commonfile.flipback(req, res, function (result) {
        res.json('Recored deleted successfully')
        for (i in result) {
          
          cronflipingscore(req, res, result[i])
          
        }
      })
    }
  })
  request.on('row', function (columns) {
    details.push(new Controlassessment.scoreflipbacktors(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cronscoreflipbacktors')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function cronflipingscore (req, res, result) {
  var request = new Request('dbo.Controlassessments', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'cronflipingscore')
  request.addParameter('status', TYPES.VarChar, result.status)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('organisaton_risk_id', TYPES.Int, result.org_risk_id)
  request.addParameter('id', TYPES.VarChar, result.id)

  dbConnector.callProcedure(request)
}
function riskreviewemail (req, res) {
  var date = new Date()
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var dt = date.getDate()
  if (dt < 10) {
    dt = '0' + dt
  }
  if (month < 10) {
    month = '0' + month
  }
  date = year + '-' + month + '-' + dt
  var riskreview = []
  var request = new Request('dbo.Userlogin', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var identifier = 'RISK_REVIEWER'
      var total = []
      var riskreview1 = []
      for (var i in riskreview) {
        if (riskreview[i].email_setting === 'grouped_email') {
          total.push(riskreview[i])
        } else {
          riskreview1.push(riskreview[i])
        }
      }

      total = total.reduce(function (p, c) {
        if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
        return p
      }, [])

      sendMailaction(req, res, riskreview1, total, identifier, 'RISK_REVIEWER')
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    riskreview.push(new User.internalaudittimelinemail(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskreviewemail')
  request.addParameter('Date', TYPES.VarChar, date)

  dbConnector.callProcedure(request)
}
function liveemail (req, res, riskmoderator) {
  var identifier = 'VALIDATE_TREATMENT'
  var products = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var content = products[0].description
      content = content.replace('[name]', products[1].firstname)
      content = content.replace('[risk_id]', decode(99, 'GTYR997FFDG', 'MNH887JGT'))
      var transporter = nodemailer.createTransport(config.smtp_setting)
      var mailOptions = {
        from: config.from_email, // sender address
        to: products[1].email, // list of receivers
        subject: products[0].subject, // Subject line
        html: content // html body
      }
      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log(error)
        } else {
          console.log('Message sent: ' + info)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisationcontrol.Email(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier2')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('id', TYPES.VarChar, 81)
  dbConnector.callProcedure(request)
}

function decode (str, salt1, salt2) {
  var res1 = salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}
var controller = {
  controlassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      controlassessmentschedular(req, res, 'dbo.Userlogin', 'Controlassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  cmcontrolassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      controlassessmentschedular(req, res, 'dbo.Organisationclauses', 'Cmcontrolassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  actiontimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      actiontimelinemail(req, res, 'Actiontimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  cmactiontimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      actiontimelinemail(req, res, 'cmactiontimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  internalaudittimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'internalaudittimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  internalauditfollowupmail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'internalauditfollowupmail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  externalauditfollowupmail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'externalauditfollowupmail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  compliancefollowupmail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'compliancefollowupmail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  externalaudittimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'externalaudittimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  incidenttimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'incidenttimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  customertimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'customertimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  compliance_non_conformitiestimelinemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      internalauditfollowupmail(req, res, 'compliance_non_conformitiestimelinemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      openforcontrolstatus(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  deletelogindetails: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      deletelogindetails(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  flipbackscore: function (req, res) {
    console.log('sdfsdfsdf')
    if (req.body.secretparam === config.secretparam) {
      flipbackscore(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  riskreviewemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      riskreviewemail(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  linkwithermcronemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      linkwithermcronemail(req, res, 'linkwithermcronemail')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  compliance_non_conformitieslinkwitherm: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      complianceNonConformitieslinkwitherm(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  customerlinkwitherm: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      linkwithermcronemail(req, res, 'customerlinkwitherm')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  incidentlinkwitherm: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      linkwithermcronemail(req, res, 'incidentlinkwitherm')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  gdprincidentlinkwitherm: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      gdprincidentlinkwitherm(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  externallinkwitherm: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      linkwithermcronemail(req, res, 'externallinkwitherm')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },

  liveemail: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      liveemail(req, res)
    } else {
      res.send('Incorrect Secret Parameter')
    }
  }

}
module.exports = controller
