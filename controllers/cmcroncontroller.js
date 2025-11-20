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
var async = require('async')
var btoa = require('btoa')
var forEach = require('async-foreach').forEach

var cmdate = new Date()
var cmyear = cmdate.getFullYear()
var cmmonth = cmdate.getMonth() + 1
var cmdt = cmdate.getDate()
if (cmdt < 10) {
  cmdt = '0' + cmdt
}
if (cmmonth < 10) {
  cmmonth = '0' + cmmonth
}
cmdate = cmyear + '_' + cmmonth + '_' + cmdt
var logger = require('logger').createLogger()
logger = require('logger').createLogger('logs/cmcontrolstatuscron_' + cmdate + '.log')
function soccontrolassessmentschedular (req, res, Statement) {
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
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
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
          if (schedulardetails[i].ends === 'Never') {
            endsondateof2years = new Date(year1, month1, day1 + 2)
          } else {
            var now = new Date()
            now.setUTCHours(0, 0, 0, 0)
            if (new Date(endson) > now) {
              endsondateof2years = new Date(year1, month1, day1 + 2)
            } else {
              endsondateof2years = endson
            }
            
          }
          for (var d = startson; d <= endsondateof2years; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+count)) {
         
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
              if (((answeredquestion[m].id) === (schedulardetails[i].id)) && ((answeredquestion[m].questioncreateddate) == questiondate)) {
                answered = true
              }
            }
            if (answered === false && schedulardetails[i].openfor) {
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
            if (answered === false && today == questiondate) {
              schedulardetails[i].questiondatelinkschedular = questiondate
              schedulardetails[i].questionschedular = schedulardetails[i].question + '(Date: ' + questiondate + ')'
              schedulardetailsoutput.push(schedulardetails[i])
            }
          }
        }
      }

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

        if (schedulardetailsoutput[i].email_setting === 'grouped_email') {
          total.push(schedulardetailsoutput[i])
        } else {
          schedulardetailsoutput1.push(schedulardetailsoutput[i])
        }
      }
      for (i in openforoutput) {
        openforoutput[i].questiondatelink = openforoutput[i].questiondatelinkopenfor
        openforoutput[i].question = openforoutput[i].questionopenfor

        if (openforoutput[i].email_setting === 'grouped_email') {
          total.push(openforoutput[i])
        } else {
          openforoutput1.push(openforoutput[i])
        }
      }
      for (i in reminderoutput) {
        reminderoutput[i].questiondatelink = reminderoutput[i].questiondatelinkreminder
        reminderoutput[i].question = reminderoutput[i].questionreminder

        if (reminderoutput[i].email_setting === 'grouped_email') {
          total.push(reminderoutput[i])
        } else {
          reminderoutput1.push(reminderoutput[i])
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

      sendMail(res, schedulardetailsoutput1, openforoutput1, reminderoutput1, totalreduced, Statement)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.Controlassessmentschedular(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, Statement)
  request.addParameter('Date', TYPES.VarChar, date)
  dbConnector.callProcedure(request)
}

function archivedriskornot (req, res, value, cb) {
  var risk = []
  var i
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      if (risk) {
        if (risk.length > 0) {
          value.risk = true
        }
        for (i in risk) {
          if (risk[i].emailtype === 'ccemail') {
            value.emailtype = risk[i].emailtype
          } else {
            value.emailtype = risk[i].emailtype
            break
          }
        }
      }

      return cb(risk)
    }
  })
  request.on('row', function (columns) {
    risk.push(new User.cmarchivedriskornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'cmarchivedriskornot')
  request.addParameter('cmtype', TYPES.VarChar, value.cmtype)
  request.addParameter('id', TYPES.Int, value.control_id)
  dbConnector.callProcedure(request)
}
function testarchivedriskornot (req, res, value, cb) {
  var i
  var risk = []
  var request = new Request('dbo.Organisationclauses', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (risk) {
        if (risk.length > 0) {
          value.risk = true
        }
        for (i in risk) {
          if (risk[i].emailtype === 'ccemail') {
            value.emailtype = risk[i].emailtype
          } else {
            value.emailtype = risk[i].emailtype
            break
          }
        }
      }
      return cb(risk)
    }
  })
  request.on('row', function (columns) {
    risk.push(new User.archivedriskornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'testarchivedriskornot')
  request.addParameter('id', TYPES.Int, value.control_id)
  request.addParameter('type', TYPES.VarChar, value.control_type)
  dbConnector.callProcedure(request)
}
function sendMail (res, schedulardetailsoutput, openforoutput, reminderoutput, total1, cronType) {
  var identifier
  if (schedulardetailsoutput[0] && schedulardetailsoutput[0].emailtype === 'clause') {
    identifier = 'CM_CLAUSE_ASSMENT'
  } else {
    if (schedulardetailsoutput[0] && (schedulardetailsoutput[0].emailtype === 'ccemail')) {
      identifier = 'CM_CNTRL_ASSMENT'
    } else {
      identifier = 'CNTRL_ASSMENT'
    }
  }
  if (cronType === 'soccontrolassessmentschedular') {
    identifier = 'SOC_CNTRL_ASSMENT'
  }
  else if (cronType === 'soctestcontrolassessmentschedular') {
    identifier = 'SOC_TEST_CNTRL_ASSMENT'
  }
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var output = [{ details: schedulardetailsoutput, emailtemplatedetails: Identifierdetails[0] }]
      notansweredsendMail(res, output, openforoutput, reminderoutput, total1, cronType)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function notansweredsendMail (res, output, openforoutput, reminderoutput, total1, cronType) {
  var identifier
  if (openforoutput[0] && openforoutput[0].emailtype === 'clause') {
    identifier = 'CM_CLASUE_QUESTION_NOT_ANSWERED'
  } else {
    if (openforoutput[0] && (openforoutput[0].emailtype === 'ccemail')) {
      identifier = 'CM_QUESTION_NOT_ANSWERED'
    } else {
      identifier = 'QUESTION_NOT_ANSWERED'
    }
  }
  if (cronType === 'soccontrolassessmentschedular' || cronType === 'soctestcontrolassessmentschedular') {
    identifier = 'SOC_QUESTION_NOT_ANSWERED'
  }
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: openforoutput, emailtemplatedetails: Identifierdetails[0] })
      remindersendMail(res, output, reminderoutput, total1, cronType)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function remindersendMail (res, output, reminderoutput, total1, cronType) {
  var identifier
  if (reminderoutput[0] && reminderoutput[0].emailtype === 'clause') {
    identifier = 'CM_CLAUSE_ASSESSMENT_REMINDER'
  } else {
    if (reminderoutput[0] && (reminderoutput[0].emailtype === 'ccemail')) {
      identifier = 'CM_CONTROL_ASSESSMENT_REMINDER'
    } else {
      identifier = 'CONTROL_ASSESSMENT_REMINDER'
    }
  }
  if (cronType === 'soccontrolassessmentschedular' || cronType === 'soctestcontrolassessmentschedular')
  {
    identifier = 'SOC_CONTROL_ASSESSMENT_REMINDER'
  }
  var Identifierdetails = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      output.push({ details: reminderoutput, emailtemplatedetails: Identifierdetails[0] })
      groupedEmail(res, output, total1, cronType)
    }
  })
  request.on('row', function (columns) {
    Identifierdetails.push(new Email.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function groupedEmail (res, output, total1, cronType) {
  var identifier
  if (total1[0] && total1[0].emailtype === 'clause') {
    identifier = 'CM_GROUPED_CLAUSE_ASSMENT'
  } else {
    if (total1[0] && (total1[0].emailtype === 'ccemail')) {
      identifier = 'CM_GROUPED_CNTRL_ASSMENT'
    } else {
      identifier = 'GROUPED_CNTRL_ASSMENT'
    }
  }
  if (cronType === 'soccontrolassessmentschedular' || cronType === 'soctestcontrolassessmentschedular'){
    identifier = 'SOC_GROUPED_CNTRL_ASSMENT'
  }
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
function cmopenforcontrolstatus (req, res, statementName) {
  var schedulardetails = []
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName === 'Cmopenforcontrolstatus') {
        openforcontrolstatusanswered(req, res, schedulardetails, 'cmopenforcontrolstatusanswered')
      } else {
        openforcontrolstatusanswered(req, res, schedulardetails, 'test_openforcontrolstatusanswered')
      }
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function openforcontrolstatusanswered (req, res, schedulardetails, statementName) {
  var answered = []
  var j
  var i
  var request = new Request('dbo.Organisationclauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var allriskownersdetails = []
      forEach(schedulardetails, function (details, index, arr) {
        var done = this.async();
        (function addItem (details2) {
          if (statementName === 'cmopenforcontrolstatusanswered') {
            controlstatusfail(req, res, details2, answered, 'controlstatusfail', function (count) {
              if (count) {
                for (i in count) {
                  for (j in count[i]) {
                    allriskownersdetails.push(count[i][j])
                  }
                }
                done()
              }
            })
          } else {
            controlstatusfail(req, res, details2, answered, 'test_controlstatusfail', function (count2) {
              if (count2) {
                for (i in count2) {
                  for (j in count2[i]) {
                    allriskownersdetails.push(count2[i][j])
                  }
                }
                done()
              }
            })
          }
        })(details)
      }, function (notAborted, arr) {
        res.json([])
        if (statementName === 'cmopenforcontrolstatusanswered') {
          allriskownersdetails = allriskownersdetails.reduce(function (p, c) {
            if (!p.some(function (el) { return (el.control_id === c.control_id && (el.riskowner === c.riskowner)) })) p.push(c)
            return p
          }, [])
        } else {
          allriskownersdetails = allriskownersdetails.reduce(function (p, c) {
            if (!p.some(function (el) { return ((el.control_id === c.control_id) && (el.type === c.type) && (el.riskowner === c.riskowner)) })) p.push(c)
            return p
          }, [])
        }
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
        forEach(allriskownersdetails2, function (data, index, arr5) {
          var done = this.async();
          (function addItem (data2) {
            if (data2.riskowner) {
              mailsendtoriskownerwhencontrolfail(req, res, data2, 'CONTROL_AUTO_FAILED', function (count) {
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
          (function addItem (data2) {
            if (data2.riskowner) {
              mailsendtoriskownerwhencontrolfail(req, res, data2, 'GROUPED_CONTROL_AUTO_FAILED', function (count3) {
                if (count3) {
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
    if (statementName === 'cmopenforcontrolstatusanswered') {
      answered.push(new User.openforcontrolstatusanswered(columns))
    } else {
      answered.push(new User.testopenforcontrolstatusanswered(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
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
      if (riskownerdetails.email && riskownerdetails.autofailemail === 'true' && riskownerdetails.email_setting !== 'no_email') {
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
function decode (str, salt1, salt2) {
  var res1 = salt1 + str + salt2
  var res = btoa(res1)
  return res.replace(' ', '')
}
function controlstatusfail (req, res, schedulardetails, answered, statementName, cb) {
  var totalquestions = 0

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
      if (statementName === 'controlstatusfail') {
        if (answered[j].id === schedulardetails.id) {
          if (answered[j].questioncreateddate == questiondate) {
            schedulardetails.answereddates.push(newquestiondate)
          }
        }
      } else {
        if (answered[j].id === schedulardetails.id && answered[j].control_type === schedulardetails.control_type) {
          if (answered[j].questioncreateddate == questiondate) {
            schedulardetails.answereddates.push(newquestiondate)
          }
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
        if (statementName === 'controlstatusfail') {
          updatecontrolassessmentschedule(req, res, schedulardetails, 'autofail', filteredq2, now, 'dbo.Cmclause', 'cmupdatecontrolassessmentschedule', function (count) {
            if (count) {
              emailtoriskowner.push(count)
              done()
            }
          })
        } else {
          updatecontrolassessmentschedule(req, res, schedulardetails, 'autofail', filteredq2, now, 'dbo.Organisationclauses', 'test_updatecontrolassessmentschedule', function (count4) {
            if (count4) {
              emailtoriskowner.push(count4)
              done()
            }
          })
        }
      })(filteredq)
    }, function (notAborted, arr) {
      return cb(emailtoriskowner)
    })
  } else {
    return cb([])
  }
}
function updatecontrolassessmentschedule (req, res, schedulardetails, type, filteredq, now, spName, statementName, cb) {
  var products = []
  if (schedulardetails.openfor) {
    var qnDateOpenFieldAdded = new Date(filteredq)
    qnDateOpenFieldAdded.setDate((new Date(qnDateOpenFieldAdded)).getDate() +
    (schedulardetails.openfor))
    if (qnDateOpenFieldAdded < now) {
      var request = new Request(spName, function (err, rowCount) {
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
      request.addParameter('StatementType', TYPES.VarChar, statementName)
      request.addParameter('id', TYPES.Int, schedulardetails.id)
      request.addParameter('question', TYPES.VarChar, schedulardetails.question)
      request.addParameter('stype', TYPES.VarChar, type)
      request.addParameter('orgid', TYPES.Int, schedulardetails.organisation_id)
      request.addParameter('Controlid', TYPES.Int, schedulardetails.control_id)
      if (statementName === 'test_updatecontrolassessmentschedule') {
        request.addParameter('type', TYPES.VarChar, schedulardetails.control_type)
      }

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
function policiesOpenforcontrolstatus (req, res, statementName) {
  var schedulardetails = []
  var request = new Request('dbo.Policiesandprocedures', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName === 'policies_openforcontrolstatus') {
        policiesOpenforcontrolstatusanswered(req, res, schedulardetails, 'policies_openforcontrolstatusanswered')
      } else if (statementName === 'policiestest_openforcontrolstatus') {
        policiesOpenforcontrolstatusanswered(req, res, schedulardetails, 'policiestest_openforcontrolstatusanswered')
      } else if (statementName === 'clause_openforcontrolstatus') {
        policiesOpenforcontrolstatusanswered(req, res, schedulardetails, 'clause_openforcontrolstatusanswered')
      } else if (statementName === 'clausetest_openforcontrolstatus') {
        policiesOpenforcontrolstatusanswered(req, res, schedulardetails, 'clausetest_openforcontrolstatusanswered')
      }
    }
  })
  request.on('row', function (columns) {
    schedulardetails.push(new User.openforcontrolstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function policiesOpenforcontrolstatusanswered (req, res, schedulardetails, statementName) {
  var answered = []
  var request = new Request('dbo.Policiesandprocedures', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName === 'policies_openforcontrolstatusanswered') {
        clauseControlstatusfail(req, res, schedulardetails, answered, 'policies')
      } else if (statementName === 'clause_openforcontrolstatusanswered') {
        clauseControlstatusfail(req, res, schedulardetails, answered, 'clause')
      } else if (statementName === 'clausetest_openforcontrolstatusanswered') {
        clauseControlstatusfail(req, res, schedulardetails, answered, 'test')
      } else {
        clauseControlstatusfail(req, res, schedulardetails, answered, 'policies_test')
      }
    }
  })
  request.on('row', function (columns) {
    answered.push(new User.openforcontrolstatusanswered(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function clauseControlstatusfail (req, res, schedulardetails, answered, statementName) {
  res.json([])
  var i
  var k
  for (i in schedulardetails) {
    var totalquestions = 0

    if (schedulardetails[i].repeatfrequency === 'Daily') {
      k = 1
      if (schedulardetails[i].repeatsnum) {
        k = 1 * (schedulardetails[i].repeatsnum)
      }
    }
    if (schedulardetails[i].repeatfrequency === 'Weekly') {
      k = 7
      if (schedulardetails[i].repeatsnum) {
        k = 7 * (schedulardetails[i].repeatsnum)
      }
    }
    if (schedulardetails[i].repeatfrequency === 'Monthly') {
      k = 30
      if (schedulardetails[i].repeatsnum) {
        k = 30 * (schedulardetails[i].repeatsnum)
      }
    }
    if (schedulardetails[i].repeatfrequency === 'Yearly') {
      k = 365
      if (schedulardetails[i].repeatsnum) {
        k = 365 * (schedulardetails[i].repeatsnum)
      }
    }
    var now = new Date()
    now.setUTCHours(0, 0, 0, 0)
    var startson = new Date(schedulardetails[i].startson)
    schedulardetails[i].status = 'pending'
    schedulardetails[i].answereddates = []
    var questionsarray = []
    var now2
    if (new Date(schedulardetails[i].endson) > now) {
      now2 = now
    } else {
      now2 = new Date(schedulardetails[i].endson)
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
        if (answered[j].id === schedulardetails[i].id) {
          if (answered[j].questioncreateddate == questiondate) {
            schedulardetails[i].answereddates.push(newquestiondate)
          }
        }
      }
    }
    var filtered = questionsarray.filter(function (e) { return this.indexOf(e) < 0 }, schedulardetails[i].answereddates)

    var q
    for (q in filtered) {
      if (schedulardetails[i].openfor) {
        var qnDateOpenFieldAdded = new Date(filtered[q])
        qnDateOpenFieldAdded.setDate((new Date(qnDateOpenFieldAdded)).getDate() +
        (schedulardetails[i].openfor))
        if (qnDateOpenFieldAdded < now) {
          if (statementName === 'clause') {
            clauseUpdatecontrolassessmentschedule(req, res, schedulardetails[i], 'autofail', filtered[q], 'clause_updatecontrolassessmentschedule')
          } else if (statementName === 'policies') {
            clauseUpdatecontrolassessmentschedule(req, res, schedulardetails[i], 'autofail', filtered[q], 'policies_updatecontrolassessmentschedule')
          } else if (statementName === 'policies_test') {
            clauseUpdatecontrolassessmentschedule(req, res, schedulardetails[i], 'autofail', filtered[q], 'policiestest_updatecontrolassessmentschedule')
          } else {
            clauseUpdatecontrolassessmentschedule(req, res, schedulardetails[i], 'autofail', filtered[q], 'clausetest_updatecontrolassessmentschedule')
          }
        }
      }
    }
  }
}

function clauseUpdatecontrolassessmentschedule (req, res, schedulardetails, type, qnDateOpenFieldAdded, statementName) {
  var request = new Request('dbo.Policiesandprocedures', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  var ip = req.session.ipaddress
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, schedulardetails.id)
  request.addParameter('question', TYPES.VarChar, schedulardetails.question)
  request.addParameter('stype', TYPES.VarChar, type)
  request.addParameter('orgid', TYPES.Int, schedulardetails.organisation_id)
  if (statementName === 'policies_updatecontrolassessmentschedule' || statementName === 'policiestest_updatecontrolassessmentschedule' || statementName === 'clausetest_updatecontrolassessmentschedule') {
    request.addParameter('Controlid', TYPES.Int, schedulardetails.control_id)
  }
  request.addParameter('questioncreateddate', TYPES.VarChar, qnDateOpenFieldAdded)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function clauseassessmentschedular (req, res, spName, statementName) {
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
          for (var d = startson; d <= endsondateof2years; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+count)) {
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
              if (statementName === 'cmtestcontrolassessmentschedular') {
                if (((answeredquestion[m].id) === (schedulardetails[i].id)) && ((answeredquestion[m].questioncreateddate) == questiondate) && ((answeredquestion[m].control_type) == (schedulardetails[i].control_type))) {
                  answered = true
                }
              } else {
                if (((answeredquestion[m].id) === (schedulardetails[i].id)) && ((answeredquestion[m].questioncreateddate) == questiondate)) {
                  answered = true
                }
              }
            }
            if (answered === false && schedulardetails[i].openfor) {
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
                  reminderoutput.push(schedulardetails[i])
                }
              }
            }
            if (answered === false && today == questiondate) {
              schedulardetailsoutput.push(schedulardetails[i])
            }
          }
        }
      }

      async.each(schedulardetailsoutput, function (value, callback) {
        if (statementName === 'cmtestcontrolassessmentschedular') {
          testarchivedriskornot(req, res, value, function (output) {
            callback()
          })
        } else if (statementName === 'policiesassessmentschedular') {
          value.cmtype = 'policies'
          archivedriskornot(req, res, value, function (output) {
            callback()
          })
        } else if (statementName === 'testpoliciesassessmentschedular') {
          archivedriskornot(req, res, value, function (output) {
            callback()
          })
        } else {
          archivedclauseornot(req, res, value, function (output) {
            callback()
          })
        }
      }, function (err1) {
        if (err1) {
          console.log('A file failed to process')
        } else {
          async.each(openforoutput, function (value, callback) {
            if (statementName === 'cmtestcontrolassessmentschedular') {
              testarchivedriskornot(req, res, value, function (output2) {
                callback()
              })
            } else if (statementName === 'policiesassessmentschedular') {
              value.cmtype = 'policies'
              archivedriskornot(req, res, value, function (output2) {
                callback()
              })
            } else if (statementName === 'testpoliciesassessmentschedular') {
              archivedriskornot(req, res, value, function (output2) {
                callback()
              })
            } else {
              archivedclauseornot(req, res, value, function (output2) {
                callback()
              })
            }
          }, function (err2) {
            if (err2) {
              console.log('A file failed to process')
            } else {
              async.each(reminderoutput, function (value, callback) {
                if (statementName === 'cmtestcontrolassessmentschedular') {
                  testarchivedriskornot(req, res, value, function (output3) {
                    callback()
                  })
                } else if (statementName === 'policiesassessmentschedular') {
                  value.cmtype = 'policies'
                  archivedriskornot(req, res, value, function (output3) {
                    callback()
                  })
                } else if (statementName === 'testpoliciesassessmentschedular') {
                  archivedriskornot(req, res, value, function (output3) {
                    callback()
                  })
                } else {
                  archivedclauseornot(req, res, value, function (output3) {
                    callback()
                  })
                }
              }, function (err3) {
                if (err3) {
                  console.log('A file failed to process')
                } else {
                  var total = []
                  var schedulardetailsoutput1 = []
                  var openforoutput1 = []
                  var reminderoutput1 = []
                  for (i in schedulardetailsoutput) {
                    if (statementName === 'policiesassessmentschedular' || statementName === 'testpoliciesassessmentschedular') {
                      if (schedulardetailsoutput[i].email_setting === 'grouped_email') {
                        total.push(schedulardetailsoutput[i])
                      } else {
                        schedulardetailsoutput1.push(schedulardetailsoutput[i])
                      }
                    } else {
                      if (schedulardetailsoutput[i].risk === true) {
                        if (schedulardetailsoutput[i].email_setting === 'grouped_email') {
                          total.push(schedulardetailsoutput[i])
                        } else {
                          schedulardetailsoutput1.push(schedulardetailsoutput[i])
                        }
                      }
                    }
                  }
                  for (i in openforoutput) {
                    if (statementName === 'policiesassessmentschedular' || statementName === 'testpoliciesassessmentschedular') {
                      if (openforoutput[i].email_setting === 'grouped_email') {
                        total.push(openforoutput[i])
                      } else {
                        openforoutput1.push(openforoutput[i])
                      }
                    } else {
                      if (openforoutput[i].risk === true) {
                        if (openforoutput[i].email_setting === 'grouped_email') {
                          total.push(openforoutput[i])
                        } else {
                          openforoutput1.push(openforoutput[i])
                        }
                      }
                    }
                  }
                  for (i in reminderoutput) {
                    if (statementName === 'policiesassessmentschedular' || statementName === 'testpoliciesassessmentschedular') {
                      if (reminderoutput[i].email_setting === 'grouped_email') {
                        total.push(reminderoutput[i])
                      } else {
                        reminderoutput1.push(reminderoutput[i])
                      }
                    } else {
                      if (reminderoutput[i].risk === true) {
                        if (reminderoutput[i].email_setting === 'grouped_email') {
                          total.push(reminderoutput[i])
                        } else {
                          reminderoutput1.push(reminderoutput[i])
                        }
                      }
                    }
                  }
                  total = total.reduce(function (p, c) {
                    if (!p.some(function (el) { return el.email === c.email })) { p.push(c) }
                    return p
                  }, [])
                  sendMail(res, schedulardetailsoutput1, openforoutput1, reminderoutput1, total, 'cm')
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
    if (statementName === 'cmtestcontrolassessmentschedular') {
      schedulardetails.push(new User.test_controlassessmentschedular(columns))
    } else {
      schedulardetails.push(new User.Controlassessmentschedular(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Date', TYPES.VarChar, date)
  dbConnector.callProcedure(request)
}

function archivedclauseornot (req, res, value, cb) {
  var i
  var risk = []
  var request = new Request('dbo.Policiesandprocedures', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (risk) {
        if (risk.length > 0) {
          value.risk = true
        }
        for (i in risk) {
          value.emailtype = risk[i].emailtype
          break
        }
      }
      return cb(risk)
    }
  })
  request.on('row', function (columns) {
    risk.push(new User.cmarchivedriskornot(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'archivedclauseornot')
  request.addParameter('id', TYPES.Int, value.control_id)
  dbConnector.callProcedure(request)
}
var controller = {
  cmopenforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      cmopenforcontrolstatus(req, res, 'Cmopenforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  cmtest_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      cmopenforcontrolstatus(req, res, 'cmtest_openforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  policies_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      policiesOpenforcontrolstatus(req, res, 'policies_openforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  policiestest_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      policiesOpenforcontrolstatus(req, res, 'policiestest_openforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  cmtestcontrolassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      clauseassessmentschedular(req, res, 'dbo.Organisationclauses', 'cmtestcontrolassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  policiesassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      clauseassessmentschedular(req, res, 'dbo.Policiesandprocedures', 'policiesassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  testpoliciesassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      clauseassessmentschedular(req, res, 'dbo.Policiesandprocedures', 'testpoliciesassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  clause_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      policiesOpenforcontrolstatus(req, res, 'clause_openforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  clausetest_openforcontrolstatus: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      policiesOpenforcontrolstatus(req, res, 'clausetest_openforcontrolstatus')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  clauseassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      clauseassessmentschedular(req, res, 'dbo.Policiesandprocedures', 'clauseassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  testclauseassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      clauseassessmentschedular(req, res, 'dbo.Policiesandprocedures', 'testclauseassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  archivedriskornot: function (req, res, value, cb) {
    archivedriskornot(req, res, value, cb)
  },
  sendMail: function (res, schedulardetailsoutput, openforoutput, reminderoutput, total1) {
    sendMail(res, schedulardetailsoutput, openforoutput, reminderoutput, total1, 'cm')
  },
  soccontrolassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      soccontrolassessmentschedular(req, res, 'soccontrolassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  },
  soctestcontrolassessmentschedular: function (req, res) {
    if (req.body.secretparam === config.secretparam) {
      soccontrolassessmentschedular(req, res, 'soctestcontrolassessmentschedular')
    } else {
      res.send('Incorrect Secret Parameter')
    }
  }

}
module.exports = controller
