var sql = require('mssql')
var mssql = require('../config/db')()
var database = mssql.configdb
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdoclauses = require('../models/bdoclauses')
var fs = require('fs')
var officegen = require('officegen')
var pdf = require('html-pdf')
var json2xls = require('json2xls')

function cmdownloadurl (req, res) {
  global.reportdetails = null
  global.worddocument = null
  global.pdfdoc = null
  var cmreport = []
  var request = new Request('dbo.Clauses', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      cmdownloadurl2(req, res, cmreport)
    }
  })
  request.on('row', function (columns) {
    cmreport.push(new Bdoclauses.cmreport(columns))
  })
  var query = ''
  var select = ''
  var where = ''
  global.dynamicfilters = []
  where += 'A.org_id=' + req.body.orgid
  for (var p in req.body.selectmappingelems) {
    if (req.body.selectmappingelems[p].tabledetails.type === 'risk') {
      query += 'LEFT join ' + req.body.selectmappingelems[p].tabledetails.tbname + 'description ON C.' +
 req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
 req.body.selectmappingelems[p].tabledetails.tbname + 'description.reference_id '
      select += ',' + req.body.selectmappingelems[p].tabledetails.tbname +
 'description.name as [' + req.body.selectmappingelems[p].tabledetails.mappingelem + ']'
    }
    if (req.body.selectmappingelems[p].selectedfilter != undefined) {
      if (req.body.selectmappingelems[p].tabledetails.type === 'risk') {
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
        where += ' AND C.' + req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
 req.body.selectmappingelems[p].selectedfilter.id
      }
    }
  }
  request.addParameter('StatementType', TYPES.VarChar, 'cmdownloadurl')
  request.addParameter('org_id', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}

