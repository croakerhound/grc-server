
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Governance = require('../models/governance')
var async = require('async')
var Organisation = require('../models/organisation')
var Dashboard = require('../models/dashboard')

var pdf = require('html-pdf')
var fs = require('fs')
var Organisationclause = require('../models/organisationclause')
var Commonfile = require('../controllers/commontbfields')
function tabledetails (req, res) {
  var tabledetail = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(tabledetail)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    tabledetail.push(new Organisation.Updateriskmaptable(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updateriskmaptable')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function getfilterentity (req, res) {
  var entitytabledetails = []
  var request = new Request('dbo.Boardreports', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(entitytabledetails)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    entitytabledetails.push(new Governance.getfilterentity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getfilterentity')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function riskdetails (req, res) {
  var riskdetails2 = []
  var request = new Request('dbo.Dashboard', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.popupfilter) {
        if (req.body.popupfilter.filtereddata_heat) {
          async.each(req.body.popupfilter.filtereddata_heat, function (product, callback) {
            Commonfile.savefilterdetails(req, res, product, 'dbo.Boardreports', 'savefilterdetails', function (count) {
              callback()
            })
          }, function (err2) {
            if (err2) {
              console.log('A file failed to process')
            } else {
              res.json(riskdetails2)
              dbConnector.closeConnection(request.__connection)
            }
          })
        } else {
          res.json(riskdetails2)
        }
      } else {
        res.json(riskdetails2)
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    riskdetails2.push(new Organisationclause.orgrisks1(columns, 'dashboard'))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  var tables = req.body.tables
  var query = ''
  var select = ''
  var i
  for (i in tables) {
    if (tables[i].type == 'risk') {
      query += 'LEFT join ' + tables[i].tbname + 'description ON A.' + tables[i].managerisk_field +
      '=' + tables[i].tbname + 'description.reference_id '
      select += ',' + tables[i].tbname + 'description.name as ' + tables[i].managerisk_field + 'name'
    }
  }
  var where = ''
  var p
  for (p in req.body.details) {
    if (req.body.details[p].selectedfilter != undefined) {
      where += ' AND A.' + req.body.details[p].tabledetails.managerisk_field + '=' + req.body.details[p].selectedfilter.id
    }
  }
  if (req.body.popupfilter) {
    if (req.body.popupfilter.totalinherent_heat) {
      where += 'and A.totalinherent IN (' + req.body.popupfilter.totalinherent_heat + ')'
    }
    if (req.body.popupfilter.totalresidual_heat) {
      where += 'and A.totalresidual IN (' + req.body.popupfilter.totalresidual_heat + ')'
    }
    if (req.body.popupfilter.totalresultant_heat) {
      where += 'and A.totalresultant IN (' + req.body.popupfilter.totalresultant_heat + ')'
    }
    if (req.body.popupfilter.mappingelement && req.body.popupfilter.mappingelementvalue) {
      query += 'LEFT join ' + req.body.popupfilter.mappingelement.tbname + 'description ON A.' +
      req.body.popupfilter.mappingelement.managerisk_field + '=' +
      req.body.popupfilter.mappingelement.tbname + 'description.reference_id '
      where += 'and (A.' + req.body.popupfilter.mappingelement.managerisk_field + '=' +
      req.body.popupfilter.mappingelementvalue.id + ')'
    }
  }

  if ((req.body.filterdetails) && (req.body.filterdetails != '') && (req.body.filterdetails.riskmoderator || req.body.filterdetails.riskowner ||
		req.body.filterdetails.controlowner)) {
    if (req.body.filterdetails && req.body.filterdetails.riskmoderator) {
      console.log("req.body.filterdetails.riskmoderator",req.body.filterdetails.riskmoderator)
      where += 'AND A.riskmoderator=' + req.body.riskownerid
    }
    if (req.body.filterdetails && req.body.filterdetails.riskowner) {
      where += 'AND A.riskowner=' + req.body.riskownerid
    }
    if (req.body.filterdetails && req.body.filterdetails.controlowner) {
      if (req.body.module == 'iso') {
        query += 'LEFT JOIN ISO_Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN' +
        ' ISO_Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id' +
        ' LEFT JOIN ISO_Org_driver_controls ODC' +
        ' on ODC.org_risk_id=D.id LEFT JOIN ISO_Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id' +
        ' LEFT JOIN ISO_Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN ISO_Controlassessment CAC on ' +
        'CAC.control_id=ODC.control_id'
        where += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      } else {
        query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN' +
        ' Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC' +
        ' on ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id' +
        ' LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
        'CAC.control_id=ODC.control_id'
        where += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      }
    }
  } else {
    if (req.body.role != 'risk_moderator') {
      if (req.body.module == 'iso') {
        query += 'LEFT JOIN ISO_Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
        'ISO_Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN ISO_Org_driver_controls' +
        ' ODC on ODC.org_risk_id=D.id LEFT JOIN ISO_Organisationcontrolsdescription ORG on ' +
        'ORG.control_id=ODC.control_id LEFT JOIN ISO_Controlassessment CA on CA.control_id=OC.control_id ' +
        'LEFT JOIN ISO_Controlassessment CAC on CAC.control_id=ODC.control_id'
        where += 'AND (A.riskowner=' + req.body.riskownerid + ' or A.riskmoderator= ' + req.body.riskownerid + ' or ' +
        'CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      } else {
        query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
        'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls' +
        ' ODC on ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ' +
        'ORG.control_id=ODC.control_id LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id ' +
        'LEFT JOIN Controlassessment CAC on CAC.control_id=ODC.control_id'
        where += 'AND (A.riskowner=' + req.body.riskownerid + ' or A.riskmoderator= ' + req.body.riskownerid + ' or ' +
        'CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid +
        ' or ORG.control_owner_2=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_2=' + req.body.riskownerid +
        ' or ORG.control_owner_3=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_3=' + req.body.riskownerid +
        ' or ORG.control_owner_4=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_4=' + req.body.riskownerid +
        ' or ORG.control_owner_5=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_5=' + req.body.riskownerid +
        ' or ' +
        'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
      }
    }
  }
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}
function gettrendscore (req, res, statementName) {
  var record = []
  var request = new Request('dbo.Dashboard', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Dashboard.Gettrendscore(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function updatecolorcodekey (req, res, cb) {
  var colorcodekey = []
  global.colorcodekey = null
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      global.colorcodekey = colorcodekey
      dbConnector.closeConnection(request.__connection)
      res.json(colorcodekey)
    }
  })
  request.on('row', function (columns) {
    colorcodekey.push(new Organisation.Updatecolorcodekey(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatecolorcodekey')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function entityreporting (req, res) {
  var entityriskdetails = []
  var query = ''
  var select = ''
  var where = ''
  var limit = '0'
  var orderby = ''
  global.pdfentity = []
  var request = new Request('dbo.Dashboard', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          saveentitydetails(req, res, product, function (count) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          }
        })
      }
      res.json(entityriskdetails)
      global.pdfentity = entityriskdetails
      global.pdfentitycluster = req.body.cluster
      global.logo = req.body.logo
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    entityriskdetails.push(new Organisationclause.orgrisks1(columns, 'dashboard'))
  })
  if (req.body.cluster) {
    if (req.body.cluster.department) {
      where += ' AND A.department=' + req.body.cluster.department.id
    }
    if (req.body.cluster.reportno) {
      limit = req.body.cluster.reportno.id
    }
    if (req.body.cluster.riscscore) {
      //
      if (req.body.cluster.riscscore.id == 1) {
        if (req.body.cluster.risccolor) {
          if (req.session.appetiteby == 'risk_category') {
            query += ' LEFT JOIN Categoryappetite CAT on A.category=CAT.category_id and  ' +
            '(A.totalresultant>CAT.startvalue and  A.totalresultant<=CAT.endvalue)'
          } else {
            query += ' LEFT JOIN Objectiveappetite CAT on A.boardobjective=CAT.objective_id and ' +
            '  (A.totalresultant>CAT.startvalue and  A.totalresultant<=CAT.endvalue)'
          }
          where += " AND CAT.colorcode='" + req.body.cluster.risccolor.colorcode + "'"
        }
      } else {
        orderby += ' ORDER BY A.totalresultant DESC'
      }
    }
  }
  if (req.body.role != 'risk_moderator') {
    query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
    'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls' +
    ' ODC on ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ' +
    'ORG.control_id=ODC.control_id LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id ' +
    'LEFT JOIN Controlassessment CAC on CAC.control_id=ODC.control_id'
    where += ' AND (A.riskowner=' + req.body.riskownerid + ' or A.riskmoderator= ' + req.body.riskownerid + ' or ' +
    'CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid +
    ' or ORG.control_owner_2=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_2=' + req.body.riskownerid +
    ' or ORG.control_owner_3=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_3=' + req.body.riskownerid +
    ' or ORG.control_owner_4=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_4=' + req.body.riskownerid +
    ' or ORG.control_owner_5=' + req.body.riskownerid + ' ' + ' or CDD.control_owner_5=' + req.body.riskownerid +
    ' or ' +
    'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
  }
  query += ' LEFT join Departmentsdescription ON A.department=Departmentsdescription.reference_id '
  select += ' ,Departmentsdescription.name as departmentname '
  request.addParameter('StatementType', TYPES.VarChar, 'entityreporting')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('select', TYPES.VarChar, select)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('limit', TYPES.VarChar, limit)
  request.addParameter('orderby', TYPES.VarChar, orderby)
  dbConnector.callProcedure(request)
}
function saveentitydetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Dashboard', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savefilterdetails')
  request.addParameter('userid', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('fieldname', TYPES.VarChar, product.fieldname)
  request.addParameter('value', TYPES.VarChar, product.value)
  dbConnector.callProcedure(request)
}
function entitypdfreport (req, res) {
  var bac = 'https://grc-connect.com/assets/layouts/layout2/img/123.PNG'
  var htmlcode = '<!DOCTYPE html><html><body style="background: url(' + bac + ') !important;">'
  var width
  var k
  htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
  '<h4>Entity Report</h4></span>'
  htmlcode += '<div style="width:100%;margin-left:5%;margin-bottom:10px">'
  if (global.pdfentitycluster && global.pdfentitycluster.reportno) {
    htmlcode += '<div style="font-size:10px">No. of risks:' + global.pdfentitycluster.reportno.value + '</div>'
  }
  if (global.pdfentitycluster && global.pdfentitycluster.riscscore) {
    htmlcode += '<div style="font-size:10px">' + global.pdfentitycluster.riscscore.value + '</div>'
  }
  if (global.pdfentitycluster && global.pdfentitycluster.risccolor) {
    htmlcode += '<div style="font-size:10px">' + global.pdfentitycluster.risccolor.key + '</div>'
  }
  if (global.pdfentitycluster && global.pdfentitycluster.department) {
    htmlcode += '<div style="font-size:10px">Department/Cluster:' + global.pdfentitycluster.department.name + '</div>'
  }
  htmlcode += '</div>'
  htmlcode += "<table style='text-align: center;padding:5px;font-size:8px;" +
  "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 25px;border-bottom: 1px solid #ddd;'>"
  htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
  var headings = ['Risk', 'Risk Owner', 'Inherent Score', 'Residual Score',
    'Resultant Residual Score']
  for (k in headings) {
    if (headings[k] == 'Risk') {
      width = 36
      htmlcode += "<th style='text-align:center;width:" + width +
      "%;background: #2daea3;color: #ffffff;border-left-width: 0px !important;border-top: 1px solid #e7ecf1;border-left: 1px solid #ffffff;border-bottom:4px solid #43C2B9;'>" + headings[k] + '&nbsp;</th>'
    } else if (headings[k] == 'Risk Owner') {
      width = 15
      htmlcode += "<th style='text-align:center;width:" + width +
      "%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;'>" + headings[k] + '&nbsp;</th>'
    } else {
      width = 8
      htmlcode += "<th style='text-align:center;width:" + width +
      "%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;'>" + headings[k] + '&nbsp;</th>'
    }
  }
  htmlcode += '</tr>'
  if (global.pdfentity == '') {
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;'>"
    htmlcode += "<td colspan='8' style='text-align:center;padding:2.5px;" +
				"word-break:break-all;color:red'>No items to display</td>"
    htmlcode += '</tr>'
  } else {
    (global.pdfentity).forEach(function (data, i) {
      if (i % 2 == 0) {
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #FFFFFF;'>"
      } else {
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #F2F2F2;'>"
      }
      htmlcode += "<td style='text-align:center;padding:4px;'>" +
      data.title + '</td>'
      htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;'>" +
      data.riskownername + '</td>'
      htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;'>" +
      data.totalinherent + '</td>'
      htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;'>" +
      data.totalresidual + '</td>'
      htmlcode += "<td style='text-align:center;border-left:1px solid #ddd !important;padding:4px;'>" +
      data.totalresultant + '</td>'

      htmlcode += '</tr>'
    })
  }
  htmlcode += '</table>'
  htmlcode += '<div id="pageFooter" style="">'
  htmlcode += '<div style="margin-top:20px">'
  htmlcode += '<div style="float:left;margin: 10px 15px;display: inline-block;font-size:8px;"><img  src="' + global.logo + '" alt="" style="max-height:40px" class="ng-scope"></div>'
  htmlcode += '<div style="float: right;margin: 10px 15px;display: inline-block;font-size:8px;"><img   src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAA7CAYAAAA+XsUpAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyZpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTM4IDc5LjE1OTgyNCwgMjAxNi8wOS8xNC0wMTowOTowMSAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTcgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOkJDM0JEQ0U0RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkJDM0JEQ0U1RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIj4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6QkMzQkRDRTJEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6QkMzQkRDRTNEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7H2aD2AAAjDElEQVR42uxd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" alt="" width="100" class="ng-scope"></div></div>'
  htmlcode += '</div>'
  htmlcode += '</body></html>'
  var options = {
    format: 'Table'

  }
  pdf.create(htmlcode, options).toFile('./uploads/entityreport.pdf', function (err, pdf2) {
    if (err) {
      throw err
    } else {
      var data = fs.readFileSync('./uploads/entityreport.pdf')
      res.contentType('application/pdf')
      res.send(data)
      fs.unlink('./uploads/entityreport.pdf', function (error) {
        if (error) {
          throw error
        }
        console.log('Deleted entityreport')
      })
    }
  })
}
function getrisklibraryfilter (req, res, spName, statementName) {
  var filter = []

  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(filter)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    filter.push(new Dashboard.getrisklibraryfilter(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  if (statementName == 'getrisklibraryfilter') {
    request.addParameter('organizationID', TYPES.VarChar, req.body.orgid)
  }
  request.addParameter('organisation_id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
var controller = {
  tabledetails: function (req, res) {
    tabledetails(req, res)
  },
  riskdetails: function (req, res) {
    riskdetails(req, res)
  },
  entityreporting: function (req, res) {
    entityreporting(req, res)
  },
  colorcodekey: function (req, res) {
    updatecolorcodekey(req, res)
  },
  gettrendscore: function (req, res) {
    gettrendscore(req, res, 'Gettrendscore')
  },
  gettrendscoredashboard: function (req, res) {
    gettrendscore(req, res, 'Gettrendscoredashboard')
  },
  getfilterentity: function (req, res) {
    getfilterentity(req, res)
  },
  entitypdfreport: function (req, res) {
    entitypdfreport(req, res)
  },
  getrisklibraryfilter: function (req, res) {
    getrisklibraryfilter(req, res, 'dbo.Risklibrary', 'getrisklibraryfilter')
  },
  getDashboardFilter: function (req, res) {
    getrisklibraryfilter(req, res, 'dbo.Dashboard', 'getFilterDetails')
  }
}
module.exports = controller
