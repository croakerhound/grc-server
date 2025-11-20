var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Risktracker = require('../models/risktracker')
var async = require('async')
const excel = require('exceljs')
var fs = require('fs')
var Commonfile = require('../controllers/commontbfields')
function risktracker (req, res) {
  var products = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Risktracker.Details(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Risktracker')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function addrisktracker (req, res, details) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Risk_tracker_options', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, details.name)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Languageid', TYPES.Int, details.languageid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  request.addParameter('identifier', TYPES.VarChar, req.body.identifier)
  dbConnector.callProcedure(request)
}
function updaterisktracker (req, res, details) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatetracker')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('name', TYPES.VarChar, details.name)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('status', TYPES.VarChar, req.body.status)
  dbConnector.callProcedure(request)
}
function addtrackerriskrating (req, res, details) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Trackerriskratings', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, details.name)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Languageid', TYPES.Int, details.languageid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Colorcode', TYPES.VarChar, req.body.colorcode)
  dbConnector.callProcedure(request)
}
function updatetrackerriskrating (req, res, details) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Trackerriskratings', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('name', TYPES.VarChar, details.name)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('Colorcode', TYPES.VarChar, req.body.colorcode)
  dbConnector.callProcedure(request)
}
function internalaudit (req, res) {
  var departments = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      listtrackerriskratings(req, res, function (trackerriskratings) {
        res.json([{ departments: departments, trackerriskratings: trackerriskratings }])
      })
    }
  })
  request.on('row', function (columns) {
    departments.push(new Risktracker.internalauditdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'internalauditdetails')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function listtrackerriskratings (req, res, cb) {
  var riskratings = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(riskratings)
    }
  })
  request.on('row', function (columns) {
    riskratings.push(new Risktracker.listtrackerriskratings(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'listtrackerriskratings')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function reportmappingelem (req, res, product) {
  var products = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []
      async.each(products, function (product2, callback) {
        reportalldetails(req, res, product2, function (count) {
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
    products.push(new Risktracker.Reportmappingelem(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Reportmappingelem')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Orgid', TYPES.VarChar, product.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
// selecting mapping elements description
function reportalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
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
    products.push(new Risktracker.Reportalldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Reportalldetails')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('listreport', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}
function internalauditreport (req, res) {
  var internalauditreport2 = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      global.internalauditreport = internalauditreport2
      res.send(internalauditreport2)
    }
  })
  request.on('row', function (columns) {
    internalauditreport2.push(new Risktracker.internalauditreport(columns, 'internal'))
  })
  var query = ''
  var select = ''
  var where = ''
  for (var p in req.body.details) {
    query += 'LEFT join ' + req.body.details[p].tabledetails.tbname + 'description ON A.' +
    req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].tabledetails.tbname +
    'description.reference_id '
    select += ',' + req.body.details[p].tabledetails.tbname + 'description.name as ' +
    req.body.details[p].tabledetails.field_name + 'name'
    if (req.body.details[p].selectedfilter !== undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].selectedfilter.id
    }
  }
  if (req.body.otherelements.status === true) {
    select += ',J.status,J.remarks,J.track'
  }
  if (req.body.otherelements.actionowner) {
    where += ' AND A.action_owner=' + req.body.otherelements.actionowner.id
  }
  if (req.body.otherelements.departmenthead) {
    where += ' AND A.department_head=' + req.body.otherelements.departmenthead.id
  }
  if (req.body.otherelements.validatedby) {
    where += ' AND A.validated_by=' + req.body.otherelements.validatedby.id
  }
  if (req.body.otherelements.reporttitle) {
    where += " AND A.reporttitle='" + req.body.otherelements.reporttitle.reporttitle + "'"
  }
  request.addParameter('StatementType', TYPES.VarChar, 'internalauditreport')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}
function internalauditreportdownload (req, res) {
  if (global.internalauditreport) {
    if (global.internalauditreport.length === 0) {
      global.internalauditreport = [{ Nodata: '' }]
    }
    res.xls('Internal_Audit_Report.xlsx', global.internalauditreport)
  }
}
function customerreportdownload (req, res) {
  if (global.customerreport) {
    if (global.customerreport.length === 0) {
      global.customerreport = [{ Nodata: '' }]
    }
    res.xls('Customer_Complaints_Report.xlsx', global.customerreport)
  }
}
function incidentreportdownload (req, res) {
  if (req.query.type === 'all') {
    var allReports = [global.customerreport, global.incidentreport, global.internalauditreport, global.compliance_report, global.externalauditreport]

    const workbook = new excel.Workbook() // creating workbook
    let worksheet
    var keys
    var cols
    var sheetName
    for (var m = 0; m < allReports.length; m++) {
      if (allReports[m].length > 0) {
        if (m === 0) {
          sheetName = 'Customer Complaints'
        } else if (m === 1) {
          sheetName = 'Incident Management'
        } else if (m === 2) {
          sheetName = 'Internal Audit Observations'
        } else if (m === 3) {
          sheetName = 'Compliance non-conformities'
        } else if (m === 4) {
          sheetName = 'External Audit Observations'
        }
        worksheet = workbook.addWorksheet(sheetName) // creating worksheet

        keys = []
        cols = []
        for (var i in allReports[m]) {
          for (var k in allReports[m][i]) {
            if (cols.includes(k) === false) {
              keys.push({ header: k, key: k })
              cols.push(k)
            }
          }
        }
        worksheet.columns = keys

        worksheet.addRows(JSON.parse(JSON.stringify(allReports[m])))
      }
    }
    var filePath = 'uploads/allRiskTrackerReport.xlsx'
    workbook.xlsx.writeFile(filePath)
      .then(function () {
        console.log('file saved!')
        res.writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'Content-Disposition': 'attachment; filename=All_Reports.xlsx;'
        })
        var readStream = fs.createReadStream(filePath)
        readStream.pipe(res)
        fs.unlink(filePath, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted All_Reports')
        })
      })
  } else if (req.query.type === 'ppt') {
    if (global.incidentreport) {
      if (global.incidentreport.length === 0) {
        global.incidentreport = [{ Nodata: '' }]
      }
      const PptxGenJS = require('pptxgenjs')
      const pptx = new PptxGenJS()
      var slide = pptx.addNewSlide()

      var rows = []
      rows[0] = []
      rows[0].push(

        { text: 'Reference No', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
        { text: 'Incident Title', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } },
        { text: 'Summary', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } },
        { text: 'Consequences/Implications', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } },
        { text: 'Root Causes', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } },

        { text: 'Validated By', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } },
        { text: 'Action Owner', options: { bold: true, color: 'FFFFFF', align: 'center', fill: '#2eafa4', valign: 'middle' } }

      )

      var value = 0
      for (i = 0; i < global.incidentreport.length; i++) {
        value = value + 1
        rows[value] = []
        rows[value].push({ text: global.incidentreport[i]['Reference No'] },
          { text: global.incidentreport[i]['Incident Title'] },
          { text: global.incidentreport[i].Summary },
          { text: global.incidentreport[i]['Consequences/Implications'] },
          { text: global.incidentreport[i]['Root Causes'] },

          { text: global.incidentreport[i]['Validated By'] },
          { text: global.incidentreport[i]['Action Owner'] })
      }
      slide.addTable(rows, { /*  w: 9, rowH: 1, */ border: { pt: 1 }, align: 'left', fontFace: 'Arial', autoPage: true, autoPageRepeatHeader: true })
      filePath = 'uploads/Incident_Management_Report.pptx'
      pptx.writeFile({ fileName: filePath }).then(fileName => {
        res.writeHead(200, {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'Content-Disposition': 'attachment; filename=Incident_Management_Report.pptx;'
        })
        var readStream = fs.createReadStream(filePath)
        readStream.pipe(res)
        fs.unlink(filePath, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted Incident_Management_Report')
        })
      })
      // res.xls('Incident_Management_Report.xlsx', global.incidentreport)
    }
  } else {
    if (global.incidentreport) {
      if (global.incidentreport.length === 0) {
        global.incidentreport = [{ Nodata: '' }]
      }
      res.xls('Incident_Management_Report.xlsx', global.incidentreport)
    }
  }
}

