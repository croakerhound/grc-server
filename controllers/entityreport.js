
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var async = require('async')
var fs = require('fs')
var Entity = require('../models/entity')

var pdf = require('html-pdf')
var Organisation = require('../controllers/organisation')

function getriskdrivers (req, res) {
  var products = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Entity.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getriskdrivers')
  request.addParameter('role', TYPES.VarChar, req.body.role)
  request.addParameter('riskownerid', TYPES.VarChar, req.body.riskownerid)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
function getriskcontrols (req, res) {
  var products = []
  var result2 = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (product, callback) {
        checkingmorerisk(req, res, product, function (count) {
          if (count.noofriks === true) {
            result2.push(count)
          }
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(result2)
        }
      })
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Entity.getriskcontrols(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getriskcontrols')
  request.addParameter('role', TYPES.VarChar, req.body.role)
  request.addParameter('riskownerid', TYPES.VarChar, req.body.riskownerid)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
function checkingmorerisk (req, res, result, cb) {
  var controls = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (controls.length > 1) {
        result.noofriks = true
      }
      dbConnector.closeConnection(request.__connection)
      return cb(result)
    }
  })
  request.on('row', function (columns) {
    controls.push(new Entity.checkingmorerisk(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'checkingmorerisk')
  request.addParameter('id', TYPES.VarChar, result.id)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}
function getriskbydriver (req, res) {
  global.riskbydriver = null
  global.riskfilterdriver = null
  var products = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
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
      global.riskbydriver = products
      global.riskfilterdriver = req.body.driver
      global.logo2 = req.body.logo
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Entity.Product2(columns))
  })
  var query = ''
  var where = ''
  if (req.body.role !== 'risk_moderator') {
    query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=B.id LEFT JOIN ' +
    'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls' +
    ' ODC on ODC.org_risk_id=B.id LEFT JOIN Organisationcontrolsdescription ORG on ' +
    'ORG.control_id=ODC.control_id LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id ' +
    'LEFT JOIN Controlassessment CAC on CAC.control_id=ODC.control_id'
    where += ' AND (A.riskowner=' + req.body.id + ' or A.riskmoderator= ' + req.body.id + ' or ' +
    'CDD.controlowner=' + req.body.id + ' or ORG.controlowner=' + req.body.id +
    ' or ORG.control_owner_2=' + req.body.id + ' ' + ' or CDD.control_owner_2=' + req.body.id +
    ' or ORG.control_owner_3=' + req.body.id + ' ' + ' or CDD.control_owner_3=' + req.body.id +
    ' or ORG.control_owner_4=' + req.body.id + ' ' + ' or CDD.control_owner_4=' + req.body.id +
    ' or ORG.control_owner_5=' + req.body.id + ' ' + ' or CDD.control_owner_5=' + req.body.id +
    ' or ' +
    'CA.assignedto=' + req.body.id + ' or CAC.assignedto=' + req.body.id + ')'
  }
  var name = req.body.driver.name.replace(/'/g, "''")
  request.addParameter('StatementType', TYPES.VarChar, 'getriskbydriver')
  request.addParameter('name', TYPES.VarChar, name)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  dbConnector.callProcedure(request)
}
function downloadriskbydriver (req, res) {
  if (global.riskbydriver) {
    tabledetails(req, res, function (response) {
      Organisation.selectupdateorgapifunction(req, res, req.query, function (response2) {
        var bac = 'https://grc-connect.com/assets/layouts/layout2/img/123.PNG'
        var htmlcode = '<!DOCTYPE html><html><body style="background: url(' + bac + ');">'
        htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
        "<h4 style='margin-top:40px'>Common Risk Drivers</h4></span>"
        if (global.riskfilterdriver && global.riskfilterdriver.name) {
          htmlcode += '<div style="font-size:10px;margin-left:9%">Risk Driver: ' + global.riskfilterdriver.name + '</div>'
        }
        htmlcode += "<div style='width:100%'><table style='display:inline-block;width:75%;text-align: center;font-size:8px;" +
        "border-spacing: 0;margin:25px 0px 0px 20px;'>"
        var riskmap = []
        var i
        if (response2[0].likelihoodtable != '') {
          for (i = 0; i < response2[0].likelihoodtable.length; i++) {
            this['optionlist' + (i + 1)] = response2[0].likelihoodtable[i].level
          }
        }
        if (response2[0].impacttable != '') {
          for (i = 0; i < response2[0].impacttable.length; i++) {
            this['impactoptionlist' + (i + 1)] = response2[0].impacttable[i].level
          }
        }
        for (i = 5; i > 0; i--) {
          riskmap.push({
            elements: [
              { color: '#ffffff', axisvalue: this['impactoptionlist' + i] },
              { color: '#ffffff', xaxis: optionlist1, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist2, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist3, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist4, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist5, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] }
            ]
          })
        }
        var k = 5
        if (response[0]) {
          for (i = 1; i <= 5; i++) {
            var row = 'row' + k
            riskmap[i - 1].array2 = response[0][row]
            var row1 = (response[0][row]).split(',')
            var m = 1
            for (var j in row1) {
              riskmap[i - 1].elements[m].color = row1[j]
              m = m + 1
            }
            k = k - 1
          }
        }
        for (m in global.riskbydriver) {
          for (i in riskmap) {
            for (k in riskmap[i].elements) {
              if ((riskmap[i].elements[k].yaxis == global.riskbydriver[m].resultantimpactscore) && (riskmap[i].elements[k].xaxis == global.riskbydriver[m].resultantlikelihoodscore)) {
                if (!riskmap[i].elements[k].axisvalue) {
                  riskmap[i].elements[k].riskresultant.push({
                    icon: 'fa fa-square fa-lg',
                    keyvalue: (global.riskbydriver.indexOf(global.riskbydriver[m]) + 1),
                    title: global.riskbydriver[m].title,
                    riskreferenceno: global.riskbydriver[m].riskreferenceno
                  })
                }
              }
            }
          }
        }
        htmlcode += '<tr class="vertical-text">'
        htmlcode += '<td rowspan="6" style="border:none;width:10px;padding:0px" > ' +
        '<div  style="-webkit-transform: rotate(-90deg);transform: rotate(-90deg);">Impact </div></td>'
        htmlcode += '</tr>'
        riskmap.forEach(function (riskmap2) {
          htmlcode += '<tr>'
          riskmap2.elements.forEach(function (elements2) {
            if (elements2.axisvalue) {
              htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
              elements2.yaxis + '"    style="vertical-align: middle;background-color:#ffffff;' +
              'width:25px;height:50px;background-color:#F2F2F2;border-right:8px solid white">'
            } else {
              htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
              elements2.yaxis + '"    style="vertical-align: middle;background-color:#ffffff;' +
              'padding: 0px;border:2px solid white;height:50px;">'
            }
            if (elements2.axisvalue) {
              htmlcode += '' + elements2.axisvalue + ''
            } else {
              htmlcode += '<div class="tooltip"  style="height: 50px;width:60px;overflow: hidden;' +
              'vertical-align: middle;border: 1px solid !important;" > '
            }
            if (elements2.riskresultant) {
              elements2.riskresultant.forEach(function (riskresultant) {
                htmlcode += '<div  class="" style="border: 1px solid #404040;' +
                'border-radius: 3px;background-color:#' + elements2.color + ';display: inline-block;width:15px">'
                htmlcode += '<i class="fa fa-square fa-lg tdsizeicon" style="width: 12px;' +
                '  position: relative;top: 4px;"  >'
                htmlcode += '<span class="riskid3 rr_1" style="color: #404040;' +
                'display: inline; font-size: 9px;font-weight: bold;' +
                'position: relative;top: -4px;">' + riskresultant.keyvalue + '</span>'
                htmlcode += '</i>'
                htmlcode += '</div>'
              })
            }

            htmlcode += '</div>'

            htmlcode += '</td>'
          })
          htmlcode += '</tr>'
        })

        htmlcode += '<tr>'
        htmlcode += '<td  colspan="2" style=" border: none; height: 9px;padding:0px "></td>'
        htmlcode += '<td  colspan="5" style=" border: none; height: 9px;padding:0px "></td>'
        htmlcode += '</tr>'
        htmlcode += '<tr class="text-center" >'
        htmlcode += '<td  colspan="2" style=" border: none; height: 9px;padding:0px "></td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > ' + optionlist1 + ' </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > ' + optionlist2 + '  </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist3 + ' </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist4 + ' </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist5 + ' </td>'
        htmlcode += '</tr>'
        htmlcode += '<tr>'
        htmlcode += '<td colspan="2" style="border: none;"></td>'
        htmlcode += '<td colspan="5" style="text-align: center;border: none;padding: 0;padding-top:10px;">Likelihood</td>'
        htmlcode += '</tr>'
        htmlcode += '</table>'
        htmlcode += '<div style="float:right;display:inline-block;width:20%;margin-top:20px">'
        if (global.colorcodekey) {
          global.colorcodekey.forEach(function (response3) {
            htmlcode += '<div style="width:100%">'
            htmlcode += '<div style="height:10px;width:10%;background-color:#' + response3.color_code + ';display: inline-block;"></div>'

            htmlcode += '<div style="font-size:8px;display:inline-block;float:right;width:80%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100px;margin-top:6px;">' + response3.key + '</div>'
            htmlcode += '</div>'
          })
        }
        htmlcode += '</div></div>'
        htmlcode += '<br>'
        htmlcode += "<table style='width:100%;text-align: center;padding:5px;font-size:8px;" +
        "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;border-bottom: 1px solid #ddd;'>"
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
        var headings = [{ width: '15', title: 'Risk Ref. No.' }, { width: '35', title: 'Risk Title' }, { width: '20', title: 'Risk Owner' }, { width: '20', title: 'Department' }]
        htmlcode += "<th style='padding:7px;border-left-width: 0px !important;text-align:center;width:7%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;margin:5px'>Keys&nbsp;</th>"
        for (k in headings) {
          htmlcode += "<th style='padding:7px;text-align:center;width:" + headings[k].width +
          "%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;'>" + headings[k].title + '&nbsp;</th>'
        }

        htmlcode += '</tr>'
        if (global.riskbydriver == '') {
          htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;'>"
          htmlcode += "<td colspan='8' style='text-align:center;padding:2.5px;" +
          "word-break:break-all;color:red'>No items to display</td>"
          htmlcode += '</tr>'
        } else {
          (global.riskbydriver).forEach(function (data, i2) {
            if (data.department == null) {
              data.department = ''
            }
            if (data.riskowner == null) {
              data.riskowner = ''
            }
            if (i2 % 2 == 0) {
              htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #FFFFFF;'>"
            } else {
              htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #F2F2F2;'>"
            }
            htmlcode += "<td style='text-align:center;padding:4px;'>" + (i2 + 1) + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd !important;padding:4px;word-break:break-all;'>" +
            data.riskreferenceno + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd !important;padding:4px;word-break:break-all;'>" +
            data.title + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd !important;padding:4px;word-break:break-all;'>" +
            data.riskowner + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd !important;padding:4px;word-break:break-all;'>" +
            data.department + '</td>'
            htmlcode += '</tr>'
          })
        }
        htmlcode += '</table>'
        htmlcode += '<div id="pageFooter" style="width:100%">'
        htmlcode += '<div style="margin-top:20px">'
        htmlcode += '<div style="float:left;margin: 10px 15px;display: inline-block;font-size:8px;"><img  src="' + global.logo2 + '" alt="" style="max-height:40px" class="ng-scope"></div>'
        htmlcode += '<div style="float: right;margin: 10px 15px;display: inline-block;font-size:8px;"><img ng-if="imgBase64"  src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAA7CAYAAAA+XsUpAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyZpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTM4IDc5LjE1OTgyNCwgMjAxNi8wOS8xNC0wMTowOTowMSAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTcgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOkJDM0JEQ0U0RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkJDM0JEQ0U1RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIj4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6QkMzQkRDRTJEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6QkMzQkRDRTNEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7H2aD2AAAjDElEQVR42uxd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" alt="" width="100" class="ng-scope"></div></div>'
        htmlcode += '</div>'
        htmlcode += '</body></html>'
        var options = {
          format: 'Table'
        }
        fs.appendFile('./uploads/gigiouter2.html', htmlcode, function (err) {
          // This is intentional
        })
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
              console.log('Deleted Entity report')
            })
          }
        })
      })
    })
  }
}
function controldownloadpdf (req, res) {
  if (global.riskbycontrol) {
    tabledetails(req, res, function (response) {
      var bac = 'https://grc-connect.com/assets/layouts/layout2/img/123.PNG'
      Organisation.selectupdateorgapifunction(req, res, req.query, function (response2) {
        var htmlcode = '<!DOCTYPE html><html><body style="background: url(' + bac + ');">'
        htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
        "<h4 style='margin-top:40px'>Common Controls</h4></span>"
        if (global.riskfilterbycontrol) {
          htmlcode += '<div style="font-size:10px;margin-left:9%">Control: ' + global.riskfilterbycontrol.title + '</div>'
        }
        htmlcode += "<div style='width:100%'><table style='display:inline-block;width:75%;text-align: center;font-size:8px;" +
        "border-spacing: 0;margin:25px 0px 0px 20px;'>"
        var riskmap = []
        var i
        if (response2[0].likelihoodtable != '') {
          for (i = 0; i < response2[0].likelihoodtable.length; i++) {
            this['optionlist' + (i + 1)] = response2[0].likelihoodtable[i].level
          }
        }
        if (response2[0].impacttable != '') {
          for (i = 0; i < response2[0].impacttable.length; i++) {
            this['impactoptionlist' + (i + 1)] = response2[0].impacttable[i].level
          }
        }
        for (i = 5; i > 0; i--) {
          riskmap.push({
            elements: [
              { color: '#ffffff', axisvalue: this['impactoptionlist' + i] },
              { color: '#ffffff', xaxis: optionlist1, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist2, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist3, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist4, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] },
              { color: '#ffffff', xaxis: optionlist5, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [] }
            ]
          })
        }
        var k = 5
        if (response[0]) {
          for (i = 1; i <= 5; i++) {
            var row = 'row' + k
            riskmap[i - 1].array2 = response[0][row]
            var row1 = (response[0][row]).split(',')
            var m = 1
            for (var j in row1) {
              riskmap[i - 1].elements[m].color = row1[j]
              m = m + 1
            }
            k = k - 1
          }
        }
        var tabledetails2 = false
        for (m in global.riskbycontrol) {
          for (i in riskmap) {
            for (k in riskmap[i].elements) {
              if ((riskmap[i].elements[k].yaxis === global.riskbycontrol[m].resultantimpactscore) && (riskmap[i].elements[k].xaxis === global.riskbycontrol[m].resultantlikelihoodscore)) {
                if (!riskmap[i].elements[k].axisvalue) {
                  riskmap[i].elements[k].riskresultant.push({
                    icon: 'fa fa-square fa-lg',
                    keyvalue: (global.riskbycontrol.indexOf(global.riskbycontrol[m]) + 1)
                  })
                  tabledetails2 = true
                }
              }
            }
          }
        }
        if (tabledetails2 === true) {
          htmlcode += '<tr class="vertical-text">'
          htmlcode += '<td rowspan="6" style="border:none;width:10px;padding:0px" > ' +
          '<div  style="-webkit-transform: rotate(-90deg);transform: rotate(-90deg);">Impact </div></td>'
          htmlcode += '</tr>'
          riskmap.forEach(function (riskmap3) {
            htmlcode += '<tr>'
            riskmap3.elements.forEach(function (elements2) {
              if (elements2.axisvalue) {
                htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
                elements2.yaxis + '"    style="vertical-align: middle;background-color:#ffffff;' +
                'width:25px;height:50px;background-color:#F2F2F2;border-right:8px solid white">'
              } else {
                htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
                elements2.yaxis + '"    style="vertical-align: middle;background-color:#ffffff;' +
                'padding: 0px;border:2px solid white;height:50px;">'
              }
              if (elements2.axisvalue) {
                htmlcode += '' + elements2.axisvalue + ''
              } else {
                htmlcode += '<div class="tooltip"  style="height: 50px;width:60px;overflow: hidden;' +
                'vertical-align: middle;border: 1px solid !important;" > '
              }
              if (elements2.riskresultant) {
                elements2.riskresultant.forEach(function (riskresultant2) {
                  htmlcode += '<div  class="" style="border: 1px solid #404040;' +
                  'border-radius: 3px;background-color:#' + elements2.color + ';display: inline-block;width:15px">'
                  htmlcode += '<i class="fa fa-square fa-lg tdsizeicon" style="width: 12px;' +
                  '  position: relative;top: 4px;"  >'
                  htmlcode += '<span class="riskid3 rr_1" style="color: #404040;' +
                  'display: inline; font-size: 9px;font-weight: bold;' +
                  'position: relative;top: -4px;">' + riskresultant2.keyvalue + '</span>'
                  htmlcode += '</i>'
                  htmlcode += '</div>'
                })
              }

              htmlcode += '</div>'
              htmlcode += '</td>'
            })
            htmlcode += '</tr>'
          })
          htmlcode += '<tr>'
          htmlcode += '<td  colspan="2" style=" border: none; height: 9px;padding:0px "></td>'
          htmlcode += '<td  colspan="5" style=" border: none; height: 9px;padding:0px "></td>'
          htmlcode += '</tr>'
          htmlcode += '<tr class="text-center" >'
          htmlcode += '<td  colspan="2" style=" border: none; height: 9px;padding:0px "></td>'
          htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > ' + optionlist1 + ' </td>'
          htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > ' + optionlist2 + '  </td>'
          htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist3 + ' </td>'
          htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist4 + ' </td>'
          htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> ' + optionlist5 + ' </td>'
          htmlcode += '</tr>'
          htmlcode += '<tr>'
          htmlcode += '<td colspan="2" style="border: none;"></td>'
          htmlcode += '<td colspan="5" style="text-align: center;border: none;padding: 0;padding-top:10px;">Likelihood</td>'
          htmlcode += '</tr>'
        }
        htmlcode += '</table>'
        htmlcode += '<div style="float:right;display:inline-block;width:20%;margin-top:20px">'
        if (global.colorcodekey) {
          global.colorcodekey.forEach(function (response4) {
            htmlcode += '<div style="width:100%">'
            htmlcode += '<div style="height:10px;width:10%;background-color:#' + response4.color_code + ';display: inline-block;"></div>'

            htmlcode += '<div style="font-size:8px;display:inline-block;float:right;width:80%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100px;margin-top:6px;">' + response4.key + '</div>'
            htmlcode += '</div>'
          })
        }
        htmlcode += '</div></div>'
        htmlcode += '<br>'
        htmlcode += "<table style='width:100%;text-align: center;padding:5px;font-size:8px;" +
        "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;border-bottom: 1px solid #ddd;'>"
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
        var headings = [{ width: '15', title: 'Risk Ref. No.' }, { width: '35', title: 'Risk Title' }, { width: '20', title: 'Risk Owner' }, { width: '20', title: 'Department' }]
        htmlcode += "<th style='padding:7px;text-align:center;width:7%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;border-left-width: 0px !important;" +
        "word-break:normal;'>Keys&nbsp;</th>"

        for (k in headings) {
          htmlcode += "<th style='padding:7px;text-align:center;width:" + headings[k].width +
          "%;background: #2daea3;color: #ffffff;border-top: 1px solid #e7ecf1;border-left:1px solid #ffffff;border-bottom:4px solid #43C2B9;'>" + headings[k].title + '&nbsp;</th>'
        }
        htmlcode += '</tr>'
        if (global.riskbycontrol == '') {
          htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;'>"
          htmlcode += "<td colspan='8' style='text-align:center;padding:2.5px;" +
          "word-break:break-all;color:red'>No items to display</td>"
          htmlcode += '</tr>'
        } else {
          (global.riskbycontrol).forEach(function (data, i3) {
            if (data.department == null) {
              data.department = ''
            }
            if (data.riskowner == null) {
              data.riskowner = ''
            }
            if (i3 % 2 == 0) {
              htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #FFFFFF;'>"
            } else {
              htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;background: #F2F2F2;'>"
            }
            
            htmlcode += "<td style='text-align:center;padding:4px;'>" + (i3 + 1) + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;word-break:break-all;'>" +
            data.riskreferenceno + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;word-break:break-all;'>" +
            data.title + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;word-break:break-all;'>" +
            data.riskowner + '</td>'
            htmlcode += "<td style='text-align:center;border-left:1px solid #ddd;padding:4px;word-break:break-all;'>" +
            data.department + '</td>'
            htmlcode += '</tr>'
          })
        }
        htmlcode += '</table>'
        htmlcode += '<div id="pageFooter" style="width:100%">'
        htmlcode += '<div style="margin-top:20px">'
        htmlcode += '<div style="float:left;margin: 10px 15px;display: inline-block;font-size:8px;"><img  src="' + global.logo3 + '" alt="" style="max-height:40px" class="ng-scope"></div>'
        htmlcode += '<div style="float: right;margin: 10px 15px;display: inline-block;font-size:8px;"><img ng-if="imgBase64"  src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAMgAAAA7CAYAAAA+XsUpAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyZpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTM4IDc5LjE1OTgyNCwgMjAxNi8wOS8xNC0wMTowOTowMSAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTcgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOkJDM0JEQ0U0RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkJDM0JEQ0U1RDdGOTExRTY5RTI5OTAzNTE4NUM0QjYwIj4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6QkMzQkRDRTJEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6QkMzQkRDRTNEN0Y5MTFFNjlFMjk5MDM1MTg1QzRCNjAiLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7H2aD2AAAjDElEQVR42uxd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" alt="" width="100" class="ng-scope"></div></div>'
        htmlcode += '</div>'
        htmlcode += '</body></html>'
        var options = {
          format: 'Table'
        }
        pdf.create(htmlcode, options).toFile('./uploads/entityreport.pdf', function (err2, pdf2) {
          if (err2) {
            throw err2
          } else {
            var data = fs.readFileSync('./uploads/entityreport.pdf')
            res.contentType('application/pdf')
            res.send(data)
            fs.unlink('./uploads/entityreport.pdf', function (error2) {
              if (error2) {
                throw error2
              }
              console.log('Deleted Entity report')
            })
          }
        })
      })
    })
  }
}
function tabledetails (req, res, cb) {
  var tabledetails2 = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(tabledetails2)
    }
  })
  request.on('row', function (columns) {
    tabledetails2.push(new Entity.Updateriskmaptable(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updateriskmaptable')
  request.addParameter('id', TYPES.VarChar, req.query.orgid)
  dbConnector.callProcedure(request)
}

function saveentitydetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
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

function getfilterheatmap (req, res) {
  var heatmaptabledetails = []
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(heatmaptabledetails)
    }
  })
  request.on('row', function (columns) {
    heatmaptabledetails.push(new Entity.getfilterheatmap(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getfilterheatmap')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function getriskbycontrol (req, res) {
  var query = ''
  var where = ''
  var products = []
  global.riskbycontrol = null
  global.riskfilterbycontrol = null
  var request = new Request('dbo.Entityreport', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      global.riskbycontrol = products
      global.riskfilterbycontrol = req.body.control
      global.logo3 = req.body.logo
      if (req.body.filtereddata) {
        async.each(req.body.filtereddata, function (product, callback) {
          saveentitydetails(req, res, product, function (count2) {
            callback()
          })
        }, function (err5) {
          if (err5) {
            console.log('A file failed to process')
          }
        })
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Entity.getriskbycontrol(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getriskbycontrol')
  request.addParameter('query', TYPES.VarChar, query)
  request.addParameter('where', TYPES.VarChar, where)
  request.addParameter('id', TYPES.VarChar, req.body.control.id)
  request.addParameter('role', TYPES.VarChar, req.body.role)
  request.addParameter('riskownerid', TYPES.VarChar, req.body.riskownerid)
  request.addParameter('organisation_id', TYPES.VarChar, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}

var controller = {
  getriskdrivers: function (req, res) {
    getriskdrivers(req, res)
  },
  getriskbydriver: function (req, res) {
    getriskbydriver(req, res)
  },
  getriskcontrols: function (req, res) {
    getriskcontrols(req, res)
  },
  getriskbycontrol: function (req, res) {
    getriskbycontrol(req, res)
  },
  getfilterheatmap: function (req, res) {
    getfilterheatmap(req, res)
  },
  downloadriskbydriver: function (req, res) {
    downloadriskbydriver(req, res)
  },
  controldownloadpdf: function (req, res) {
    controldownloadpdf(req, res)
  }
}
module.exports = controller
