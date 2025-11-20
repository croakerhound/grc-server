var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Dashboardbuilder = require('../models/dashboardbuilder')
var async = require('async')

var fs = require('fs')
var config = require('../config')
var Commonfile = require('../controllers/commontbfields')
function testing (req, res) {
  var pdf = require('html-pdf')
  var orgId
  var dir2
  var dir3
  var date = Date.now()
  var dir
  if (req.body.value === 'endreport') {
    orgId = req.body.org_id

    dir2 = config.fileuploadpath + 'boardreport/' + orgId
    if (!fs.existsSync(dir2)) {
      fs.mkdirSync(dir2)
    }
    dir3 = dir2 + '/' + req.body.userid
    if (!fs.existsSync(dir3)) {
      fs.mkdirSync(dir3)
    }
    var dir4 = dir3 + '/' + req.body.report_no
    if (!fs.existsSync(dir4)) {
      fs.mkdirSync(dir4)
    }
    dir = dir4 + '/' + date + 'report.pdf'
    req.body.filename = date + 'report.pdf'
    req.body.file = req.body.reporttitle + '.pdf'

    savepdf(req, res)
  } else {
    orgId = req.body.org_id
    dir2 = config.fileuploadpath + 'boardreport/' + orgId
    if (!fs.existsSync(dir2)) {
      fs.mkdirSync(dir2)
    }
    dir3 = dir2 + '/' + req.body.userid
    if (!fs.existsSync(dir3)) {
      fs.mkdirSync(dir3)
    }
    dir = dir3 + '/generatedpdf.pdf'
  }
  fs.readFile('boardreportpdftemplate.html', 'utf8', function (err, data) {
    var result = data.replace('boardreportpdftemplatehtml', req.body.docDefinition)
    var options = {
      border: {
        top: '.1in',
        right: '.1in',
        left: '.1in'
      }
    }
    pdf.create(result, options).toFile(dir, function (err2, res2) {
      if (err2) return console.log(err2)
      console.log(res2)
      res.json([])
    })
  })
}
function converthtmltopdf (req, res) {
  var orgId = req.body.org_id
  var dir2 = config.fileuploadpath + 'gdpr_policy/' + orgId
  if (!fs.existsSync(dir2)) {
    fs.mkdirSync(dir2)
  }
  var dir3 = dir2 + '/' + req.body.sectionid
  if (!fs.existsSync(dir3)) {
    fs.mkdirSync(dir3)
  }
  var pdf = require('html-pdf')
  fs.writeFile(dir3 + '/publishedhtmlfile.html', req.body.divcontent, function (err) {
    if (err) throw err
    var html = fs.readFileSync(dir3 + '/publishedhtmlfile.html', 'utf8')
    var options = { format: 'A3' }
    pdf.create(html, options).toFile(dir3 + '/publishedpdffile.pdf', function (err2, res1) {
      if (err2) return console.log(err2)
      res.json([])
      req.body.filename = 'publishedpdffile.pdf'
      savepublishedpdffile(req, res, 'savepublishedpdffile')
    })
  })
}
function savepublishedpdffile (req, res, statementName) {
  var request = new Request('dbo.Policymanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('filename', TYPES.VarChar, req.body.filename)
  request.addParameter('id', TYPES.VarChar, req.body.sectionid)
  dbConnector.callProcedure(request)
}
function convertcmdrhtmltopdf (req, res, value) {
  var orgId = req.body.org_id
  var dir2 = config.fileuploadpath + value + '/' + orgId
  if (!fs.existsSync(dir2)) {
    fs.mkdirSync(dir2)
  }
  var dir3 = dir2 + '/' + req.body.sectionid
  if (!fs.existsSync(dir3)) {
    fs.mkdirSync(dir3)
  }
  var pdf = require('html-pdf')
  if (value === 'cmdocumentrepository') {
    var param1 = dir3 + '/publishedcmdrhtmlfile.html'
    var param2 = dir3 + '/publishedcmdrhtmlfile.pdf'
    var param3 = 'publishedcmdrhtmlfile.pdf'
    var param4 = 'savepublishedcmdrpdffile'
  } else if (value === 'isodocumentrepository') {
    param1 = dir3 + '/publishedisodrhtmlfile.html'
    param2 = dir3 + '/publishedisodrhtmlfile.pdf'
    param3 = 'publishedisodrhtmlfile.pdf'
    param4 = 'savepublishedisodrpdffile'
  }
  fs.writeFile(param1, req.body.divcontent, function (err) {
    if (err) throw err
    var html = fs.readFileSync(param1, 'utf8')
    var options = { format: 'A3' }
    pdf.create(html, options).toFile(param2, function (err2, res1) {
      if (err2) return console.log(err2)
      res.json([])
      req.body.filename = param3
      console.log('param4', param4)
      savepublishedpdffile(req, res, param4)
    })
  })
}

function savepolicyhtml (req, res, value) {
  var orgId = req.body.org_id
  var dir2 = config.fileuploadpath + value + '/' + orgId
  if (!fs.existsSync(dir2)) {
    fs.mkdirSync(dir2)
  }
  var dir3 = dir2 + '/' + req.body.sectionid + '/savedhtmls'
  if (!fs.existsSync(dir3)) {
    fs.mkdirSync(dir3)
  }
  if (value === 'gdpr_policy') {
    var param1 = 'savedhtmlfile.html'
    var param2 = 'savesavedhtmlfile'
  } else if (value === 'cmdocumentrepository') {
    param1 = 'savedcmdrhtmlfile.html'
    param2 = 'savesavedcmdrhtmlfile'
  } else if (value === 'isodocumentrepository') {
    param1 = 'savedisodrhtmlfile.html'
    param2 = 'savesavedisodrhtmlfile'
  }
  var filehtml = Date.now() + param1
  fs.writeFile(dir3 + '/' + filehtml, req.body.divcontent, function (err) {
    if (err) { throw err }
    res.json([])
    req.body.filename = filehtml
    savepublishedpdffile(req, res, param2)
  })
}

function dashboardbuilder (req, res) {
  var buildertable = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Dashboardbuilder.builderdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function boardreport (req, res, spName, statementName) {
  var report = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(report)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    report.push(new Dashboardbuilder.builderdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function userboardreport (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (error7, rowCount) {
    if (error7) {
      console.log(error7)
      res.status(500).json({ error: error7 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Dashboardbuilder.userboardreport(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.organisation_id)
  request.addParameter('report_no', TYPES.VarChar, req.body.report_no)
  if (req.body.userid) {
    request.addParameter('userid', TYPES.VarChar, req.body.userid)
  }
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}

function submitcomment (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (error4, rowCount) {
    if (error4) {
      console.log(error4)
      res.status(500).json({ error: error4 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('comment', TYPES.VarChar, req.body.comment)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  dbConnector.callProcedure(request)
}
function savereportdetails (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Dashboardbuilder.getid(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.userid)
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('dashboardbuilderid', TYPES.VarChar, req.body.dashboardbuilderid)
  request.addParameter('report_no', TYPES.VarChar, req.body.report_no)
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function removereportdetails (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('dashboardbuilderid', TYPES.VarChar, req.body.dashboardbuilderid)
  request.addParameter('userboardreport_id', TYPES.Int, req.body.userboardreport_id)
  dbConnector.callProcedure(request)
}
function savereportTitle (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (erro8, rowCount) {
    if (erro8) {
      console.log(erro8)
      res.status(500).json({ error: erro8 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('reporttitle', TYPES.VarChar, req.body.reporttitle)

  dbConnector.callProcedure(request)
}
function savecommentHeatmap (req, res, comment, spName, statementName) {
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('userboardreport_id', TYPES.Int, comment.userboardreport_id)
  request.addParameter('comment', TYPES.VarChar, comment.comment)
  dbConnector.callProcedure(request)
}

function endReport (req, res, spName, statementName) {
  var buildertable = []
  var i
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
      for (i in req.body.comment) {
        if (statementName === 'end_report') {
          savecommentHeatmap(req, res, req.body.comment[i], 'dbo.Boardreports', 'savecomment_heatmap')
        } else if (statementName === 'cmend_report') {
          savecommentHeatmap(req, res, req.body.comment[i], 'dbo.CM_Boardreports', 'cmsavecomment_heatmap')
        }
      }
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('reporttitle', TYPES.VarChar, req.body.reporttitle)
  request.addParameter('end_report', TYPES.VarChar, req.body.end_report)
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('users', TYPES.VarChar, req.body.allusers)
  dbConnector.callProcedure(request)
}
function editUsersReport (req, res, spName, statementName) {
  var buildertable = []
  var request = new Request(spName, function (erro6, rowCount) {
    if (erro6) {
      console.log(erro6)
      res.status(500).json({ error: erro6 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('id', TYPES.Int, req.body.boardreport_title_id)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('users', TYPES.VarChar, req.body.allusers)
  dbConnector.callProcedure(request)
}
function getreporttitle (req, res, spName, statementName) {
  var title = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(title)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    title.push(new Dashboardbuilder.reporttitle(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  dbConnector.callProcedure(request)
}
function getrescentreport (req, res, spName, statementName) {
  var title = []
  var request = new Request(spName, function (erro5, rowCount) {
    if (erro5) {
      console.log(erro5)
      res.status(500).json({ error: erro5 })
    } else {
      res.send(title)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    title.push(new Dashboardbuilder.getrescentreportdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('user_id', TYPES.VarChar, req.body.userid)
  if (statementName !== 'cmgetrescentreport') {
    request.addParameter('allusers', TYPES.VarChar, req.body.allusers)
    if (req.body.risk_owner) {
      request.addParameter('risk_owner', TYPES.VarChar, req.body.risk_owner)
    }
  }
  request.addParameter('role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function getreportbyuserid (req, res) {
  var title = []
  var request = new Request('dbo.Boardreports', function (erro4, rowCount) {
    if (erro4) {
      console.log(erro4)
      res.status(500).json({ error: erro4 })
    } else {
      res.send(title)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    title.push(new Dashboardbuilder.getrescentreport(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getreportbyuserid')
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}
function getreportno (req, res, spName, statementName) {
  var title = []
  var request = new Request(spName, function (er4, rowCount) {
    if (er4) {
      console.log(er4)
      res.status(500).json({ error: er4 })
    } else {
      res.send(title)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    title.push(new Dashboardbuilder.getrescentreport(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.organisation_id)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}
function getfilterdetails (req, res, spName, statementName) {
  var title = []
  var request = new Request(spName, function (erro3, rowCount) {
    if (erro3) {
      console.log(erro3)
      res.status(500).json({ error: erro3 })
    } else {
      res.send(title)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    title.push(new Dashboardbuilder.getfilterdetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('organisation_id', TYPES.Int, req.session.user[0].organisation_id)
  request.addParameter('dashboardbuilderid', TYPES.Int, req.body.boardreportid)
  request.addParameter('userboardreport_id', TYPES.Int, req.body.userboardreport_id)

  dbConnector.callProcedure(request)
}
function savebuilderdetails (req, res, statementName) {
  var buildertable = []
  var request = new Request('dbo.Dashboardbuilders', function (erro2, rowCount) {
    if (erro2) {
      console.log(erro2)
      res.status(500).json({ error: erro2 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.userid)
  request.addParameter('dashboardbuilderid', TYPES.VarChar, req.body.dashboardbuilderid)
  dbConnector.callProcedure(request)
}
function userdashboarddetails (req, res) {
  var buildertable = []
  var request = new Request('dbo.Dashboardbuilders', function (erro1, rowCount) {
    if (erro1) {
      console.log(erro1)
      res.status(500).json({ error: erro1 })
    } else {
      res.send(buildertable)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Dashboardbuilder.userdashboarddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectuserdetails')
  request.addParameter('id', TYPES.VarChar, req.body.userid)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function Userriskevaluation (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            res.json(riskdetails)
            dbConnector.closeConnection(request.__connection)
          }
        })
      } else {
        res.json(riskdetails)
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.Userriskevaluation(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
    'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC on' +
    ' ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id' +
    ' LEFT JOIN Controlassessment CAA on CAA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
    'CAC.control_id=ODC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or ' +
    ' CDD.controlowner=' + req.body.userid + ' or ORG.controlowner=' + req.body.userid + ' or ' +
    'CAA.assignedto=' + req.body.userid + ' or CAC.assignedto=' + req.body.userid + ')'
  }
  if (req.session.appetiteby === 'risk_category') {
    query += ' LEFT JOIN Categoryappetite CA on A.category=CA.category_id and  ' +
    '(A.totalresultant>CA.startvalue and  A.totalresultant<=CA.endvalue)'
  } else {
    query += ' LEFT JOIN Objectiveappetite CA on A.boardobjective=CA.objective_id and ' +
    '  (A.totalresultant>CA.startvalue and  A.totalresultant<=CA.endvalue)'
  }
  if (req.body.filter) {
    where += " and (D.riskreferenceno LIKE '%" + req.body.filter + "%' or C.title LIKE '%" + req.body.filter + "%' or " +
    "A.totalinherent LIKE '%" + req.body.filter + "%' or A.totalresidual LIKE '%" + req.body.filter + "%' or " +
    "A.totalresultant LIKE '%" + req.body.filter + "%' or CONCAT(U.firstname,' ', U.lastname)" +
    " LIKE '%" + req.body.filter + "%')"
  }

  if (req.body.popupfilter) {
    if (req.body.popupfilter.totalinherent) {
      where += 'and A.totalinherent IN (' + req.body.popupfilter.totalinherent + ')'
    }
    if (req.body.popupfilter.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter.totalresidual + ')'
    }
    if (req.body.popupfilter.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter.totalresultant + ')'
    }
    if (req.body.popupfilter.riskowner) {
      where += "and A.riskowner = '" + req.body.popupfilter.riskowner + "'"
    }
    if (req.body.popupfilter.riskscorecolor) {
      where += "and CA.colorcode = '" + req.body.popupfilter.riskscorecolor + "'"
    }
  }

  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.totalinherent) {
      where += 'and A.totalinherent IN (' + req.body.popupfilter2.totalinherent + ')'
    }
    if (req.body.popupfilter2.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter2.totalresidual + ')'
    }
    if (req.body.popupfilter2.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter2.totalresultant + ')'
    }
    if (req.body.popupfilter2.riskowner) {
      where += "and A.riskowner = '" + req.body.popupfilter2.riskowner + "'"
    }
    if (req.body.popupfilter2.riskscorecolor) {
      where += "and CA.colorcode = '" + req.body.popupfilter2.riskscorecolor + "'"
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Userriskevaluation')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function top10risks (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count2) {
            callback()
          })
        }, function (error9) {
          if (error9) {
            console.log('A file failed to process')
          } else {
            res.json(riskdetails)
            dbConnector.closeConnection(request.__connection)
          }
        })
      } else {
        res.json(riskdetails)
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.Top10risks(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Controlassessment CAA on CAA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
    'CAC.control_id=ODC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or ' +
    ' CDD.controlowner=' + req.body.userid + ' or ORG.controlowner=' + req.body.userid + ' or ' +
    'CAA.assignedto=' + req.body.userid + ' or CAC.assignedto=' + req.body.userid + ')'
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.totalinherent) {
      where += 'and A.totalinherent IN (' + req.body.popupfilter.totalinherent + ')'
    }
    if (req.body.popupfilter.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter.totalresidual + ')'
    }
    if (req.body.popupfilter.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter.totalresultant + ')'
    }
    if (req.body.popupfilter.riskowner) {
      where += "and A.riskowner = '" + req.body.popupfilter.riskowner + "'"
    }
    if (req.body.popupfilter.categoryname) {
      where += "and A.category = '" + req.body.popupfilter.categoryname + "'"
    }
    if (req.body.popupfilter.boardobjectivename) {
      where += "and A.boardobjective = '" + req.body.popupfilter.boardobjectivename + "'"
    }
  }
  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.totalinherent) {
      where += 'and A.totalinherent IN (' + req.body.popupfilter2.totalinherent + ')'
    }
    if (req.body.popupfilter2.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter2.totalresidual + ')'
    }
    if (req.body.popupfilter2.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter2.totalresultant + ')'
    }
    if (req.body.popupfilter2.riskowner) {
      where += "and A.riskowner = '" + req.body.popupfilter2.riskowner + "'"
    }
    if (req.body.popupfilter2.categoryname) {
      where += "and A.category = '" + req.body.popupfilter2.categoryname + "'"
    }
    if (req.body.popupfilter2.boardobjectivename) {
      where += "and A.boardobjective = '" + req.body.popupfilter2.boardobjectivename + "'"
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Top10risks')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function buildercolorcodekey (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(riskdetails)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.Buildercolorcodekey(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Buildercolorcodekey')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function controlpiechart (req, res) {
  var controls = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlpiechartdetailsdashboard(req, res, controls, 'dbo.Dashboardbuilders', 'controlpiechartdetailsdashboard')
    }
  })
  request.on('row', function (columns) {
    controls.push(new Dashboardbuilder.Controlpiechart(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or ' +
    ' CD.controlowner=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Controlpiechart')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}

function controlpiechartdetailsdashboard (req, res, control, spName, statementName) {
  var getanswersstatus = []
  var j
  var i
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in getanswersstatus) {
        if (!getanswersstatus[j].identifier && getanswersstatus[j].questioncreateddate) {
          getanswersstatus[j].identifier = 'fail'
        }
      }
      for (i in control) {
        var flag = false
        for (var m in getanswersstatus) {
          if (getanswersstatus[m].control_id === control[i].control_id && getanswersstatus[m].type == control[i].type) {
            if (getanswersstatus[m].identifier === 'minor_fail' || getanswersstatus[m].identifier === 'major_fail' || getanswersstatus[m].identifier === 'fail') {
              control[i].status = 'Failed'
              break
            } else {
              if (statementName === 'controlpiechartdetailsdashboard') {
                if (getanswersstatus[m].identifier === 'pass') {
                  control[i].status = 'Passed'
                } else {
                  flag = true
                }
              } else {
                if (getanswersstatus[m].identifier === 'pass') {
                  if (!control[i].status) {
                    control[i].status = 'Passed'
                    control[i].statustest = 'Passed'
                  }
                } else {
                  flag = true
                }
              }
            }
          }
        }
        if (flag === true && control[i].status !== 'Failed') {
          control[i].status = 'Pending'
        }
      }
      if (statementName === 'controlpiechartdetailsdashboard') {
        controlpiechartdetailsdashboard(req, res, control, 'dbo.Dashboardbuilders', 'testcontrolpiechartdetailsdashboard')
      } else {
        res.json(control)
      }
    }
  })
  request.on('row', function (columns) {
    getanswersstatus.push(new Dashboardbuilder.openforcontrolstatusanswered2(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CD.controlowner=' + req.body.userid + ' or CA.assignedto=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}
function controlAssessmentPiechartStatus (req, res) {
  var getanswersstatus = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(getanswersstatus)
    }
  })
  request.on('row', function (columns) {
    getanswersstatus.push(new Dashboardbuilder.control_assessment_piechart_status(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  CD.controlowner=' +
    req.body.userid + ' or CA.assignedto=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'control_assessment_piechart_status')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}
function failedcontrolassessmentsperdepartment (req, res, statementName) {
  var getanswersstatus = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count3) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            console.log('Success')
          }
        })
      }
      res.json(getanswersstatus)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'failedcontrolassessmentsperdepartment1' || statementName === 'passedcontrolassessmentsperdepartment1') {
      getanswersstatus.push(new Dashboardbuilder.failedcontrolassessmentsperdepartment1(columns))
    } else {
      getanswersstatus.push(new Dashboardbuilder.failedcontrolassessmentsperdepartment(columns))
    }
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  CD.controlowner=' +
    req.body.userid + ' or CD.control_owner_2= ' + req.body.userid + ' or CD.control_owner_3= ' + req.body.userid + ' or CD.control_owner_4= ' + req.body.userid + ' or CD.control_owner_5= ' + req.body.userid + ' or CA.assignedto=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('department', TYPES.VarChar, req.body.department)
  dbConnector.callProcedure(request)
}
function organisationUserStatisticsRiskowners (req, res) {
  var getanswersstatus = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      organisationUserStatisticsControlowners(req, res, where, getanswersstatus)
    }
  })
  request.on('row', function (columns) {
    getanswersstatus.push(new Dashboardbuilder.organisation_user_statistics_riskowners(columns))
  })
  var where = ''
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'organisation_user_statistics_riskowners')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}
function organisationUserStatisticsControlowners (req, res, where, getanswersstatus) {
  var statisticsControlowners = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      organisationUserStatisticsActionowners(req, res, where, getanswersstatus, statisticsControlowners)
    }
  })
  request.on('row', function (columns) {
    statisticsControlowners.push(new Dashboardbuilder.organisation_user_statistics_controlowners(columns))
  })

  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'organisation_user_statistics_controlowners')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)

  dbConnector.callProcedure(request)
}
function organisationUserStatisticsActionowners (req, res, where, getanswersstatus, statisticsControlowners) {
  var getanswersstatusActionowners = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var array = [{ risk_owner: getanswersstatus, control_owner: statisticsControlowners, action_owner: getanswersstatusActionowners }]
      res.json(array)
    }
  })
  request.on('row', function (columns) {
    getanswersstatusActionowners.push(new Dashboardbuilder.organisation_user_statistics_actionowners(columns))
  })
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'organisation_user_statistics_actionowners')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}

function departmentFunctionStatisticsChart (req, res) {
  var getanswersstatus = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count4) {
            callback()
          })
        }, function (err7) {
          if (err7) {
            console.log('A file failed to process')
          } else {
            console.log('Success')
          }
        })
      }
      departmentFunctionStatisticsControlowners(req, res, where, getanswersstatus)
    }
  })
  request.on('row', function (columns) {
    getanswersstatus.push(new Dashboardbuilder.department_function_statistics_chart(columns))
  })
  var where = ''
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'department_function_statistics_chart')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('department', TYPES.VarChar, req.body.department)
  dbConnector.callProcedure(request)
}
function departmentFunctionStatisticsControlowners (req, res, where, getanswersstatus) {
  var statisticsControlowners = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      departmentFunctionStatisticsActionowners(req, res, where, getanswersstatus, statisticsControlowners)
    }
  })
  request.on('row', function (columns) {
    statisticsControlowners.push(new Dashboardbuilder.department_function_statistics_controlowners(columns))
  })
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'department_function_statistics_controlowners')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('department', TYPES.VarChar, req.body.department)
  dbConnector.callProcedure(request)
}
function departmentFunctionStatisticsActionowners (req, res, where, getanswersstatus, statisticsControlowners) {
  var getanswersstatusActionowners = []
  var request = new Request('dbo.Dashboardbuilders', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      dbConnector.closeConnection(request.__connection)
      var array = [{ risk_owner: getanswersstatus, control_owner: statisticsControlowners, action_owner: getanswersstatusActionowners }]
      res.json(array)
    }
  })
  request.on('row', function (columns) {
    getanswersstatusActionowners.push(new Dashboardbuilder.department_function_statistics_actionowners(columns))
  })
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'department_function_statistics_actionowners')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('department', TYPES.VarChar, req.body.department)
  dbConnector.callProcedure(request)
}
function controlassessmentnotissued (req, res) {
  var controldetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      issuedcontrols(req, res, controldetails, function (controlwithstatus) {
        res.json(controlwithstatus)
      })
    }
  })
  request.on('row', function (columns) {
    controldetails.push(new Dashboardbuilder.Controlassessmentnotissued(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role != 'risk_moderator') {
    query += 'LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or ' +
    ' CD.controlowner=' + req.body.userid + ' or CA.assignedto=' + req.body.userid + ')'
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.title) {
      if (where == '') {
        where += ' and '
      } else {
        where += ' or '
      }
      where += " C.title LIKE '%" + req.body.popupfilter.title + "%'"
    }
    if (req.body.popupfilter.referenceno) {
      if (where == '') {
        where += ' and '
      } else {
        where += ' or '
      }
      where += " H.referenceno LIKE '%" + req.body.popupfilter.referenceno + "%'"
    }
    if (req.body.popupfilter.controltitle) {
      if (where == '') {
        where += ' and '
      } else {
        where += ' or '
      }
      where += " CD.title LIKE '%" + req.body.popupfilter.controltitle + "%'"
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Controlassessmentnotissued')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function issuedcontrols (req, res, controldetails, cb) {
  var issued = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var i
      var m
      for (i in controldetails) {
        for (m in issued) {
          if ((controldetails[i].riskreferenceno == issued[m].riskreferenceno) && (controldetails[i].referenceno == issued[m].referenceno)) {
            controldetails[i].issued = true
          }
        }
      }
      return cb(controldetails)
    }
  })
  request.on('row', function (columns) {
    issued.push(new Dashboardbuilder.Getissuedcontrols(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CD.controlowner=' + req.body.userid + ' or CA.assignedto=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Getissuedcontrols')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}

function riskreviewstatus (req, res, statementName) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var result = [{ name: 'Completed', count: 0, details: [] },
        { name: "Pending Risk Owner's Review", count: 0, details: [] },
        { name: "Pending Risk moderator's Review", count: 0, details: [] }]
      var i
      for (i in riskdetails) {
        if (riskdetails[i].reviewstatus === 'accept' || riskdetails[i].reviewstatus === 'reject') {
          result[0].count = result[0].count + 1
          result[0].details.push(riskdetails[i])
        } else if (riskdetails[i].reviewer == null) {
          result[1].count = result[1].count + 1
          result[1].details.push(riskdetails[i])
        } else if (riskdetails[i].reviewstatus == null) {
          result[2].count = result[2].count + 1
          result[2].details.push(riskdetails[i])
        }
      }
      res.json(result)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'Riskreviewstatus2') {
      riskdetails.push(new Dashboardbuilder.Riskreviewstatus2(columns))
    } else {
      riskdetails.push(new Dashboardbuilder.Riskreviewstatus(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (statementName === 'Riskreviewstatus2') {
    request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  } else {
    request.addParameter('orgid', TYPES.VarChar, req.body.organisation_id)
  }

  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function risktreatmentplanstatus (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var i
      var reviewstatus = []
      for (i in riskdetails) {
        if (req.session.appetiteby === 'risk_category') {
          riskdetails[i].riskscorecolor = riskdetails[i].categorycolorcode
        }
        if (req.session.appetiteby === 'board_objective') {
          riskdetails[i].riskscorecolor = riskdetails[i].objectivecolorcode
        }
      }
      if (req.body.popupfilter2) {
        if (req.body.popupfilter2.reviewstatus) {
          for (i in riskdetails) {
            if (req.body.popupfilter2.reviewstatus === 'Ongoing' && riskdetails[i].reviewstatus === 'Ongoing') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter2.reviewstatus === 'Completed' && riskdetails[i].reviewstatus === 'Completed') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter2.reviewstatus === 'Not Validated' && riskdetails[i].reviewstatus === 'Not Validated') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter2.reviewstatus === 'Not Applicable' && riskdetails[i].reviewstatus === 'Not Applicable') {
              reviewstatus.push(riskdetails[i])
            }
          }
          riskdetails = reviewstatus
        }
      }
      if (req.body.popupfilter) {
        if (req.body.popupfilter.reviewstatus) {
          for (i in riskdetails) {
            if (req.body.popupfilter.reviewstatus === 'Ongoing' && riskdetails[i].reviewstatus === 'Ongoing') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter.reviewstatus === 'Completed' && riskdetails[i].reviewstatus === 'Completed') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter.reviewstatus === 'Not Validated' && riskdetails[i].reviewstatus === 'Not Validated') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter.reviewstatus === 'Not Applicable' && riskdetails[i].reviewstatus === 'Not Applicable') {
              reviewstatus.push(riskdetails[i])
            }
          }
          riskdetails = reviewstatus
        }
      }
      var riskplan = []
      if (req.body.popupfilter2) {
        if (req.body.popupfilter2.risktreatmenplan) {
          for (i in riskdetails) {
            if (req.body.popupfilter2.risktreatmenplan === 'Y' && riskdetails[i].validate === 'Y') {
              reviewstatus.push(riskdetails[i])
            }
            if (req.body.popupfilter2.risktreatmenplan === 'N' && riskdetails[i].validate === 'N') {
              reviewstatus.push(riskdetails[i])
            }
          }
          riskdetails = riskplan
        }
      }
      if (req.body.popupfilter) {
        if (req.body.popupfilter.risktreatmenplan) {
          for (i in riskdetails) {
            if (req.body.popupfilter.risktreatmenplan === 'Y' && riskdetails[i].validate === 'Y') {
              riskplan.push(riskdetails[i])
            }
            if (req.body.popupfilter.risktreatmenplan === 'N' && riskdetails[i].validate === 'N') {
              riskplan.push(riskdetails[i])
            }
          }
          riskdetails = riskplan
        }
      }
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count5) {
            callback()
          })
        }, function (err5) {
          if (err5) {
            console.log('A file failed to process')
          } else {
            res.json(riskdetails)
            dbConnector.closeConnection(request.__connection)
          }
        })
      } else {
        res.json(riskdetails)
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.Risktreatmentplanstatus(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Controlassessment CAA on CAA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
    'CAC.control_id=ODC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CDD.controlowner=' + req.body.userid + ' or ORG.controlowner=' + req.body.userid + ' or ' +
    'CAA.assignedto=' + req.body.userid + ' or CAC.assignedto=' + req.body.userid + ')'
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.risktreatmentowner) {
      where += "and E.assignedto = '" + req.body.popupfilter.risktreatmentowner + "'"
    }
    if (req.body.popupfilter.riskscorecolor) {
      where += "and ( OA.colorcode LIKE '%" + req.body.popupfilter.riskscorecolor + "%' or CA.colorcode LIKE '%" + req.body.popupfilter.riskscorecolor + "%' )"
    }
  }
  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.risktreatmentowner) {
      where += "and E.assignedto = '" + req.body.popupfilter2.risktreatmentowner + "'"
    }
    if (req.body.popupfilter2.riskscorecolor) {
      where += "and ( OA.colorcode LIKE '%" + req.body.popupfilter2.riskscorecolor + "%' or CA.colorcode LIKE '%" + req.body.popupfilter2.riskscorecolor + "%' )"
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Risktreatmentplanstatus')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}

function riskflippedbacktoinherent (req, res) {
  var j
  var i
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      req.body.array_oforg_risk_id = []
      req.body.risk = []

      for (i in riskdetails) {
        req.body.array_oforg_risk_id.push(riskdetails[i].org_risk_id)
      }
      req.body.risk = riskdetails
      var riskdetailsFliped = []
      Commonfile.flipback(req, res, function (result) {
        for (i in result) {
          result[i].controldetails = []
          for (j in result[i].controls) {
            if (result[i].controls[j].fail === 'Failed') {
              result[i].controldetails.push(result[i].controls[j])
            }
          }
          if (result[i].status === 'Failed') {
            riskdetailsFliped.push(result[i])
          }
        }
        res.json(riskdetailsFliped)
      })

      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count6) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            console.log('success')
          }
        })
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.Riskflippedbacktoinherent(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
    'CAC.control_id=ODC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CDD.controlowner=' + req.body.userid + ' or ORG.controlowner=' + req.body.userid + ' or ' +
    'CA.assignedto=' + req.body.userid + ' or CAC.assignedto=' + req.body.userid + ')'
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.totalinherent) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter.totalinherent + ')'
    }
    if (req.body.popupfilter.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter.totalresidual + ')'
    }
    if (req.body.popupfilter.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter.totalresultant + ')'
    }
  }
  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.totalinherent) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter2.totalinherent + ')'
    }
    if (req.body.popupfilter2.totalresidual) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter2.totalresidual + ')'
    }
    if (req.body.popupfilter2.totalresultant) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter2.totalresultant + ')'
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Riskflippedbacktoinherent')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}