function incidentreport (req, res, statementName) {
  var incidentreport2 = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (statementName === 'customerreport') {
        global.customerreport = incidentreport2
      } else {
        global.incidentreport = incidentreport2
      }

      res.send(incidentreport2)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'customerreport') {
      incidentreport2.push(new Risktracker.customerreport(columns, 'customer'))
    } else {
      incidentreport2.push(new Risktracker.customerreport(columns, 'incident'))
    }
  })
  var query = ''
  var select = ''
  var where = ''
  for (var p in req.body.details) {
    query += 'LEFT join ' + req.body.details[p].tabledetails.tbname + 'description ON A.' +
    req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].tabledetails.tbname +
    'description.reference_id '
    select += ',' + req.body.details[p].tabledetails.tbname + 'description.name as ' +
    req.body.details[p].tabledetails.field_name + 'name'
    if (req.body.details[p].selectedfilter !== undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].selectedfilter.id
    }
  }
  if (req.body.otherelements.status === true) {
    select += ',I.status,I.track,J.remarks'
  }

  if (statementName === 'customerreport') {
    if (req.body.otherelements.recordedby) {
      where += ' AND A.recordedby=' + req.body.otherelements.recordedby.id
    }
    if (req.body.otherelements.assignedto) {
      where += ' AND A.assignedto=' + req.body.otherelements.assignedto.id
    }
  }
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function externalauditreport (req, res) {
  var externalauditreport2 = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      global.externalauditreport = externalauditreport2
      res.send(externalauditreport2)
    }
  })
  request.on('row', function (columns) {
    externalauditreport2.push(new Risktracker.internalauditreport(columns, 'external'))
  })
  var query = ''
  var select = ''
  var where = ''
  for (var p in req.body.details) {
    query += 'LEFT join ' + req.body.details[p].tabledetails.tbname + 'description ON A.' +
    req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].tabledetails.tbname +
    'description.reference_id '
    select += ',' + req.body.details[p].tabledetails.tbname + 'description.name as ' +
    req.body.details[p].tabledetails.field_name + 'name'
    if (req.body.details[p].selectedfilter !== undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].selectedfilter.id
    }
  }
  if (req.body.otherelements.status === true) {
    select += ',J.status,J.remarks,J.track'
  }
  if (req.body.otherelements.actionowner) {
    where += ' AND A.action_owner=' + req.body.otherelements.actionowner.id
  }
  if (req.body.otherelements.departmenthead) {
    where += ' AND A.department_head=' + req.body.otherelements.departmenthead.id
  }
  if (req.body.otherelements.validatedby) {
    where += ' AND A.validated_by=' + req.body.otherelements.validatedby.id
  }
  request.addParameter('StatementType', TYPES.VarChar, 'externalauditreport')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function externalauditreportdownload (req, res) {
  if (global.externalauditreport) {
    if (global.externalauditreport.length === 0) {
      global.externalauditreport = [{ Nodata: '' }]
    }
    res.xls('External_Audit_Report.xlsx', global.externalauditreport)
  }
}