function cmdownloadurl2 (req, res, cmreport) {
  var where = ' and OC.organisation_id=' + req.body.orgid
  var select1 = 'SELECT DISTINCT D.clausereferenceno as Clausereferenceno,H.referenceno as ControlReference, ' +
  'I.title as Controltitle,CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as Controlowner, ' +
  'I.description as ControlDescription,J.name as ControlObjectives,K.name Frequency,L.name controltype, ' +
  'M.name as controlassessmentfrequency,' + "'ermcontrol'" + ' as type ' +
  'from Manageclause A INNER JOIN Organisationclause D ON A.org_clause_id=D.id ' +
  'INNER JOIN Org_clause_controls OC on OC.org_clause_id=D.id ' +
  'INNER JOIN Organisationcontrols H ON OC.control_id = H.id ' +
  'INNER JOIN Organisationcontrolsdescription I ON H.id=I.control_id ' +
  'LEFT JOIN Users E ON I.controlowner=E.id ' +
  'LEFT JOIN Controlobjectivesdescription J ON J.reference_id=I.objective_id ' +
  'LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency ' +
  'LEFT JOIN Controltypedescription L on L.reference_id=I.controltype ' +
  'LEFT JOIN Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
  'where OC.type=' + "'ermcontrol'" + '' + where +
  ' Union ' +
  'SELECT DISTINCT D.clausereferenceno Clausereferenceno,H.referenceno ControlReference,I.title Controltitle, ' +
  'CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as Controlowner,I.description ControlDescription,J.name ControlObjectives, ' +
  'K.name Frequency,L.name controltype,M.name as controlassessmentfrequency,' + "'cccontrol'" + ' as type ' +
  'from Manageclause A ' +
  'INNER JOIN Organisationclause D ON A.org_clause_id=D.id ' +
  'inner join Org_clause_controls OC on OC.org_clause_id=D.id ' +
  'INNER JOIN CM_Organisationcontrols H ON OC.control_id = H.id ' +
  'INNER JOIN CM_Organisationcontrolsdescription I ON H.id=I.control_id ' +
  'LEFT JOIN Users E ON I.controlowner=E.id ' +
  'LEFT JOIN Controlobjectivesdescription J ON J.reference_id=I.objective_id ' +
  'LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency ' +
  'LEFT JOIN Controltypedescription L on L.reference_id=I.controltype ' +
  'LEFT JOIN Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
  'where OC.type=' + "'cccontrol'" + '' + where

  var select2 = 'SELECT C.id,B.sectiontitle,A.org_clause_id,D.clausereferenceno ' +
  'from Organisationclause_policies A ' +
  'LEFT JOIN CMRepository_files C on A.repository_files_id=C.id ' +
  'LEFT JOIN CMRepository_filesdescription B on C.id=B.reference_id ' +
  'LEFT JOIN Organisationclause D on D.id=A.org_clause_id ' +
  'where  C.org_id=' + req.body.orgid
  var select3 = 'Select D.clausereferenceno,C.org_clause_id,A.question, ' + "'ermcontrol'" + ' as assessmenttype ' +
  'from Controlassessment A ' +
  'LEFT JOIN Organisationcontrols B on B.id=A.control_id ' +
  'LEFT JOIN Org_clause_controls C on B.id=C.control_id and C.type=' + "'ermcontrol'" + ' ' +
  'LEFT JOIN Organisationclause D on D.id=C.org_clause_id ' +
  'where D.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select D.clausereferenceno,C.org_clause_id,A.question, ' + "'cccontrol'" + ' as assessmenttype ' +
  'from CM_Controlassessment A ' +
  'LEFT JOIN CM_Organisationcontrols B on B.id=A.control_id ' +
  'LEFT JOIN Org_clause_controls C on B.id=C.control_id and C.type=' + "'cccontrol'" + ' ' +
  'LEFT JOIN Organisationclause D on D.id=C.org_clause_id ' +
  'where D.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select D.clausereferenceno,C.org_clause_id,A.question, ' + "'tests'" + ' as assessmenttype ' +
  'from TestsControlassessment A ' +
  'LEFT JOIN Organisationcontrols B on B.id=A.control_id ' +
  'LEFT JOIN Org_clause_controls C on B.id=C.control_id ' +
  'LEFT JOIN Organisationclause D on D.id=C.org_clause_id ' +
  'where D.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select D.clausereferenceno,C.org_clause_id,A.question, ' + "'ppquestion'" + ' as assessmenttype ' +
  'from CM_Policiesassessment A ' +
  'LEFT JOIN Organisationclause_policies C on A.control_id=C.repository_files_id ' +
  'LEFT JOIN Organisationclause D on D.id=C.org_clause_id ' +
  'where D.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select D.clausereferenceno,C.org_clause_id,A.question, ' + "'pptests'" + ' as assessmenttype ' +
  'from CM_TestspoliciesControlassessment A ' +
  'LEFT JOIN Organisationclause_policies C on A.control_id=C.repository_files_id ' +
  'LEFT JOIN Organisationclause D on D.id=C.org_clause_id ' +
  'where D.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select B.clausereferenceno,A.clause_id as org_clause_id,A.question, ' + "'clausequestion'" + ' as assessmenttype ' +
  'from CM_ClauseControlassessment A ' +
  'LEFT JOIN Organisationclause B on B.id=A.clause_id ' +
  'where B.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid +
  ' Union all ' +
  'Select B.clausereferenceno,A.clause_id as org_clause_id,A.question, ' + "'clausetests'" + ' as assessmenttype ' +
  'from CM_ClauseTestControlassessment A ' +
  'LEFT JOIN Organisationclause B on B.id=A.clause_id ' +
  'where B.clausereferenceno IS NOT NULL and A.organisation_id=' + req.body.orgid

  sql.connect(database).then(function () {
    var controls = new sql.Request()
    var policies = new sql.Request()
    var assessments = new sql.Request()
    controls.query(select1).then(function (recordset) {
      policies.query(select2).then(function (recordset2) {
        assessments.query(select3).then(function (recordset3) {
          if (req.body.template.id === 'document' || req.body.template.id === 'pdf') {
            var worddocument = cmreport
            var a
            for (var j in worddocument) {
              for (a in recordset) {
                if (recordset[a].Clausereferenceno == worddocument[j]['Clause Reference no']) {
                  if (recordset[a].Controltitle) {
                    if ((recordset[a].Controltitle)[(recordset[a].Controltitle).length - 1] === '.') {
                      recordset[a].Controltitle = (recordset[a].Controltitle).slice(0, -1)
                    }
                  }
                  if (worddocument[j]['Control Title'] == null) {
                    worddocument[j]['Control Title'] = recordset[a].Controltitle
                  } else {
                    worddocument[j]['Control Title'] = worddocument[j]['Control Title'] + ', ' +
 recordset[a].Controltitle
                  }
                }
              }
              for (a in recordset2) {
                if (recordset2[a].clausereferenceno == worddocument[j]['Clause Reference no']) {
                  if (recordset2[a].sectiontitle) {
                    if ((recordset2[a].sectiontitle)[(recordset2[a].sectiontitle).length - 1] === '.') {
                      recordset2[a].sectiontitle = (recordset2[a].sectiontitle).slice(0, -1)
                    }
                  }
                  if (worddocument[j]['Policies Title'] == null) {
                    worddocument[j]['Policies Title'] = recordset2[a].sectiontitle
                  } else {
                    worddocument[j]['Policies Title'] = worddocument[j]['Policies Title'] + ', ' +
 recordset2[a].sectiontitle
                  }
                }
              }
            }

            if (req.body.template.id === 'document') {
              global.worddocument = worddocument
            }
            if (req.body.template.id === 'pdf') {
              global.pdfdoc = worddocument
            }
            res.send(worddocument)
          } else {
            for (j = 0; j < cmreport.length; j++) {
              var a1 = 0
              for (var k in recordset) {
                if (recordset[k].Clausereferenceno == cmreport[j]['Clause Reference no']) {
                  a1 = a1 + 1
                  cmreport[j]['Control Title ' + (a1)] = recordset[k].Controltitle
                }
              }
              var b1 = 0
              for (var m in recordset2) {
                if (recordset2[m].clausereferenceno == cmreport[j]['Clause Reference no']) {
                  b1 = b1 + 1
                  cmreport[j]['Policies Title ' + (b1)] = recordset2[m].sectiontitle
                }
              }
              for (a in recordset3) {
                if (recordset3[a].clausereferenceno == cmreport[j]['Clause Reference no']) {
                  if (recordset3[a].question && (recordset3[a].assessmenttype === 'ermcontrol' || recordset3[a].assessmenttype === 'cccontrol')) {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Control Questions'] == null) {
                      cmreport[j]['Control Questions'] = recordset3[a].question
                    } else {
                      cmreport[j]['Control Questions'] = cmreport[j]['Control Questions'] + ', ' +
 recordset3[a].question
                    }
                  }
                  if (recordset3[a].question && recordset3[a].assessmenttype === 'tests') {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Control Tests'] == null) {
                      cmreport[j]['Control Tests'] = recordset3[a].question
                    } else {
                      cmreport[j]['Control Tests'] = cmreport[j]['Control Tests'] + ', ' +
 recordset3[a].question
                    }
                  }
                  if (recordset3[a].question && recordset3[a].assessmenttype === 'ppquestion') {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Policies Questions'] == null) {
                      cmreport[j]['Policies Questions'] = recordset3[a].question
                    } else {
                      cmreport[j]['Policies Questions'] = cmreport[j]['Control Questions'] + ', ' +
 recordset3[a].question
                    }
                  }
                  if (recordset3[a].question && recordset3[a].assessmenttype === 'pptests') {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Policies Tests'] == null) {
                      cmreport[j]['Policies Tests'] = recordset3[a].question
                    } else {
                      cmreport[j]['Policies Tests'] = cmreport[j]['Control Tests'] + ', ' +
 recordset3[a].question
                    }
                  }
                  if (recordset3[a].question && recordset3[a].assessmenttype === 'clausequestion') {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Clause Questions'] == null) {
                      cmreport[j]['Clause Questions'] = recordset3[a].question
                    } else {
                      cmreport[j]['Clause Questions'] = cmreport[j]['Clause Questions'] + ', ' +
 recordset3[a].question
                    }
                  }
                  if (recordset3[a].question && recordset3[a].assessmenttype === 'clausetests') {
                    if ((recordset3[a].question)[(recordset3[a].question).length - 1] === '.') {
                      recordset3[a].question = (recordset3[a].question).slice(0, -1)
                    }
                    if (cmreport[j]['Clause Tests'] == null) {
                      cmreport[j]['Clause Tests'] = recordset3[a].question
                    } else {
                      cmreport[j]['Clause Tests'] = cmreport[j]['Clause Tests'] + ', ' +
 recordset3[a].question
                    }
                  }
                }
              }
            }
            var filteritems = cmreport
            var i
            for (i = 0; i < filteritems.length; i++) {
              for (var index in filteritems[i]) {
                if (filteritems[i][index] == null) {
                  filteritems[i][index] = '_'
                }
              }
            }
            global.reportdetails = filteritems
            res.send(filteritems)
          }
        })
      })
    }).catch(function (err) {
      res.json(cmreport)
    })
  }).catch(function (err) {
    console.log(err)
  })
}
function cmdownload (req, res) {
  var i
  if (global.reportdetails) {
    if (global.reportdetails == '') {
      global.reportdetails = [{ 'No items to display': '' }]
    }
    var keys = []
    for (i in global.reportdetails) {
      for (var k in global.reportdetails[i]) {
        if (!keys.includes(k)) {
          keys.push(k)
        }
      }
    }
    var xls = json2xls(global.reportdetails, {
      fields: keys
    })
    var filePath = 'uploads/Compliance_Report.xlsx'
    fs.writeFileSync(filePath, xls, 'binary')
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename=Compliance_Report.xlsx;'
    })
    var readStream = fs.createReadStream(filePath)
    readStream.pipe(res)
    fs.unlink(filePath, function (error) {
      if (error) {
        throw error
      }
      console.log('Deleted Compliance report')
    })
  }
  if (global.worddocument) {
    var reportdetails = global.worddocument
    var docx = officegen('docx')
    docx.setDocSubject('Compliance Report')
    docx.setDocKeywords('keywords')
    docx.setDescription('test description')
    var headings = ['Reference No.', 'Clause Title', 'Clause Description', 'Area of Compliance', 'Compliance Type',
      'Policy Mapping info', 'Risk moderator', 'Controls', 'Policies']
    var table = [[]]
    for (var r in headings) {
      table[0].push({
        val: headings[r],
        opts: {
          b: true,
          sz: '20',
          color: '000000',
          fontFamily: 'Trebuchet MS'
        }
      })
    }
    for (var j in global.dynamicfilters) {
      if (global.dynamicfilters[j].mappingelem) {
        table[0].push({
          val: global.dynamicfilters[j].mappingelem,
          opts: {
            b: true,
            sz: '20',
            color: '000000',
            fontFamily: 'Trebuchet MS'
          }
        })
      }
    }
    var value = 0
    for (i in reportdetails) {
      value = value + 1
      table[value] = []
      table[value].push({ val: reportdetails[i]['Clause Reference no'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Clause Title'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Clause Description'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Compliance Category'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Compliance Type'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Policy Mapping info'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Risk Moderator'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Control Title'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Policies Title'], opts: { color: '000000', sz: 16 } }
      )

      for (j in global.dynamicfilters) {
        if (global.dynamicfilters[j].mappingelem) {
          table[value].push({
            val: reportdetails[i][global.dynamicfilters[j].mappingelem],
            opts: { color: '000000', sz: 16 }
          })
        }
      }
    }

    var tableStyle = {
      tableColWidth: 1270,
      tableSize: 12,
      tableColor: 'ada',
      tableAlign: 'left',
      tableFontFamily: 'Trebuchet MS',
      borders: true
    }
    docx.createTable(table, tableStyle)
    if (reportdetails == '') {
      var pObj = docx.createP()
      pObj.options.align = 'center'
      pObj.addText('No items to display', { font_size: 12, padding: 20, color: 'ff0000' })
    }
    docx.on('finalize', function (written) {
      console.log('Finish to create Word file.\nTotal bytes created: ' + written + '\n')
    })
    docx.on('error', function (err) {
      console.log(err)
    })

    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.documentml.document',
      'Content-disposition': 'attachment; filename=compliancereport.docx'
    })
    docx.generate(res)
  }
  if (global.pdfdoc) {
    var htmlcode = '<!DOCTYPE html><html><body>'
    htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
 '<h4>Compliance Report</h4></span>'
    htmlcode2(req, res, htmlcode)
  }
}