function usercontrolslisting (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count7) {
            callback()
          })
        }, function (er1) {
          if (er1) {
            console.log('A file failed to process')
          } else {
            res.json(riskdetails)
            dbConnector.closeConnection(request.__connection)
          }
        })
      } else {
        res.json(riskdetails)
      }
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.usercontrolslisting(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CD.controlowner=' + req.body.userid + ')'
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.controlowner) {
      where += "and CD.controlowner='" + req.body.popupfilter.controlowner + "'"
    }
  }

  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.controlowner) {
      where += "and CD.controlowner='" + req.body.popupfilter2.controlowner + "'"
    }
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'Usercontrolslisting')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function controlAssessmentBreakdownPerDepartment (req, res) {
  var controlAssessments = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(controlAssessments)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    controlAssessments.push(new Dashboardbuilder.control_assessment_breakdown_per_department(columns))
  })
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CD.controlowner=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'control_assessment_breakdown_per_department')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function boardRisk (req, res) {
  var buildertable = []
  var where = ''
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      getboardtrend(req, res, function (trendscore) {
        if (req.body.filtereddata) {
          async.each(req.body.filtereddata, function (product, callback) {
            Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count8) {
              callback()
            })
          }, function (err4) {
            if (err4) {
              console.log('A file failed to process')
            } else {
              console.log('Success')
            }
          })
        }
        res.json([{ boardrisk: buildertable, trendscore: trendscore }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    buildertable.push(new Dashboardbuilder.board_risk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'board_risk')
  request.addParameter('id', TYPES.VarChar, req.body.userid)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  if (req.body.filter) {
    where += " and C.name LIKE '%" + req.body.filter + "%'"
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.boardrisk) {
      where += "and C.name LIKE '%" + req.body.popupfilter.boardrisk + "%'"
    }
    if (req.body.popupfilter.boardriskevaluation) {
      where += "and F.colorcode LIKE '%" + req.body.popupfilter.boardriskevaluation + "%'"
    }
  }
  if (req.body.popupfilter2) {
    if (req.body.popupfilter2.boardrisk) {
      where += "and C.name LIKE '%" + req.body.popupfilter2.boardrisk + "%'"
    }
    if (req.body.popupfilter2.boardriskevaluation) {
      where += "and F.colorcode LIKE '%" + req.body.popupfilter2.boardriskevaluation + "%'"
    }
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}

function getboardtrend (req, res, cb) {
  var record = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboardbuilder.getboardtrend(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getboardtrend')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function savepdf (req, res) {
  var request = new Request('dbo.Boardreports', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savepdf')
  request.addParameter('filename', TYPES.VarChar, req.body.filename)
  request.addParameter('File', TYPES.VarChar, req.body.file)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  dbConnector.callProcedure(request)
}

function boardhistory (req, res, spName, statementName) {
  var record = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboardbuilder.boardhistory(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.org_id)
  request.addParameter('user_id', TYPES.VarChar, req.body.userid)
  if (statementName !== 'cmboardhistory') {
    request.addParameter('allusers', TYPES.VarChar, req.body.allusers)
    if (req.body.risk_owner) {
      request.addParameter('risk_owner', TYPES.VarChar, req.body.risk_owner)
    }
  }
  dbConnector.callProcedure(request)
}

function deletereport (req, res, spName, statementName) {
  var record = []
  var request = new Request(spName, function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboardbuilder.deletereport(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function getreportstatus (req, res, spName, statementName) {
  var record = []
  var request = new Request(spName, function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboardbuilder.getreportstatus(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}

function selectdefaultreport (req, res, spName, statementName) {
  var record = []
  var request = new Request(spName, function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboardbuilder.boardhistory(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.report_id)
  dbConnector.callProcedure(request)
}

function controlfailuredetails (req, res) {
  var controls = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(controls)
    }
  })
  request.on('row', function (columns) {
    controls.push(new Dashboardbuilder.controlfailuredetails(columns))
  })
  var where = ''

  if (req.body.role !== 'risk_moderator') {
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or ' +
    ' CD.controlowner=' + req.body.userid + ')'
  }
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'controlfailuredetails')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.controlownerid)
  dbConnector.callProcedure(request)
}

function controlIdArray (req, res, manageriskId, details) {
  var answerdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Dashboardbuilder.control_id_array(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_id_array')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('control_id_array', TYPES.VarChar, (req.body.control_id_array).toString())
  dbConnector.callProcedure(request)
}
function risktrend (req, res, manageriskId, details) {
  var risktrend2 = []
  var i
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count9) {
            callback()
          })
        }, function (err3) {
          if (err3) {
            console.log('A file failed to process')
          } else {
            console.log('Success')
          }
        })
      }
      var arraytrend = []
      for (i in risktrend2) {
        arraytrend.push(risktrend2[i].org_risk_id)
      }
      risktrends(req, res, arraytrend, function (risktrenditems) {
        res.json([{ risktrends: risktrenditems, org_risk_id: risktrend2 }])
      })
    }
  })
  request.on('row', function (columns) {
    risktrend2.push(new Dashboardbuilder.risktrend(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktrend')
  request.addParameter('limit', TYPES.Int, req.body.trendoptionsvalue)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function risktrends (req, res, risktrend2, cb) {
  var orgRiskId = risktrend2.toString()
  var risktrenddetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(risktrenddetails)
    }
  })
  request.on('row', function (columns) {
    risktrenddetails.push(new Dashboardbuilder.risktrends(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktrends')
  request.addParameter('org_risk_id', TYPES.VarChar, orgRiskId)
  dbConnector.callProcedure(request)
}

function riskdetailsbytrend (req, res) {
  var risktrenddetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(risktrenddetails)
    }
  })
  request.on('row', function (columns) {
    risktrenddetails.push(new Dashboardbuilder.riskdetailsbytrend(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskdetailsbytrend')
  request.addParameter('org_risk_id', TYPES.Int, req.body.org_risk_id)
  dbConnector.callProcedure(request)
}
function rtpStatusPiechart (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(riskdetails)
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.rtp_status_piechart_array(columns, 'rtp'))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Controlassessment CAA on CAA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
    'CAC.control_id=ODC.control_id'
    where += 'and (A.riskowner=' + req.body.userid + ' or A.riskmoderator= ' + req.body.userid + ' or  ' +
    'CDD.controlowner=' + req.body.userid + ' or ORG.controlowner=' + req.body.userid + ' or ' +
    'CAA.assignedto=' + req.body.userid + ' or CAC.assignedto=' + req.body.userid + ')'
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'rtp_status_piechart')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function rtpStatusPiechartArray (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Dashboardbuilders', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(riskdetails)
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Dashboardbuilder.rtp_status_piechart_array(columns, 'array'))
  })
  var query = ''
  var where = ''
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('StatementType', TYPES.VarChar, 'rtp_status_piechart_array')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Role', TYPES.VarChar, req.body.role)
  request.addParameter('action_id_array', TYPES.VarChar, (req.body.action_id_array).toString())

  dbConnector.callProcedure(request)
}
var controller = {
  dashboardbuilder: function (req, res) {
    dashboardbuilder(req, res)
  },
  savebuilderdetails: function (req, res) {
    savebuilderdetails(req, res, 'Savebuilderdetails')
  },
  userdashboarddetails: function (req, res) {
    userdashboarddetails(req, res)
  },
  Userriskevaluation: function (req, res) {
    Userriskevaluation(req, res)
  },
  buildercolorcodekey: function (req, res) {
    buildercolorcodekey(req, res)
  },
  controlpiechart: function (req, res) {
    controlpiechart(req, res)
  },
  top10risks: function (req, res) {
    top10risks(req, res)
  },

  removebuilderdetails: function (req, res) {
    savebuilderdetails(req, res, 'Removebuilderdetails')
  },
  controlassessmentnotissued: function (req, res) {
    controlassessmentnotissued(req, res)
  },
  riskreviewstatus: function (req, res) {
    riskreviewstatus(req, res, 'Riskreviewstatus2')
  },
  risktreatmentplanstatus: function (req, res) {
    risktreatmentplanstatus(req, res)
  },
  riskflippedbacktoinherent: function (req, res) {
    riskflippedbacktoinherent(req, res)
  },
  usercontrolslisting: function (req, res) {
    usercontrolslisting(req, res)
  },
  control_assessment_breakdown_per_department: function (req, res) {
    controlAssessmentBreakdownPerDepartment(req, res)
  },
  board_risk: function (req, res) {
    boardRisk(req, res)
  },
  boardreport: function (req, res) {
    boardreport(req, res, 'dbo.Boardreports', 'boardreport')
  },
  boardreport_rt: function (req, res) {
    boardreport(req, res, 'dbo.BoardreportRt', 'boardreport_rt')
  },
  cmboardreport: function (req, res) {
    boardreport(req, res, 'dbo.CM_Boardreports', 'cmboardreport')
  },
  userboardreport: function (req, res) {
    userboardreport(req, res, 'dbo.Boardreports', 'userboardreport')
  },
  userboardreport_rt: function (req, res) {
    userboardreport(req, res, 'dbo.BoardreportRt', 'userboardreport_rt')
  },
  cmuserboardreport: function (req, res) {
    userboardreport(req, res, 'dbo.CM_Boardreports', 'cmuserboardreport')
  },
  savereportdetails: function (req, res) {
    savereportdetails(req, res, 'dbo.Boardreports', 'savereportdetails')
  },
  savereportdetails_rt: function (req, res) {
    savereportdetails(req, res, 'dbo.BoardreportRt', 'savereportdetails_rt')
  },
  cmsavereportdetails: function (req, res) {
    savereportdetails(req, res, 'dbo.CM_Boardreports', 'cmsavereportdetails')
  },
  submitcomment: function (req, res) {
    submitcomment(req, res, 'dbo.Boardreports', 'submitcomment')
  },
  submitcomment_rt: function (req, res) {
    submitcomment(req, res, 'dbo.BoardreportRt', 'submitcomment_rt')
  },
  cmsubmitcomment: function (req, res) {
    submitcomment(req, res, 'dbo.CM_Boardreports', 'cmsubmitcomment')
  },
  removereportdetails: function (req, res) {
    removereportdetails(req, res, 'dbo.Boardreports', 'removereportdetails')
  },
  removereportdetails_rt: function (req, res) {
    removereportdetails(req, res, 'dbo.BoardreportRt', 'removereportdetails_rt')
  },
  cmremovereportdetails: function (req, res) {
    removereportdetails(req, res, 'dbo.CM_Boardreports', 'cmremovereportdetails')
  },
  savereport_title: function (req, res) {
    savereportTitle(req, res, 'dbo.Boardreports', 'savereport_title')
  },
  savereport_title_rt: function (req, res) {
    savereportTitle(req, res, 'dbo.BoardreportRt', 'savereport_title_rt')
  },
  cmsavereport_title: function (req, res) {
    savereportTitle(req, res, 'dbo.CM_Boardreports', 'cmsavereport_title')
  },
  end_report: function (req, res) {
    endReport(req, res, 'dbo.Boardreports', 'end_report')
  },
  end_report_rt: function (req, res) {
    endReport(req, res, 'dbo.BoardreportRt', 'end_report_rt')
  },
  cmend_report: function (req, res) {
    endReport(req, res, 'dbo.CM_Boardreports', 'cmend_report')
  },
  getreporttitle: function (req, res) {
    getreporttitle(req, res, 'dbo.Boardreports', 'getreporttitle')
  },
  getreporttitle_rt: function (req, res) {
    getreporttitle(req, res, 'dbo.BoardreportRt', 'getreporttitle_rt')
  },
  cmgetreporttitle: function (req, res) {
    getreporttitle(req, res, 'dbo.CM_Boardreports', 'cmgetreporttitle')
  },
  getrescentreport: function (req, res) {
    getrescentreport(req, res, 'dbo.Boardreports', 'getrescentreport')
  },
  getrescentreportrt: function (req, res) {
    getrescentreport(req, res, 'dbo.BoardreportRt', 'getrescentreportrt')
  },
  cmgetrescentreport: function (req, res) {
    getrescentreport(req, res, 'dbo.CM_Boardreports', 'cmgetrescentreport')
  },
  getreportbyuserid: function (req, res) {
    getreportbyuserid(req, res)
  },
  getreportno: function (req, res) {
    getreportno(req, res, 'dbo.Boardreports', 'getreportno')
  },
  getreportno_rt: function (req, res) {
    getreportno(req, res, 'dbo.BoardreportRt', 'getreportno_rt')
  },
  cmgetreportno: function (req, res) {
    getreportno(req, res, 'dbo.CM_Boardreports', 'cmgetreportno')
  },
  getfilterdetails: function (req, res) {
    getfilterdetails(req, res, 'dbo.Boardreports', 'getfilterdetails')
  },
  getfilterdetails_rt: function (req, res) {
    getfilterdetails(req, res, 'dbo.BoardreportRt', 'getfilterdetails_rt')
  },
  savepdf: function (req, res) {
    savepdf(req, res)
  },
  boardhistory: function (req, res) {
    boardhistory(req, res, 'dbo.Boardreports', 'boardhistory')
  },
  boardhistory_rt: function (req, res) {
    boardhistory(req, res, 'dbo.BoardreportRt', 'boardhistory_rt')
  },
  cmboardhistory: function (req, res) {
    boardhistory(req, res, 'dbo.CM_Boardreports', 'cmboardhistory')
  },
  getreportstatus: function (req, res) {
    getreportstatus(req, res, 'dbo.Boardreports', 'getreportstatus')
  },
  getreportstatus_rt: function (req, res) {
    getreportstatus(req, res, 'dbo.BoardreportRt', 'getreportstatus_rt')
  },
  cmgetreportstatus: function (req, res) {
    getreportstatus(req, res, 'dbo.CM_Boardreports', 'cmgetreportstatus')
  },
  control_assessment_piechart_status: function (req, res) {
    controlAssessmentPiechartStatus(req, res)
  },
  failedcontrolassessmentsperdepartment: function (req, res) {
    failedcontrolassessmentsperdepartment(req, res, 'failedcontrolassessmentsperdepartment1')
  },
  failedcontrolassessmentsperdepartment2: function (req, res) {
    failedcontrolassessmentsperdepartment(req, res, 'failedcontrolassessmentsperdepartment')
  },
  passedcontrolassessmentsperdepartment: function (req, res) {
    failedcontrolassessmentsperdepartment(req, res, 'passedcontrolassessmentsperdepartment1')
  },
  passedcontrolassessmentsperdepartment2: function (req, res) {
    failedcontrolassessmentsperdepartment(req, res, 'passedcontrolassessmentsperdepartment')
  },
  organisation_user_statistics_riskowners: function (req, res) {
    organisationUserStatisticsRiskowners(req, res)
  },
  testing: function (req, res) {
    testing(req, res)
  },
  converthtmltopdf: function (req, res) {
    converthtmltopdf(req, res)
  },
  convertcmdrhtmltopdf: function (req, res) {
    convertcmdrhtmltopdf(req, res, 'cmdocumentrepository')
  },
  convertisodrhtmltopdf: function (req, res) {
    convertcmdrhtmltopdf(req, res, 'isodocumentrepository')
  },
  savepolicyhtml: function (req, res) {
    savepolicyhtml(req, res, 'gdpr_policy')
  },
  savecmdrpolicyhtml: function (req, res) {
    savepolicyhtml(req, res, 'cmdocumentrepository')
  },
  saveisodrpolicyhtml: function (req, res) {
    savepolicyhtml(req, res, 'isodocumentrepository')
  },
  deletereport: function (req, res) {
    deletereport(req, res, 'dbo.Boardreports', 'deletereport')
  },
  deletereport_rt: function (req, res) {
    deletereport(req, res, 'dbo.BoardreportRt', 'deletereport_rt')
  },
  cmdeletereport: function (req, res) {
    deletereport(req, res, 'dbo.CM_Boardreports', 'cmdeletereport')
  },
  selectdefaultreport: function (req, res) {
    selectdefaultreport(req, res, 'dbo.Boardreports', 'selectdefaultreport')
  },
  selectdefaultreport_rt: function (req, res) {
    selectdefaultreport(req, res, 'dbo.BoardreportRt', 'selectdefaultreport_rt')
  },
  cmselectdefaultreport: function (req, res) {
    selectdefaultreport(req, res, 'dbo.CM_Boardreports', 'cmselectdefaultreport')
  },
  edit_users_report: function (req, res) {
    editUsersReport(req, res, 'dbo.Boardreports', 'edit_users_report')
  },
  edit_users_report_rt: function (req, res) {
    editUsersReport(req, res, 'dbo.BoardreportRt', 'edit_users_report_rt')
  },
  cmedit_users_report: function (req, res) {
    editUsersReport(req, res, 'dbo.CM_Boardreports', 'cmedit_users_report')
  },
  controlfailuredetails: function (req, res) {
    controlfailuredetails(req, res)
  },
  control_id_array: function (req, res) {
    controlIdArray(req, res)
  },
  risktrend: function (req, res) {
    risktrend(req, res)
  },
  riskdetailsbytrend: function (req, res) {
    riskdetailsbytrend(req, res)
  },
  department_function_statistics_chart: function (req, res) {
    departmentFunctionStatisticsChart(req, res)
  },
  riskreviewpopupdetails: function (req, res) {
    riskreviewstatus(req, res, 'Riskreviewstatus')
  },
  rtp_status_piechart: function (req, res) {
    rtpStatusPiechart(req, res)
  },
  rtp_status_piechart_array: function (req, res) {
    rtpStatusPiechartArray(req, res)
  }

}
module.exports = controller