function complianceReportdownload (req, res) {
  if (global.compliance_report) {
    if (global.compliance_report.length === 0) {
      global.compliance_report = [{ Nodata: '' }]
    }
    res.xls('compliance_non_conformities_Report.xlsx', global.compliance_report)
  }
}

function complianceReport (req, res) {
  var complianceReport2 = []
  var request = new Request('dbo.Risk_tracker_options', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      global.compliance_report = complianceReport2
      res.send(complianceReport2)
    }
  })
  request.on('row', function (columns) {
    complianceReport2.push(new Risktracker.internalauditreport(columns, 'compliance_non'))
  })
  var query = ''
  var select = ''
  var where = ''
  for (var p in req.body.details) {
    query += 'LEFT join ' + req.body.details[p].tabledetails.tbname + 'description ON A.' +
    req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].tabledetails.tbname +
    'description.reference_id '
    select += ',' + req.body.details[p].tabledetails.tbname + 'description.name as ' +
    req.body.details[p].tabledetails.field_name + 'name'
    if (req.body.details[p].selectedfilter !== undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.field_name + '=' + req.body.details[p].selectedfilter.id
    }
  }

  if (req.body.otherelements.status === true) {
    select += ',J.status,JK.remarks,J.track'
  }
  if (req.body.otherelements.actionowner) {
    where += ' AND A.action_owner=' + req.body.otherelements.actionowner.id
  }
  if (req.body.otherelements.departmenthead) {
    where += ' AND A.department_head=' + req.body.otherelements.departmenthead.id
  }
  if (req.body.otherelements.validatedby) {
    where += ' AND A.validated_by=' + req.body.otherelements.validatedby.id
  }
  request.addParameter('StatementType', TYPES.VarChar, 'compliance_report')
  request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function updatenowEmail (req, res) {
  var identifier
  if (req.body.identifier === 'internal_audit_observations') {
    identifier = 'UPDATE_ON_INTERNAL'
  } else if (req.body.identifier === 'external_audit') {
    identifier = 'UPDATE_ON_EXTERNAL'
  } else if (req.body.identifier === 'incident') {
    identifier = 'UPDATE_ON_INCIDENT'
  } else {
    identifier = 'UPDATE_ON_COMPLAINTS'
  }
  var products = []
  var request = new Request('dbo.Managerisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(products)
      var content = products[0].description
      content = content.replace('[name]', products[1].firstname)
      Commonfile.nodeMailerFun(products, content)
    }
  })
  request.on('row', function (columns) {
    products.push(new Risktracker.Selectidentifier2(columns))
  })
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
  request.addParameter('StatementType', TYPES.VarChar, 'updatenow_email')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  request.addParameter('id', TYPES.VarChar, req.body.action_owner)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('module_id', TYPES.VarChar, req.body.id)
  request.addParameter('module_identifier', TYPES.VarChar, req.body.identifier)
  request.addParameter('Date', TYPES.VarChar, date)
  dbConnector.callProcedure(request)
}