function htmlcode2 (req, res, htmlcode) {
  var k
  var j
  htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
  "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;'>"
  htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
  var headings = ['Reference No.', 'Clause Title', 'Clause Description', 'Area of Compliance', 'Compliance Type',
    'Policy Mapping info', 'Risk moderator', 'Controls', 'Policies']
  var count = 7
  for (j in global.dynamicfilters) {
    count++
  }
  var width = 96 / count
  htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:7%;" +
  "word-break:normal;'>Keys&nbsp;</th>"

  for (k in headings) {
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
 "%;word-break:normal;'>" + headings[k] + '&nbsp;</th>'
  }
  for (j in global.dynamicfilters) {
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
 "%;word-break:break-all;'>" + global.dynamicfilters[j].mappingelem + '&nbsp;</th>'
  }
  htmlcode += '</tr>'
  if (global.pdfdoc == '') {
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
    htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
 "word-break:break-all;color:red'>No items to display</td>"
    htmlcode += '</tr>'
  } else {
    (global.pdfdoc).forEach(function (data, i) {
      if (data['Control Title'] == null) {
        data['Control Title'] = ''
      }
      if (data['Policies Title'] == null) {
        data['Policies Title'] = ''
      }

      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;'>" + (i + 1) + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Clause Reference no'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Clause Title'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Clause Description'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Compliance Category'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Compliance Type'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Policy Mapping info'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Risk Moderator'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Control Title'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
 data['Policies Title'] + '</td>'

      for (j in global.dynamicfilters) {
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;'>" +
 data[global.dynamicfilters[j].mappingelem] + '</td>'
      }
      htmlcode += '</tr>'
    })
  }
  htmlcode += '</table>'
  htmlcode += '</body></html>'
  var options = {
    format: 'Table'
  }
  pdf.create(htmlcode, options).toFile('./uploads/compliancereport.pdf', function (err, pdf2) {
    if (err) {
      throw err
    } else {
      var data = fs.readFileSync('./uploads/compliancereport.pdf')
      res.contentType('application/pdf')
      res.send(data)
      fs.unlink('./uploads/compliancereport.pdf', function (error) {
        if (error) {
          throw error
        }
        console.log('Deleted  compliance report')
      })
    }
  })
}

var controller = {
  cmdownloadurl: function (req, res) {
    cmdownloadurl(req, res)
  },
  cmdownload: function (req, res) {
    cmdownload(req, res)
  }
}
module.exports = controller