var controller = {
  risktracker: function (req, res) {
    risktracker(req, res)
  },
  addrisktracker: function (req, res) {
    var details = {
      tablename: req.body.tablename,
      name: req.body.name,
      description: req.body.description,
      languageid: req.body.languageid

    }

    addrisktracker(req, res, details)
  },
  updaterisktracker: function (req, res) {
    var details = {
      id: req.params.id,
      name: req.body.name,
      description: req.body.description
    }
    updaterisktracker(req, res, details)
  },
  internalaudit: function (req, res) {
    internalaudit(req, res)
  },
  addtrackerriskrating: function (req, res) {
    var details = {
      tablename: req.body.tablename,
      name: req.body.name,
      description: req.body.description,
      languageid: req.body.languageid

    }

    addtrackerriskrating(req, res, details)
  },
  updatetrackerriskrating: function (req, res) {
    var details = {
      id: req.params.id,
      name: req.body.name,
      description: req.body.description
    }
    updatetrackerriskrating(req, res, details)
  },
  reportmappingelem: function (req, res) {
    var product = {
      orgid: req.body.orgid
    }
    reportmappingelem(req, res, product)
  },
  internalauditreport: function (req, res) {
    internalauditreport(req, res)
  },
  internalauditreportdownload: function (req, res) {
    internalauditreportdownload(req, res)
  },
  customerreport: function (req, res) {
    incidentreport(req, res, 'customerreport')
  },
  customerreportdownload: function (req, res) {
    customerreportdownload(req, res)
  },
  incidentreport: function (req, res) {
    incidentreport(req, res, 'incidentreport')
  },
  incidentreportdownload: function (req, res) {
    incidentreportdownload(req, res)
  },
  externalauditreport: function (req, res) {
    externalauditreport(req, res)
  },
  externalauditreportdownload: function (req, res) {
    externalauditreportdownload(req, res)
  },
  updatenow_email: function (req, res) {
    updatenowEmail(req, res)
  },
  compliance_report: function (req, res) {
    complianceReport(req, res)
  },
  compliance_reportdownload: function (req, res) {
    complianceReportdownload(req, res)
  }
}
module.exports = controller
