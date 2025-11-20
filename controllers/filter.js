var sql = require('mssql')
var mssql = require('../config/db')()
var database = mssql.configdb
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Filter = require('../models/filter')
var async = require('async')

var fs = require('fs')
var officegen = require('officegen')
var pdf = require('html-pdf')

var json2xls = require('json2xls')

function downloadurl (req, res) {
  var where = ''
  var where2 = ''
  var selectField = ''
  var JoinsQuery = ''
  var query = ''
  where += 'A.organisationid=' + req.body.orgid
  global.orgidheatmap = req.body.orgid
  where2 += "and (C.archive IS NULL or C.archive='false') and (C.rolestatus IS NULL or C.rolestatus='true'" +
  " or C.rolestatus='')"
  if (req.body.role === 'risk_owner') {
    where2 += 'AND (A.riskowner=' + req.body.riskownerid + ' or CDD.controlowner=' + req.body.riskownerid + ' or' +
    ' ORG.controlowner=' + req.body.riskownerid + ' or CA.assignedto=' + req.body.riskownerid + ' or' +
    ' CAC.assignedto=' + req.body.riskownerid + ')'
  }
  if (req.body.role === 'control_owner') {
    where2 += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or' +
    ' CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
  }
  query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
  'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC ' +
  'on ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id ' +
  'LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC ' +
  'on CAC.control_id=ODC.control_id '
  global.dynamicfilters = []
  // global.mappingelem = []
  for (var p in req.body.selectmappingelems) {
    if (req.body.selectmappingelems[p].tabledetails.type === 'risk') {
      query += 'LEFT join ' + req.body.selectmappingelems[p].tabledetails.tbname + 'description ON A.' +
      req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
      req.body.selectmappingelems[p].tabledetails.tbname + 'description.reference_id '
      selectField += ',' + req.body.selectmappingelems[p].tabledetails.tbname +
      'description.name as [' + req.body.selectmappingelems[p].tabledetails.mappingelem + ']'
      // global.mappingelem.push(req.body.selectmappingelems[p].tabledetails.mappingelem)
    }
    if (req.body.selectmappingelems[p].selectedfilter != undefined) {
      if (req.body.selectmappingelems[p].tabledetails.type === 'risk') {
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
        where += ' AND A.' + req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
        req.body.selectmappingelems[p].selectedfilter.id
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controltype') {
        where2 += 'AND (CDD.controltype=' + req.body.selectmappingelems[p].selectedfilter.id +
        ' or ORG.controltype=' + req.body.selectmappingelems[p].selectedfilter.id + ')'
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controlfrequency') {
        where2 += 'AND (CDD.frequency=' + req.body.selectmappingelems[p].selectedfilter.id + ' or ORG.frequency=' +
        req.body.selectmappingelems[p].selectedfilter.id + ')'
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controlobjectives') {
        where2 += 'AND (CDD.objective_id=' + req.body.selectmappingelems[p].selectedfilter.id +
        ' or ORG.objective_id=' + req.body.selectmappingelems[p].selectedfilter.id + ')'
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controlassessmentfrequency') {
        where2 += 'AND (CDD.controlassessmentfrequency=' + req.body.selectmappingelems[p].selectedfilter.id +
        ' or ORG.controlassessmentfrequency=' + req.body.selectmappingelems[p].selectedfilter.id + ')'
        global.dynamicfilters.push(req.body.selectmappingelems[p].tabledetails)
      }
      if (req.body.role === 'risk_moderator') {
        if (req.body.selectmappingelems[p].tabledetails.tbname === 'risk_owner') {
          where += 'AND A.riskowner=' + req.body.selectmappingelems[p].selectedfilter.id
        }
      }
      if ((req.body.role === 'risk_owner') || (req.body.role === 'risk_moderator')) {
        if (req.body.selectmappingelems[p].tabledetails.tbname === 'control_owner') {
          where2 += 'AND (CDD.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id +
          ' or ORG.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id + ')'
        }
      }
    }
  }
  if (req.body.InherentScore === true) {
    selectField += ',A.inherentlikelihoodscore [Inherent Likelihood Score],A.inherentimpactscore [Inherent Impact Score],' +
    'A.totalinherent [Total Inherent Score]'
  }
  if (req.body.ResidualScore === true) {
    selectField += ',A.residualimpactscore [Residual Impact Score],A.residuallikelihoodscore [Residual Likelihood Score],' +
    'A.totalresidual [Total Residual Score]'
  }
  if (req.body.ResultantResidualScore === true) {
    selectField += ',A.resultantimpactscore [Resultant Impact Score],A.Resultantlikelihoodscore ' +
    '[Resultant Likelihood Score], A.totalresultant [Total Resultant Score]'
  }

  if (req.body.monetaryimpact === true) {
    selectField += ',A.monetary1 [Inherent Monetary Impact],A.monetary2 [Residual Monetary Impact]'
  }
  JoinsQuery = 'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id INNER JOIN Organisationrisksdescription C ON' +
  ' A.org_risk_id=C.org_risk_id LEFT JOIN Users B ON A.riskmoderator=B.id LEFT JOIN Users T7 ON ' +
  'A.riskowner=T7.id LEFT JOIN Users E on E.id=A.riskmoderator ' + query
  var selectFields = 'DISTINCT  D.id,D.riskreferenceno [Risk Reference No],CONCAT(T7.firstname ,' + "' '" + ',  T7.lastname)' +
  ' [Risk Owner],CONCAT(B.firstname ,' + "' '" + ',  B.lastname) [Risk Moderator],A.potentialloss [Potential Loss],' +
  "FORMAT(riskreviewdate, 'dd/MM/yyyy') [Risk Review Date]" + ',C.riskdescription  ' +
  'Description,C.title [Risk Title]' + selectField
  global.reportdetails = null
  global.worddocument = null
  global.pdfdoc = null
  sql.connect(database).then(function () {
    var request = new sql.Request()
    var Opertunity2 = new sql.Request()
    var riskDriver2 = new sql.Request()
    var consequence2 = new sql.Request()
    var proactivecontrols2 = new sql.Request()
    var reactivecontrols2 = new sql.Request()
    
    request.query('SELECT  ' + selectFields + ' FROM Managerisks AS A ' + JoinsQuery + ' Where ' + where + ' ' +
    where2 + ' order by D.id').then(function (recordset) {
      if (recordset) {
        Opertunity2.query('SELECT A.id,D.riskreferenceno Riskreferenceno,B.name Opportunity From Managerisks A' +
        ' INNER JOIN Organisationrisksdescription C ON A.org_risk_id=C.org_risk_id INNER JOIN ' + 'Organisation_risk_opportunities B ON A.org_risk_id=B.org_risk_id LEFT JOIN Organisationrisks' +
        ' D ON A.org_risk_id=D.id Where ' + where).then(function (Opertunity) {
          consequence2.query('SELECT A.id,D.riskreferenceno Riskreferenceno, B.name Consequence From Managerisks' +
          ' A INNER JOIN Organisationrisksdescription C ON A.org_risk_id=C.org_risk_id INNER JOIN ' +
          'Organisation_risk_consequence B ON A.org_risk_id=B.org_risk_id LEFT JOIN Organisationrisks D ON' +
          ' A.org_risk_id=D.id Where ' + where).then(function (consequence) {
            riskDriver2.query('SELECT A.id,D.riskreferenceno Riskreferenceno,B.name RiskDriver From Managerisks ' +
            'A INNER JOIN Organisationrisksdescription C ON A.org_risk_id=C.org_risk_id INNER JOIN' +
            ' Organisation_risk_driver B ON A.org_risk_id=B.org_risk_id LEFT JOIN Organisationrisks D ON ' +
            'A.org_risk_id=D.id Where ' + where).then(function (riskDriver) {
              proactivecontrols2.query('SELECT DISTINCT D.riskreferenceno Riskreferenceno,H.referenceno ' +
              'ControlReference,I.title Controltitle,CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as ' +
              'Controlowner,I.description ControlDescription,J.name ControlObjectives,K.name Frequency,L.name ' +
              'controltype,M.name as controlassessmentfrequency,' + "'Proactive'" + ' as type from Managerisks A ' +
              'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id inner join Org_driver_controls OC on ' +
              'OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
              'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Users E ON I.controlowner=E.id' +
              ' LEFT JOIN Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN ' +
              'Controlfrequencydescription K on K.reference_id=I.frequency LEFT JOIN Controltypedescription L' +
              ' on L.reference_id=I.controltype LEFT JOIN Controlassessmentfrequencydescription M on ' +
              'M.reference_id=I.controlassessmentfrequency Where   ' + where).then(function (proactivecontrols) {
                reactivecontrols2.query('SELECT DISTINCT D.riskreferenceno Riskreferenceno,H.referenceno ' +
                'ControlReference,I.title Controltitle,CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as ' +
                'Controlowner,I.description ControlDescription,J.name ControlObjectives,K.name Frequency,L.name' +
                ' controltype,M.name as controlassessmentfrequency,' + "'Reactive'" + ' as type from Managerisks A ' +
                'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id inner join Org_consequence_controls OC on' +
                ' OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
                'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Users E ON I.controlowner=E.id' +
                ' LEFT JOIN Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN' +
                ' Controlfrequencydescription K on K.reference_id=I.frequency LEFT JOIN Controltypedescription L' +
                ' on L.reference_id=I.controltype LEFT JOIN Controlassessmentfrequencydescription M on ' +
                'M.reference_id=I.controlassessmentfrequency Where ' + where).then(function (reactivecontrols) {
                  if (req.body.template.id === 'document' || req.body.template.id === 'pdf') {
                    var worddocument = recordset
                    for (var j in worddocument) {
                      delete worddocument[j].id
                      for (var k in consequence) {
                        if (consequence[k].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                          if (consequence[k].Consequence) {
                            if ((consequence[k].Consequence)[(consequence[k].Consequence).length - 1] === '.') {
                              consequence[k].Consequence = (consequence[k].Consequence).slice(0, -1)
                            }
                          }
                          if (worddocument[j].Consequence == null) {
                            worddocument[j].Consequence = consequence[k].Consequence
                          } else {
                            worddocument[j].Consequence = worddocument[j].Consequence + '. ' + (consequence[k].Consequence)
                          }
                        }
                      }
                      for (var l in riskDriver) {
                        if (riskDriver[l].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                          if (riskDriver[l].RiskDriver) {
                            if ((riskDriver[l].RiskDriver)[(riskDriver[l].RiskDriver).length - 1] === '.') {
                              riskDriver[l].RiskDriver = (riskDriver[l].RiskDriver).slice(0, -1)
                            }
                          }
                          if (worddocument[j].RiskDriver == null) {
                            worddocument[j].RiskDriver = riskDriver[l].RiskDriver
                          } else {
                            worddocument[j].RiskDriver = worddocument[j].RiskDriver + '. ' + riskDriver[l].RiskDriver
                          }
                        }
                      }

                      for (var a in proactivecontrols) {
                        if (proactivecontrols[a].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                          if (proactivecontrols[a].Controltitle) {
                            if ((proactivecontrols[a].Controltitle)[(proactivecontrols[a].Controltitle).length - 1] === '.') {
                              proactivecontrols[a].Controltitle = (proactivecontrols[a].Controltitle).slice(0, -1)
                            }
                          }
                          if (worddocument[j].ProactiveControltitle == null) {
                            worddocument[j].ProactiveControltitle = proactivecontrols[a].Controltitle
                          } else {
                            worddocument[j].ProactiveControltitle = worddocument[j].ProactiveControltitle + '. ' +
                            proactivecontrols[a].Controltitle
                          }
                          if (worddocument[j]['Control Assessment Frequency'] == null) {
                            worddocument[j]['Control Assessment Frequency'] = proactivecontrols[a].controlassessmentfrequency
                          }
                          if (worddocument[j]['Control Type'] == null) {
                            worddocument[j]['Control Type'] = proactivecontrols[a].controltype
                          }
                          if (worddocument[j]['Control Frequency'] == null) {
                            worddocument[j]['Control Frequency'] = proactivecontrols[a].controlassessmentfrequency
                          }
                          if (worddocument[j]['Control Objectives'] == null) {
                            worddocument[j]['Control Objectives'] = proactivecontrols[a].ControlObjectives
                          }
                        }
                      }
                      for (var b in reactivecontrols) {
                        if (reactivecontrols[b].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                          if ((consequence[k].Consequence)[(consequence[k].Consequence).length - 1] === '.') {
                            consequence[k].Consequence = (consequence[k].Consequence).slice(0, -1)
                          }
                          if (worddocument[j].ReactiveControltitle == null) {
                            worddocument[j].ReactiveControltitle = reactivecontrols[b].Controltitle
                          } else {
                            worddocument[j].ReactiveControltitle = worddocument[j].ReactiveControltitle + '. ' +
                            reactivecontrols[b].Controltitle
                          }
                          if (worddocument[j]['Control Assessment Frequency'] == null) {
                            worddocument[j]['Control Assessment Frequency'] = reactivecontrols[b].controlassessmentfrequency
                          }
                          if (worddocument[j]['Control Type'] == null) {
                            worddocument[j]['Control Type'] = reactivecontrols[b].controltype
                          }
                          if (worddocument[j]['Control Frequency'] == null) {
                            worddocument[j]['Control Frequency'] = reactivecontrols[b].Frequency
                          }
                          if (worddocument[j]['Control Objectives'] == null) {
                            worddocument[j]['Control Objectives'] = reactivecontrols[b].ControlObjectives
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
                    var filteritems = recordset
                    for (j = 0; j < filteritems.length; j++) {
                      delete filteritems[j].id
                      var m = 0
                      var n1 = 0
                      var p1 = 0
                      for (var i in Opertunity) {
                        if (Opertunity[i].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                          m = m + 1
                          filteritems[j]['Opportunity ' + (m)] = Opertunity[i].Opportunity
                        }
                      }
                      for (k in consequence) {
                        if (consequence[k].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                          n1 = n1 + 1
                          filteritems[j]['Consequence ' + (n1)] = consequence[k].Consequence
                        }
                      }
                      for (l in riskDriver) {
                        if (riskDriver[l].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                          p1 = p1 + 1
                          filteritems[j]['Risk Driver ' + (p1)] = riskDriver[l].RiskDriver
                        }
                      }
                      var a1 = 0
                      for (a in proactivecontrols) {
                        if (proactivecontrols[a].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                          a1 = a1 + 1
                          filteritems[j]['Proactive Control Title ' + (a1)] = proactivecontrols[a].Controltitle
                          filteritems[j]['Proactive Control Owner ' + (a1)] = proactivecontrols[a].Controlowner
                          filteritems[j]['Proactive Control Objectives ' + (a1)] = proactivecontrols[a].ControlObjectives
                          filteritems[j]['Proactive Control Frequency ' + (a1)] = proactivecontrols[a].Frequency
                          filteritems[j]['Proactive Control Type ' + (a1)] = proactivecontrols[a].controltype
                          filteritems[j]['Proactive Control Assessment Frequency ' + (a1)] = proactivecontrols[a].controlassessmentfrequency
                        }
                      }
                      var b1 = 0
                      for (b in reactivecontrols) {
                        if (reactivecontrols[b].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                          b1 = b1 + 1
                          filteritems[j]['Reactive Control Title ' + (b1)] = reactivecontrols[b].Controltitle
                          filteritems[j]['Reactive Control Owner ' + (b1)] = reactivecontrols[b].Controlowner
                          filteritems[j]['Reactive Control Objectives ' + (b1)] = reactivecontrols[b].ControlObjectives
                          filteritems[j]['Reactive Control Frequency ' + (b1)] = reactivecontrols[b].Frequency
                          filteritems[j]['Reactive Control Type ' + (b1)] = reactivecontrols[b].controltype
                          filteritems[j]['Reactive Control Assessment Frequency ' + (b1)] = reactivecontrols[b].controlassessmentfrequency
                        }
                      }
                    }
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
            })
          })
        })
      } else {
        res.json([{ error: 'Record Not found' }])
      }
    }).catch(function (err) {
      res.json([{ error: 'Db Not Found11111' }])
    })
  }).catch(function (err) {
    console.log(err)
  })
}

function riskdownloadurl (req, res) {
  var where = ''
  var where2 = ''
  var where3 = ''
  var selectField = ''
  var JoinsQuery = ''
  var query = ''
  where += 'D.org_id=' + req.body.orgid
  where2 += "and (C.rolestatus IS NULL or C.rolestatus='true' or" +
  " C.rolestatus='')"
  if (req.body.role === 'risk_owner') {
    where2 += 'AND (A.riskowner=' + req.body.riskownerid + ' or CDD.controlowner=' + req.body.riskownerid + ' or ' +
    'ORG.controlowner=' + req.body.riskownerid + ' or CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' +
    req.body.riskownerid + ')'
  }
  if (req.body.role === 'control_owner') {
    where2 += 'AND (CDD.controlowner=' + req.body.riskownerid + ' or ORG.controlowner=' + req.body.riskownerid + ' or ' +
    'CA.assignedto=' + req.body.riskownerid + ' or CAC.assignedto=' + req.body.riskownerid + ')'
  }
  query += 'LEFT JOIN Org_consequence_controls OC on OC.org_risk_id=D.id LEFT JOIN ' +
  'Organisationcontrolsdescription CDD on CDD.control_id=OC.control_id LEFT JOIN Org_driver_controls ODC on' +
  ' ODC.org_risk_id=D.id LEFT JOIN Organisationcontrolsdescription ORG on ORG.control_id=ODC.control_id ' +
  'LEFT JOIN Controlassessment CA on CA.control_id=OC.control_id LEFT JOIN Controlassessment CAC on ' +
  'CAC.control_id=ODC.control_id '
  if (req.session.appetiteby === 'board_objective') {
    query += 'LEFT JOIN Objectiveappetite OAP on A.boardobjective=OAP.objective_id and  (A.totalresultant>OAP.startvalue and  A.totalresultant<=OAP.endvalue) '
    selectField += ',OAP.keyvalue as [Risk status as per tolerance]'
  }
  if (req.session.appetiteby === 'risk_category') {
    query += 'LEFT JOIN Categoryappetite OAP on A.category=OAP.category_id and  (A.totalresultant>OAP.startvalue and  A.totalresultant<=OAP.endvalue) '
    selectField += ',OAP.keyvalue as [Risk status as per tolerance]'
  }
  JoinsQuery += ' INNER JOIN Organisationrisksdescription C ON D.id=C.org_risk_id LEFT JOIN Managerisks A ON' +
  ' A.org_risk_id=D.id'

  var colorCode = ''
  global.dynamicfiltersrisk = []
  global.mappingelem = []
  for (var p in req.body.selectmappingelems) {
    if (req.body.selectmappingelems[p].tabledetails.type === 'risk' && req.body.selectmappingelems[p].tabledetails.id) {
      query += 'LEFT join ' + req.body.selectmappingelems[p].tabledetails.tbname + 'description ON A.' +
      req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
      req.body.selectmappingelems[p].tabledetails.tbname + 'description.reference_id '
      selectField += ',' + req.body.selectmappingelems[p].tabledetails.tbname + 'description.name as [' +
      req.body.selectmappingelems[p].tabledetails.mappingelem + ']'
      global.mappingelem.push(req.body.selectmappingelems[p].tabledetails.mappingelem)
    }
    if (req.body.selectmappingelems[p].selectedfilter != undefined) {
      if (req.body.selectmappingelems[p].tabledetails.type === 'risk' && req.body.selectmappingelems[p].tabledetails.id) {
        global.dynamicfiltersrisk.push(req.body.selectmappingelems[p].tabledetails)
        where += ' AND A.' + req.body.selectmappingelems[p].tabledetails.managerisk_field + '=' +
        req.body.selectmappingelems[p].selectedfilter.id
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'risk_treatment') {
        global.dynamicfiltersrisk.push(req.body.selectmappingelems[p].tabledetails)
        JoinsQuery += ' INNER JOIN Actiondetails ACT ON A.id=ACT.managerisk_id '
        where2 += 'AND ACT.treatment=' + req.body.selectmappingelems[p].selectedfilter.id
        where3 += 'AND B.treatment=' + req.body.selectmappingelems[p].selectedfilter.id
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'key_value') {
        colorCode = req.body.selectmappingelems[p].selectedfilter.color_code
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'status_per_tolerance') {
        where2 += " AND OAP.keyvalue='" + req.body.selectmappingelems[p].selectedfilter.Name + "'"
      }

      if (req.body.role === 'risk_moderator') {
        if (req.body.selectmappingelems[p].tabledetails.tbname === 'risk_owner') {
          where += ' AND A.riskowner=' + req.body.selectmappingelems[p].selectedfilter.id
        }
      }
      if ((req.body.role === 'risk_owner') || (req.body.role === 'risk_moderator')) {
        if (req.body.selectmappingelems[p].tabledetails.tbname === 'control_owner') {
          where2 += 'AND (CDD.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id +
          ' or ORG.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id + ')'
        }
      }
    }
  }
  if (req.body.InherentScore === true || req.body.risk_identification_report === true) {
    selectField += ',A.inherentlikelihoodscore [Inherent Likelihood Score],A.inherentimpactscore ' +
    '[Inherent Impact Score],A.totalinherent [Total Inherent Score]'
  }
  if (req.body.ResidualScore === true || req.body.risk_identification_report === true) {
    selectField += ',A.residualimpactscore [Residual Impact Score],A.residuallikelihoodscore [Residual Likelihood Score],' +
    'A.totalresidual [Total Residual Score]'
  }
  if (req.body.risk_identification_report === true) {
    query += 'LEFT join Impacttable as IM ON D.org_id=IM.org_id and A.inherentimpactscore=IM.level LEFT join Impacttabledescription as IMD ON IM.id=IMD.reference_id LEFT join Impacttable as IMR ON D.org_id=IMR.org_id and A.residualimpactscore=IMR.level LEFT join Impacttabledescription as IMDR ON IMR.id=IMDR.reference_id LEFT join Likelihoodtable as LI ON D.org_id=LI.org_id and A.inherentlikelihoodscore=LI.level LEFT join Likelihoodtabledescription as LID ON LI.id=LID.reference_id LEFT join Likelihoodtable as LIR ON D.org_id=LIR.org_id and A.residuallikelihoodscore=LIR.level LEFT join Likelihoodtabledescription as LIDR ON LIR.id=LIDR.reference_id'
    selectField += ',IMD.descriptor as [inherentimpactdescriptor],LID.descriptor as [inherentlikelihoodscoredescriptor],IMDR.descriptor as [residualimpactdescriptor],LIDR.descriptor as [residuallikelihoodscoredescriptor]'
    global.orgName = req.body.orgName
  }
  selectField += ',A.resultantimpactscore [Resultant Impact Score],A.Resultantlikelihoodscore ' +
  '[Resultant Likelihood Score], A.totalresultant [Total Resultant Score]'
  if (req.body.monetaryimpact === true) {
    selectField += ',A.monetary1 [Inherent Monetary Impact],A.monetary2 [Residual Monetary Impact]'
  }
  if (req.body.archivedrisk === true) {
    where2 += "and (C.archive='true') "
  }
  JoinsQuery += ' LEFT JOIN Users B ON A.riskmoderator=B.id LEFT JOIN Users T7 ON ' +
  'A.riskowner=T7.id LEFT JOIN Users E on E.id=A.riskmoderator ' + query
  var selectFields = 'DISTINCT  D.id,D.riskreferenceno [Risk Reference No],CONCAT(T7.firstname ,' + "' '" + ',  T7.lastname) ' +
  '[Risk Owner],CONCAT(B.firstname ,' + "' '" + ',  B.lastname) [Risk Moderator],A.potentialloss [Potential Loss],' +
  "FORMAT(riskreviewdate, 'dd/MM/yyyy') [Risk Review Date]" +
  ',C.riskdescription  Description,C.title [Risk Title],C.archive' + selectField
  global.wordcontroldocument = null
  global.riskdownloaddetails = null
  global.riskpdfdoc = null
  sql.connect(database).then(function () {
    var request = new sql.Request()
    var Treatment2 = new sql.Request()
    var Opertunity2 = new sql.Request()
    var riskDriver2 = new sql.Request()
    var consequence2 = new sql.Request()
    var proactivecontrols2 = new sql.Request()
    var reactivecontrols2 = new sql.Request()
    var keyRiskIndicator = new sql.Request()
    request.query('SELECT  ' + selectFields + ' FROM Organisationrisks AS D ' + JoinsQuery + ' Where ' + where + ' ' +
    where2).then(function (recordset) {
      if (recordset) {
        Treatment2.query('SELECT  D.riskreferenceno,B.validate,B.comment,B.treatmentplan_monitor,B.treatmentplan,' +
        'convert(varchar, B.timeline, 3) as timeline,B.cost,E.name,CONCAT(C.firstname,' + "' '" + ', C.lastname) as action_owner,CONCAT(F.firstname,' +
        "' '" + ',F.lastname) as validated_by,B.treatment_comment from Managerisks A ' +
        'inner join Actiondetails B on A.id=B.managerisk_id inner join Risktreatmentobjectivesdescription E on' +
        '  B.treatment=E.reference_id left join Users C  on  C.id=B.assignedto left join Users F on ' +
        'F.id=B.validatedby LEFT JOIN Organisationrisks D on D.id=A.org_risk_id' +
        ' Where ' + where + ' ' + where3).then(function (Treatment) {
          Opertunity2.query('SELECT A.id,D.riskreferenceno Riskreferenceno,B.name Opportunity From ' +
          'Organisationrisksdescription C INNER JOIN ' +
          'Organisation_risk_opportunities B ON C.org_risk_id=B.org_risk_id INNER JOIN Organisationrisks D ' +
          'ON C.org_risk_id=D.id left join Managerisks A on A.org_risk_id=C.org_risk_id  Where ' + where).then(function (Opertunity) {
            consequence2.query('SELECT A.id,D.riskreferenceno Riskreferenceno, B.name Consequence From ' +
            'Organisationrisksdescription C ' +
            'INNER JOIN Organisation_risk_consequence B ON C.org_risk_id=B.org_risk_id INNER JOIN ' +
            'Organisationrisks D ON C.org_risk_id=D.id LEFT JOIN Managerisks A on A.org_risk_id=C.org_risk_id Where ' + where).then(function (consequence) {
              riskDriver2.query('SELECT A.id,D.riskreferenceno Riskreferenceno,B.name RiskDriver From ' +
              'Organisationrisksdescription C ' +
              'INNER JOIN Organisation_risk_driver B ON C.org_risk_id=B.org_risk_id INNER JOIN ' +
              'Organisationrisks D ON C.org_risk_id=D.id LEFT JOIN Managerisks A on A.org_risk_id=C.org_risk_id Where ' + where).then(function (riskDriver) {
                proactivecontrols2.query('SELECT DISTINCT D.riskreferenceno Riskreferenceno,H.referenceno ' +
                'ControlReference,I.title Controltitle,' + "'Proactive'" + ' as type from Managerisks A ' +
                'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id inner join Org_driver_controls OC on ' +
                'OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
                'Organisationcontrolsdescription I ON H.id=I.control_id' +
                ' Where   ' + where).then(function (proactivecontrols) {
                  reactivecontrols2.query('SELECT DISTINCT D.riskreferenceno Riskreferenceno,H.referenceno ' +
                  'ControlReference,I.title Controltitle,' + "'Reactive'" + ' as type from Managerisks A ' +
                  'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id inner join Org_consequence_controls OC on' +
                  ' OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
                  'Organisationcontrolsdescription I ON H.id=I.control_id' +
                  ' Where ' + where).then(function (reactivecontrols) {
                    keyRiskIndicator.query('SELECT D.riskreferenceno Riskreferenceno,' +
                    'H.key_risk_inut,H.lowerLimit,H.upperLimit from Managerisks A ' +
                    'INNER JOIN Organisationrisks D ON A.org_risk_id=D.id inner join Key_risk_indicator OC on' +
                    ' OC.org_risk_id=D.id INNER JOIN Key_risk_indicatordescription H ON OC.id = H.reference_id ' +

                    ' Where ' + where).then(function (keyRiskIn) {
                      if (req.body.template.id === 'document' || req.body.template.id === 'pdf') {
                        var worddocument = recordset
                        for (var j in worddocument) {
                          for (var k in consequence) {
                            if (consequence[k].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                              if (consequence[k].Consequence) {
                                if ((consequence[k].Consequence)[(consequence[k].Consequence).length - 1] === '.') {
                                  consequence[k].Consequence = (consequence[k].Consequence).slice(0, -1)
                                }
                              }
                              if (worddocument[j].Consequence == null) {
                                worddocument[j].Consequence = consequence[k].Consequence
                              } else {
                                worddocument[j].Consequence = worddocument[j].Consequence + '. ' +
                                (consequence[k].Consequence)
                              }
                            }
                          }
                          for (var l in riskDriver) {
                            if (riskDriver[l].Riskreferenceno === worddocument[j]['Risk Reference No']) {
                              if (riskDriver[l].RiskDriver) {
                                if ((riskDriver[l].RiskDriver)[(riskDriver[l].RiskDriver).length - 1] === '.') {
                                  riskDriver[l].RiskDriver = (riskDriver[l].RiskDriver).slice(0, -1)
                                }
                              }
                              if (worddocument[j].RiskDriver == null) {
                                worddocument[j].RiskDriver = riskDriver[l].RiskDriver
                              } else {
                                worddocument[j].RiskDriver = worddocument[j].RiskDriver + '. ' + riskDriver[l].RiskDriver
                              }
                            }
                          }

                          for (var x in Treatment) {
                            if (Treatment[x].riskreferenceno === worddocument[j]['Risk Reference No']) {
                              if (worddocument[j]['Risk Treatment'] == null) {
                                worddocument[j]['Risk Treatment'] = Treatment[x].name
                              } else {
                                worddocument[j]['Risk Treatment'] = worddocument[j]['Risk Treatment'] + '. ' +
                                Treatment[x].name
                              }
                            }
                          }
                        }
                        if (req.body.ResultantResidualScore !== true) {
                          for (p in worddocument) {
                            delete worddocument[p]['Resultant Impact Score']
                            delete worddocument[p]['Resultant Likelihood Score']
                            delete worddocument[p]['Total Resultant Score']
                          }
                        }
                        if (req.body.template.id === 'document') {
                          global.wordcontroldocument = worddocument
                        }
                        if (req.body.template.id === 'pdf') {
                          global.riskpdfdoc = worddocument
                        }
                        for (j in worddocument) {
                          if (worddocument[j].archive === 'true') {
                            worddocument[j]['Archived Risk'] = 'Yes'
                          } else {
                            worddocument[j]['Archived Risk'] = 'No'
                          }
                          delete worddocument[j].archive
                        }
                        res.send(worddocument)
                      } else {
                        var filteritems = recordset
                        for (j = 0; j < filteritems.length; j++) {
                          delete filteritems[j].id
                          var m = 0
                          var n1 = 0
                          var p1 = 0
                          var t = 0
                          for (var i in Opertunity) {
                            if (Opertunity[i].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                              m = m + 1
                              filteritems[j]['Opportunity ' + (m)] = Opertunity[i].Opportunity
                            }
                          }
                          for (k in consequence) {
                            if (consequence[k].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                              n1 = n1 + 1
                              filteritems[j]['Consequence ' + (n1)] = consequence[k].Consequence
                            }
                          }
                          for (l in riskDriver) {
                            if (riskDriver[l].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                              p1 = p1 + 1
                              filteritems[j]['Risk Driver ' + (p1)] = riskDriver[l].RiskDriver
                            }
                          }
                          for (i in Treatment) {
                            if (Treatment[i].riskreferenceno === filteritems[j]['Risk Reference No']) {
                              t = t + 1
                              filteritems[j]['Risk Treatment ' + (t)] = Treatment[i].name
                              if (Treatment[i].treatment_comment) {
                                filteritems[j]['Treatment Comment ' + (t)] = Treatment[i].treatment_comment
                              }
                              filteritems[j]['Risk Treatment Plan ' + (t)] = Treatment[i].treatmentplan
                              filteritems[j]['Monitored ' + (t)] = Treatment[i].treatmentplan_monitor
                              filteritems[j]['Action Owner ' + (t)] = Treatment[i].action_owner
                              filteritems[j]['Validated By ' + (t)] = Treatment[i].validated_by
                              filteritems[j]['Time Line ' + (t)] = Treatment[i].timeline
                              filteritems[j]['Cost ' + (t)] = Treatment[i].cost
                              if (Treatment[i].comment) {
                                filteritems[j]['Comment ' + (t)] = Treatment[i].comment
                              }
                              if (Treatment[i].validate === 'true') {
                                filteritems[j]['Validated ' + (t)] = 'Yes'
                              } else {
                                filteritems[j]['Validated ' + (t)] = 'No'
                              }
                            }
                          }
                          if (req.body.risk_identification_report === true) {
                            var a1 = 0
                            for (var a in proactivecontrols) {
                              if (proactivecontrols[a].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                                a1 = a1 + 1
                                filteritems[j]['Proactive Control Title ' + (a1)] = proactivecontrols[a].Controltitle
                              }
                            }
                            var b1 = 0
                            for (var b in reactivecontrols) {
                              if (reactivecontrols[b].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                                b1 = b1 + 1
                                filteritems[j]['Reactive Control Title ' + (b1)] = reactivecontrols[b].Controltitle
                              }
                            }
                            var c1 = 0
                            for (b in keyRiskIn) {
                              if (keyRiskIn[b].Riskreferenceno === filteritems[j]['Risk Reference No']) {
                                c1 = c1 + 1
                                filteritems[j]['Key Risk Indicator ' + (c1)] = keyRiskIn[b].key_risk_inut
                                filteritems[j]['Lower Limit ' + (c1)] = keyRiskIn[b].lowerLimit
                                filteritems[j]['Upper Limit ' + (c1)] = keyRiskIn[b].upperLimit
                              }
                            }
                          }
                        }
                        for (i = 0; i < filteritems.length; i++) {
                          var row = ''
                          for (var index in filteritems[i]) {
                            if (filteritems[i][index] == null) {
                              filteritems[i][index] = '_'
                            }
                          }
                        }
                        req.query.orgid = req.body.orgid
                        Organisationcolorcodekey(req, res, function (responsedetails) {
                          var filteritems2 = []
                          var Organisationcolorcode = responsedetails
                          tabledetails(req, res, function (response) {
                            var riskmap = []
                            for (i = 5; i > 0; i--) {
                              riskmap.push({
                                elements: [
                                  { color: '#ffffff', axisvalue: i },
                                  { color: '#ffffff', xaxis: '1', yaxis: i },
                                  { color: '#ffffff', xaxis: '2', yaxis: i },
                                  { color: '#ffffff', xaxis: '3', yaxis: i },
                                  { color: '#ffffff', xaxis: '4', yaxis: i },
                                  { color: '#ffffff', xaxis: '5', yaxis: i }
                                ]
                              })
                            }
                            k = 5
                            if (response[0]) {
                              for (i = 1; i <= 5; i++) {
                                row = 'row' + k
                                riskmap[i - 1].array2 = response[0][row]
                                var row1 = (response[0][row]).split(',')
                                m = 1
                                for (j in row1) {
                                  riskmap[i - 1].elements[m].color = row1[j]
                                  m = m + 1
                                }
                                k = k - 1
                              }
                            }
                            for (m in filteritems) {
                              for (i in riskmap) {
                                for (k in riskmap[i].elements) {
                                  if ((riskmap[i].elements[k].yaxis === filteritems[m]['Resultant Impact Score']) && (riskmap[i].elements[k].xaxis === filteritems[m]['Resultant Likelihood Score'])) {
                                    if (!riskmap[i].elements[k].axisvalue) {
                                      for (l in Organisationcolorcode) {
                                        if (Organisationcolorcode[l].color_code === riskmap[i].elements[k].color) {
                                          filteritems[m]['Risk status by score'] = Organisationcolorcode[l].keyvalue
                                        }
                                      }
                                      if (colorCode != '') {
                                        if (colorCode === riskmap[i].elements[k].color) {
                                          filteritems2.push(filteritems[m])
                                        }
                                      }
                                    }
                                  }
                                }
                              }
                            }
                            if (colorCode != '') {
                              filteritems = filteritems2
                            }
                            if (req.body.ResultantResidualScore !== true) {
                              for (p in filteritems) {
                                delete filteritems[p]['Resultant Impact Score']
                                delete filteritems[p]['Resultant Likelihood Score']
                                delete filteritems[p]['Total Resultant Score']
                              }
                            }

                            for (j in filteritems) {
                              if (filteritems[j].archive === 'true') {
                                filteritems[j]['Archived Risk'] = 'Yes'
                              } else {
                                filteritems[j]['Archived Risk'] = 'No'
                              }
                              delete filteritems[j].archive
                            }
                            global.riskdownloaddetails = filteritems
                            res.send(filteritems)
                          })
                        })
                      }
                    })
                  })
                })
              })
            })
          })
        })
      } else {
        res.json([{ error: 'Record Not found' }])
      }
    }).catch(function (err) {
      res.json([{ error: 'Db Not Found11111' }])
    })
  }).catch(function (err) {
    console.log(err)
  })
}
function controlCheckingFun (req, res, where, cb) {
  var wherecontrols = ''
  if (req.body.role === 'risk_owner') {
    where += '(A.riskowner=' + req.body.riskownerid + ' or I.controlowner=' + req.body.riskownerid + ' or I.control_owner_2=' + req.body.riskownerid + ' or I.control_owner_3=' + req.body.riskownerid + ' or I.control_owner_4=' + req.body.riskownerid + ' or I.control_owner_5=' + req.body.riskownerid + ')  AND '
  }
  if (req.body.role === 'control_owner') {
    where += '(I.controlowner=' + req.body.riskownerid + ' or I.control_owner_2=' + req.body.riskownerid + ' or I.control_owner_3=' + req.body.riskownerid + ' or I.control_owner_4=' + req.body.riskownerid + ' or I.control_owner_5=' + req.body.riskownerid + ')  AND '
    wherecontrols += '(I.controlowner=' + req.body.riskownerid + ' or I.control_owner_2=' + req.body.riskownerid + ' or I.control_owner_3=' + req.body.riskownerid + ' or I.control_owner_4=' + req.body.riskownerid + ' or I.control_owner_5=' + req.body.riskownerid + ')  AND '
  }
  for (var p in req.body.selectmappingelems) {
    if (req.body.selectmappingelems[p].selectedfilter != undefined) {
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controltype') {
        global.dynamicfilterscontrol.push(req.body.selectmappingelems[p].tabledetails)
        where += 'L.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
        wherecontrols += 'L.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controlfrequency') {
        global.dynamicfilterscontrol.push(req.body.selectmappingelems[p].tabledetails)
        where += 'K.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
        wherecontrols += 'K.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'Controlassessmentfrequency') {
        global.dynamicfilterscontrol.push(req.body.selectmappingelems[p].tabledetails)
        where += 'M.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
        wherecontrols += 'M.reference_id=' + req.body.selectmappingelems[p].selectedfilter.id + ' AND '
      }
      if (req.body.selectmappingelems[p].tabledetails.tbname === 'control_owner') {
        where += '(I.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_2=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_3=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_4=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_5=' + req.body.selectmappingelems[p].selectedfilter.id + ')  AND '
        wherecontrols += '(I.controlowner=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_2=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_3=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_4=' + req.body.selectmappingelems[p].selectedfilter.id + ' or I.control_owner_5=' + req.body.selectmappingelems[p].selectedfilter.id + ')  AND '
      }
    }
  }
  var whereCon = where.slice(0, -4)
  return cb(whereCon, wherecontrols)
}
function selectControleFilter2 (req, res) {
  var where = ''
  var where2 = ''
  var wheretype = ''
  var wheretype2 = ''
  var wherecondition2 = ''

  global.dynamicfilterscontrol = []
  where += 'D.org_id=' + req.body.orgid + ' AND '
  where2 += "(O.rolestatus IS NULL or O.rolestatus='true' or O.rolestatus='')and (H.referenceno is not null) AND"
  wherecondition2 += 'H.org_id=' + req.body.orgid + ' '
  wheretype += "(OC.type IS NULL or OC.type='ermcontrol') AND"
  wheretype2 += "(OC.type='cccontrol') AND"

  controlCheckingFun(req, res, where, function (whereCon, wherecontrols) {
    global.controlreportdetails = null
    global.wordcontrolreportdetails = null
    global.pdfcontrolreport = null
    sql.connect(database).then(function () {
      var request = new sql.Request()
      var question2 = new sql.Request()
      request.query('SELECT DISTINCT D.riskreferenceno [Risk Reference No],' +
      'O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
      ',  P.lastname) as [Risk Owner],O.archive,' +
      'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
      ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
      'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Proactive'" +
      ' as Type,I.linkwith_control_status,' + "'ermcontrol'" + ' as type,H.archived_control from Organisationrisks D INNER JOIN ' +
      'Organisationrisksdescription O on O.org_risk_id=D.id inner join Org_driver_controls OC on ' +
      'OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
      'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
      ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
      ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      'LEFT JOIN Users P on P.id=A.riskowner Where ' + wheretype + ' ' + where2 + ' ' + whereCon +
      ' UNION SELECT DISTINCT D.riskreferenceno [Risk Reference No],O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
      ',  P.lastname) as [Risk Owner],O.archive,H.referenceno ' +
      '[Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as ' +
      '[Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],K.name [Control Frequency],' +
      'L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Reactive'" + ' as Type,I.linkwith_control_status,' + "'ermcontrol'" + ' as type,H.archived_control from ' +
      'Organisationrisks D INNER JOIN Organisationrisksdescription O on ' +
      'O.org_risk_id=D.id inner join Org_consequence_controls OC on OC.org_risk_id=D.id INNER JOIN ' +
      'Organisationcontrols H ON OC.control_id = H.id INNER JOIN Organisationcontrolsdescription I ON ' +
      'H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN Controlobjectivesdescription J ON ' +
      'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency ' +
      'LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      'LEFT JOIN Users P on P.id=A.riskowner Where ' + wheretype + ' ' + where2 + ' ' +
      whereCon +
      ' UNION SELECT DISTINCT D.riskreferenceno [Risk Reference No],' +
      'O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
      ',  P.lastname) as [Risk Owner],O.archive,' +
      'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
      ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
      'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Proactive'" +
      ' as Type,I.linkwith_control_status,' + "'cccontrol'" + ' as type,H.archived_control from Organisationrisks D INNER JOIN ' +
      'Organisationrisksdescription O on O.org_risk_id=D.id inner join Org_driver_controls OC on ' +
      'OC.org_risk_id=D.id INNER JOIN CM_Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
      'CM_Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
      ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
      ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      'LEFT JOIN Users P on P.id=A.riskowner Where ' + wheretype2 + ' ' + where2 + '   ' + whereCon +
      ' UNION SELECT DISTINCT D.riskreferenceno [Risk Reference No],O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
      ',  P.lastname) as [Risk Owner],O.archive,H.referenceno ' +
      '[Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as ' +
      '[Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],K.name [Control Frequency],' +
      'L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Reactive'" + ' as Type,I.linkwith_control_status,' + "'cccontrol'" + ' as type,H.archived_control from ' +
      'Organisationrisks D INNER JOIN Organisationrisksdescription O on ' +
      'O.org_risk_id=D.id inner join Org_consequence_controls OC on OC.org_risk_id=D.id INNER JOIN ' +
      'CM_Organisationcontrols H ON OC.control_id = H.id INNER JOIN CM_Organisationcontrolsdescription I ON ' +
      'H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN Controlobjectivesdescription J ON ' +
      'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency ' +
      'LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      'LEFT JOIN Users P on P.id=A.riskowner Where ' + wheretype2 + ' ' + where2 + ' ' +
      whereCon +
      'union SELECT DISTINCT ' + "'_'" + ' [Risk Reference No],' +
      '' + "'_'" + ' as [Risk Title],' + "'_'" + ' as [Risk Owner],' + "'_'" + ' as archive,' +
      'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
      ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
      'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'_'" +
      ' as Type,I.linkwith_control_status,' + "'ermcontrol'" + ' as type,H.archived_control from ' +
      'Organisationcontrols H INNER JOIN ' +
      'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
      ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
      ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      ' Where ' + wherecontrols + ' H.id not in (select distinct  control_id from Org_driver_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id and A.type=' + "'ermcontrol'" + ' where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and  control_id in (select id from Organisationcontrols where org_id=' + req.body.orgid + ') union select distinct  control_id from Org_consequence_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id and A.type=' + "'ermcontrol'" + ' where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and control_id in (select id from Organisationcontrols where org_id=' + req.body.orgid + ')) and  H.org_id=' + req.body.orgid + ' and H.referenceno is not null ' +
      'union SELECT DISTINCT ' + "'_'" + ' [Risk Reference No],' +
      '' + "'_'" + ' as [Risk Title],' + "'_'" + ' as [Risk Owner],' + "'_'" + ' as archive,' +
      'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
      ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
      ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
      ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
      ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
      ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
      'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'_'" +
      ' as Type,I.linkwith_control_status,' + "'cccontrol'" + ' as type,H.archived_control from ' +
      'CM_Organisationcontrols H INNER JOIN ' +
      'CM_Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
      ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
      ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
      'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
      ' Where ' + wherecontrols + ' H.id not in (select distinct  control_id from Org_driver_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id and A.type=' + "'cccontrol'" + ' where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and  control_id in (select id from CM_Organisationcontrols where org_id=' + req.body.orgid + ') union select distinct  control_id from Org_consequence_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id and A.type=' + "'cccontrol'" + ' where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and control_id in (select id from CM_Organisationcontrols where org_id=' + req.body.orgid + ')) and  H.org_id=' + req.body.orgid + ' and H.referenceno is not null'
      ).then(function (recordset) {
        if (recordset) {
          question2.query('select * from (SELECT  H.id,C.id as controlassessment_id,H.referenceno,convert(nvarchar(10),' +
          'V.startson,103) as startson, question Question,' +
          'CONCAT(P.firstname ,' + "' '" + ',  P.lastname) as [Assignment],O.response,F.name,' + "'ermcontrol'" + ' as type,F.identifier,' +
          'N.questioncreateddate,row_number() over(partition by H.id,C.id order by questioncreateddate desc) as rn' +
          ' from Organisationcontrols H INNER JOIN Organisationcontrolsdescription I ON H.id=I.control_id ' +
          'INNER JOIN Controlassessment C ON H.id=C.control_id LEFT JOIN Users P ON C.assignedto=P.id' +
          '  LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Controlobjectivesdescription J ON ' +
          'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on ' +
          'K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype' +
          ' LEFT JOIN Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency' +
          ' LEFT JOIN Controlassessmentschedule V ON V.controlassessmentid=C.id ' +
          'LEFT JOIN Controlassessmentscheduleanswers N ON N.controlassessment_id=C.id LEFT JOIN ' +
          'Controlassessmentrating O ON O.id=N.responseid LEFT JOIN Controlratingdescription F ON ' +
          'O.rating=F.reference_id  Where ' + wherecondition2 + ' UNION SELECT  H.id,C.id as controlassessment_id,H.referenceno,convert(nvarchar(10),' +
          'V.startson,103) as startson, question Question,' +
          'CONCAT(P.firstname ,' + "' '" + ',  P.lastname) as [Assignment],O.response,F.name,' + "'cccontrol'" + ' as type,F.identifier,' +
          'N.questioncreateddate,row_number() over(partition by H.id,C.id order by questioncreateddate desc) as rn' +
          ' from CM_Organisationcontrols H INNER JOIN CM_Organisationcontrolsdescription I ON H.id=I.control_id ' +
          'INNER JOIN CM_Controlassessment C ON H.id=C.control_id LEFT JOIN Users P ON C.assignedto=P.id' +
          '  LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Controlobjectivesdescription J ON ' +
          'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on ' +
          'K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype' +
          ' LEFT JOIN Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency' +
          ' LEFT JOIN Controlassessmentschedule V ON V.controlassessmentid=C.id ' +
          'LEFT JOIN CM_Controlassessmentscheduleanswers N ON N.controlassessment_id=C.id LEFT JOIN ' +
          'CM_Controlassessmentrating O ON O.id=N.responseid LEFT JOIN Controlratingdescription F ON ' +
          'O.rating=F.reference_id  Where ' + wherecondition2 + ') as T where rn = 1  order by id,controlassessment_id,' +
          'questioncreateddate DESC').then(function (question) {
            ControleFilterFun(req, res, recordset, question, 'ermcc')
          })
        } else {
          res.json([{ error: 'Record Not found' }])
        }
      }).catch(function (err) {
        res.json([{ error: 'Db Not Found' }])
      })
    }).catch(function (err) {
      console.log(err)
    })
  })
}
function selectControleFilter (req, res) {
  if (req.body.module === 'ermcc') {
    selectControleFilter2(req, res)
  } else {
    var where = ''
    var where2 = ''
    var wherecondition2 = ''
    global.dynamicfilterscontrol = []
    wherecondition2 += 'H.org_id=' + req.body.orgid + ' '
    where += 'D.org_id=' + req.body.orgid + ' AND '
    where2 += "(O.rolestatus IS NULL or O.rolestatus='true' or O.rolestatus='')and (H.referenceno is not null) AND"
    controlCheckingFun(req, res, where, function (whereCon, wherecontrols) {
      global.controlreportdetails = null
      global.wordcontrolreportdetails = null
      global.pdfcontrolreport = null
      sql.connect(database).then(function () {
        var request = new sql.Request()
        var question2 = new sql.Request()
        request.query('SELECT DISTINCT D.riskreferenceno [Risk Reference No],' +
        'O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
        ',  P.lastname) as [Risk Owner],O.archive,' +
        'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
        ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
        ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
        ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
        ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
        ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
        'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Proactive'" +
        ' as Type,I.linkwith_control_status from Organisationrisks D  INNER JOIN ' +
        'Organisationrisksdescription O on O.org_risk_id=D.id inner join Org_driver_controls OC on ' +
        'OC.org_risk_id=D.id INNER JOIN Organisationcontrols H ON OC.control_id = H.id INNER JOIN ' +
        'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id  LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
        ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
        ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
        'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
        'LEFT JOIN Users P on P.id=A.riskowner Where ' + where2 + '   ' + whereCon +
        ' UNION SELECT DISTINCT D.riskreferenceno [Risk Reference No],O.title as [Risk Title],CONCAT(P.firstname ,' + "' '" +
        ',  P.lastname) as [Risk Owner],O.archive,H.referenceno ' +
        '[Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" + ',  E.lastname) as ' +
        '[Control Owner],CONCAT(Q.firstname ,' + "' '" +
        ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
        ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
        ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
        ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],K.name [Control Frequency],' +
        'L.name [Control Type],M.name as [Control Assessment Frequency],' + "'Reactive'" + ' as Type,I.linkwith_control_status from ' +
        'Organisationrisks D INNER JOIN Organisationrisksdescription O on ' +
        'O.org_risk_id=D.id inner join Org_consequence_controls OC on OC.org_risk_id=D.id INNER JOIN ' +
        'Organisationcontrols H ON OC.control_id = H.id INNER JOIN Organisationcontrolsdescription I ON ' +
        'H.id=I.control_id LEFT JOIN Managerisks A ON A.org_risk_id=D.id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN Controlobjectivesdescription J ON ' +
        'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency ' +
        'LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
        'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
        'LEFT JOIN Users P on P.id=A.riskowner Where ' + where2 + ' ' +
        whereCon +
        'union SELECT DISTINCT ' + "'_'" + ' [Risk Reference No],' +
        '' + "'_'" + ' as [Risk Title],' + "'_'" + ' as [Risk Owner],' + "'_'" + ' as archive,' +
        'H.referenceno [Control Reference No],I.title [Control Title],CONCAT(E.firstname ,' + "' '" +
        ',  E.lastname) as [Control Owner],CONCAT(Q.firstname ,' + "' '" +
        ',  Q.lastname) as [Control Owner 2],CONCAT(R.firstname ,' + "' '" +
        ',  R.lastname) as [Control Owner 3],CONCAT(S.firstname ,' + "' '" +
        ',  S.lastname) as [Control Owner 4],CONCAT(T.firstname ,' + "' '" +
        ',  T.lastname) as [Control Owner 5],I.description [Control Description],J.name [Control Objectives],' +
        'K.name [Control Frequency],L.name [Control Type],M.name as [Control Assessment Frequency],' + "'_'" +
        ' as Type,I.linkwith_control_status from ' +
        'Organisationcontrols H INNER JOIN ' +
        'Organisationcontrolsdescription I ON H.id=I.control_id LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Users Q ON I.control_owner_2=Q.id LEFT JOIN Users R ON I.control_owner_3=R.id LEFT JOIN Users S ON I.control_owner_4=S.id LEFT JOIN Users T ON I.control_owner_5=T.id LEFT JOIN' +
        ' Controlobjectivesdescription J ON J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on' +
        ' K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
        'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency ' +
        ' Where ' + wherecontrols + ' H.id not in (select distinct  control_id from Org_driver_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and  control_id in (select id from Organisationcontrols where org_id=' + req.body.orgid + ') union select distinct  control_id from Org_consequence_controls A inner join Organisationrisksdescription B on A.org_risk_id=B.org_risk_id where  (B.rolestatus IS NULL or B.rolestatus=' + "'true'" + ' or B.rolestatus=' + "''" + ') and control_id in (select id from Organisationcontrols where org_id=' + req.body.orgid + ')) and  H.org_id=' + req.body.orgid + ' and H.referenceno is not null'

        ).then(function (recordset) {
          if (recordset) {
            question2.query('select * from (SELECT  H.id,C.id as controlassessment_id,H.referenceno,convert(nvarchar(10),' +
            'V.startson,103) as startson, N.question_added Question,' +
            'CONCAT(P.firstname ,' + "' '" + ',  P.lastname) as [Assignment],O.response,F.name,F.identifier,' +
            'N.questioncreateddate,row_number() over(partition by H.id,C.id order by questioncreateddate desc) as rn' +
            ' from  Organisationcontrols H INNER JOIN Organisationcontrolsdescription I ON H.id=I.control_id ' +
            'INNER JOIN Controlassessment C ON H.id=C.control_id LEFT JOIN Users P ON C.assignedto=P.id' +
            '  LEFT JOIN Users E ON I.controlowner=E.id LEFT JOIN Controlobjectivesdescription J ON ' +
            'J.reference_id=I.objective_id LEFT JOIN Controlfrequencydescription K on ' +
            'K.reference_id=I.frequency LEFT JOIN Controltypedescription L on L.reference_id=I.controltype' +
            ' LEFT JOIN Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency' +
            ' LEFT JOIN Controlassessmentschedule V ON V.controlassessmentid=C.id ' +
            'LEFT JOIN Controlassessmentscheduleanswers N ON N.controlassessment_id=C.id LEFT JOIN ' +
            'Controlassessmentrating O ON O.id=N.responseid LEFT JOIN Controlratingdescription F ON ' +
            'O.rating=F.reference_id  Where ' + wherecondition2 + ' UNION SELECT  H.id,C.id as controlassessment_id,H.referenceno,' +
            'convert(nvarchar(10),V.startson,103) as startson,N.question_added Question,CONCAT(P.firstname ,' + "' '" +
            ',  P.lastname) as [Assignment],O.response,F.name,F.identifier,N.questioncreateddate,' +
            'row_number() over(partition by H.id,C.id order by questioncreateddate desc) as rn from  CM_Organisationcontrols H INNER JOIN CM_Organisationcontrolsdescription I ON H.id=I.control_id ' +
            'INNER JOIN Controlassessment C ON ' +
            'H.id=C.control_id LEFT JOIN Users P ON C.assignedto=P.id  LEFT JOIN Users E ON ' +
            'I.controlowner=E.id LEFT JOIN Controlobjectivesdescription J ON J.reference_id=I.objective_id ' +
            'LEFT JOIN Controlfrequencydescription K on K.reference_id=I.frequency LEFT JOIN ' +
            'Controltypedescription L on L.reference_id=I.controltype LEFT JOIN ' +
            'Controlassessmentfrequencydescription M on M.reference_id=I.controlassessmentfrequency' +
            ' LEFT JOIN Controlassessmentschedule V ON V.controlassessmentid=C.id LEFT JOIN ' +
            'Controlassessmentscheduleanswers N ON N.controlassessment_id=C.id LEFT JOIN ' +
            'Controlassessmentrating O ON O.id=N.responseid LEFT JOIN Controlratingdescription F ON ' +
            'O.rating=F.reference_id  Where ' + wherecondition2 + ') as T where rn = 1  order by id,controlassessment_id,' +
            'questioncreateddate DESC').then(function (question) {
              ControleFilterFun(req, res, recordset, question, 'erm')
            })
          } else {
            res.json([{ error: 'Record Not found' }])
          }
        }).catch(function (err) {
          res.json([{ error: 'Db Not Found' }])
        })
      }).catch(function (err) {
        console.log(err)
      })
    })
  }
}
function ControleFilterFun (req, res, recordset, question, pageType) {
  var recordsetwithstatus = []
  for (var j in recordset) {
    if (recordset[j].archive === 'true') {
      recordset[j]['Archived Risk'] = 'Yes'
    } else {
      recordset[j]['Archived Risk'] = 'No'
    }
    if (pageType === 'ermcc') {
      if (recordset[j].archived_control === 'true') {
        recordset[j]['Archived Control'] = 'Yes'
      } else {
        recordset[j]['Archived Control'] = 'No'
      }
    }
    var questiondetails = []
    var m = 0
    for (var i in question) {
      var flag = false
      if (pageType === 'ermcc') {
        if (question[i].referenceno === recordset[j]['Control Reference No'] && question[i].type === recordset[j].type) {
          m = m + 1
          recordset[j]['Question ' + (m)] = question[i].Question
          recordset[j]['Assignment ' + (m)] = question[i].Assignment
          recordset[j]['Startson Date ' + (m)] = question[i].startson
          recordset[j]['Answer ' + (m)] = question[i].response
          recordset[j]['Rating ' + (m)] = question[i].name
          if (question[i].identifier) {
            questiondetails.push(question[i].identifier)
          } else {
            if (question[i].questioncreateddate) {
              questiondetails.push('fail')
              recordset[j]['Rating ' + (m)] = 'Fail'
            } else {
              questiondetails.push('')
            }
          }
        }
      } else {
        if (question[i].referenceno === recordset[j]['Control Reference No']) {
          m = m + 1
          recordset[j]['Question ' + (m)] = question[i].Question
          recordset[j]['Assignment ' + (m)] = question[i].Assignment
          recordset[j]['Startson Date ' + (m)] = question[i].startson
          recordset[j]['Answer ' + (m)] = question[i].response
          recordset[j]['Rating ' + (m)] = question[i].name
          if (question[i].identifier) {
            questiondetails.push(question[i].identifier)
          } else {
            if (question[i].questioncreateddate) {
              questiondetails.push('fail')
              recordset[j]['Rating ' + (m)] = 'Fail'
            } else {
              questiondetails.push('')
            }
          }
        }
      }
    }
    flag = false
    for (var p in questiondetails) {
      if (questiondetails[p] === 'minor_fail' || questiondetails[p] === 'major_fail' || questiondetails[p] === 'fail') {
        recordset[j].Status = 'Failed'
        break
      } else {
        if (questiondetails[p] === 'pass') {
          recordset[j].Status = 'Passed'
        } else {
          flag = true
        }
      }
    }
    if (flag === true && recordset[j].Status !== 'Failed') {
      recordset[j].Status = 'Pending'
    }
    if (recordset[j].linkwith_control_status === 'minor_fail' || recordset[j].linkwith_control_status === 'major_fail' || recordset[j].linkwith_control_status === 'fail') {
      recordset[j].linkwith_control_status = 'Failed'
    } else if (recordset[j].linkwith_control_status === 'pass') {
      recordset[j].linkwith_control_status = 'Passed'
    }
    if (recordset[j].Status === 'Passed') {
      if (recordset[j].linkwith_control_status) {
        recordset[j].Status = recordset[j].linkwith_control_status
      }
    } else if (recordset[j].Status === 'Pending' && recordset[j].linkwith_control_status === 'Failed') {
      recordset[j].Status = 'Failed'
    } else if (!recordset[j].Status) {
      if (pageType === 'ermcc') {
        recordset[j].Status = recordset[j].linkwith_control_status
      } else {
        if (recordset[j].linkwith_control_status) {
          recordset[j].Status = recordset[j].linkwith_control_status
        }
      }
    }
    var statusselected = false
    for (p in req.body.selectmappingelems) {
      if (req.body.selectmappingelems[p].selectedfilter != undefined) {
        if (req.body.selectmappingelems[p].tabledetails.tbname === 'status') {
          statusselected = true
          if (req.body.selectmappingelems[p].selectedfilter.id === recordset[j].Status) {
            recordsetwithstatus.push(recordset[j])
          }
        }
      }
    }
  }
  if (statusselected === true) {
    recordset = recordsetwithstatus
  }
  for (i = 0; i < recordset.length; i++) {
    for (var index in recordset[i]) {
      if (recordset[i][index] == null) {
        recordset[i][index] = '_'
      }
    }
  }
  var recordsetarchived = []
  if (pageType === 'ermcc') {
    for (p in recordset) {
      if (req.body.archivedrisk === true) {
        if (recordset[p].archive === 'true') {
          recordsetarchived.push(recordset[p])
        }
      }
      if (req.body.archivedcontrol === true) {
        if (recordset[p].archived_control === 'true') {
          recordsetarchived.push(recordset[p])
        }
      }
      delete recordset[p].linkwith_control_status
      delete recordset[p].archive
      delete recordset[p].archived_control
    }
    if (req.body.archivedrisk === true || req.body.archivedcontrol === true) {
      recordset = recordsetarchived
    }
  } else {
    for (p in recordset) {
      if (req.body.archivedrisk === true) {
        if (recordset[p].archive === 'true') {
          recordsetarchived.push(recordset[p])
        }
      }
      delete recordset[p].linkwith_control_status
      delete recordset[p].archive
    }
    if (req.body.archivedrisk === true) {
      recordset = recordsetarchived
    }
  }
  if (req.body.template.id === 'document') {
    global.wordcontrolreportdetails = recordset
  } else if (req.body.template.id === 'pdf') {
    global.pdfcontrolreport = recordset
  } else {
    global.controlreportdetails = recordset
  }

  res.send(recordset)
}

function Organisationcolorcodekey (req, res, cb) {
  var Organisationcolorcode = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(Organisationcolorcode)
    }
  })
  request.on('row', function (columns) {
    Organisationcolorcode.push(new Filter.Organisationcolorcodekey(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Organisationcolorcodekey')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function riskStatusTolerance (req, res, cb) {
  var riskStatus = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(riskStatus)
    }
  })
  request.on('row', function (columns) {
    riskStatus.push(new Filter.risk_status_tolerance(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risk_status_tolerance')
  request.addParameter('appetiteby', TYPES.VarChar, req.session.appetiteby)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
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
    tabledetails2.push(new Filter.Updateriskmaptable(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updateriskmaptable')
  request.addParameter('id', TYPES.VarChar, req.query.orgid)
  dbConnector.callProcedure(request)
}
function selectupdateorg (req, res, cb) {
  updatedetails(req, res, 'Impacttable', function (impacttable) {
    updatedetails(req, res, 'Likelihoodtable', function (likelihoodtable) {
      return cb([{ impacttable: impacttable, likelihoodtable: likelihoodtable }])
    })
  })
}
function updatedetails (req, res, tablename, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Filter.updatetabledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatetabledetails')
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('TableNamesecond', TYPES.VarChar, tablename + 'description')
  request.addParameter('id', TYPES.VarChar, global.orgidheatmap)
  dbConnector.callProcedure(request)
}
function download (req, res) {
  if (global.reportdetails) {
    if (global.reportdetails == '') {
      global.reportdetails = [{ 'No items to display': '' }]
    }

    var keys = []
    for (var i in global.reportdetails) {
      for (var k in global.reportdetails[i]) {
        if (keys.includes(k) === false) {
          keys.push(k)
        }
      }
    }
    var xls = json2xls(global.reportdetails, {
      fields: keys
    })
    var filePath = 'uploads/Organisation_Report.xlsx'
    fs.writeFileSync(filePath, xls, 'binary')
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename=Organisation_Report.xlsx;'
    })
    var readStream = fs.createReadStream(filePath)
    readStream.pipe(res)
    fs.unlink(filePath, function (error) {
      if (error) {
        throw error
      }
      console.log('Deleted organisationreport')
    })
  }
  if (global.worddocument) {
    var reportdetails = global.worddocument
    var docx = officegen('docx')
    docx.setDocSubject('Organisation Report')
    docx.setDocKeywords('keywords')
    docx.setDescription('test description')
    var headings = ['Risk Reference No.', 'Risk Title', 'Risk Owner', 'Consequence', 'Risk Drivers',
      'Reactive Controls', 'Proactive Controls']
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
      table[value].push({ val: reportdetails[i]['Risk Reference No'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Risk Title'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Risk Owner'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].Consequence, opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].RiskDriver, opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].ReactiveControltitle, opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].ProactiveControltitle, opts: { color: '000000', sz: 16 } })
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
      'Content-disposition': 'attachment; filename=organisationreport.docx'
    })
    docx.generate(res)
  }
  if (global.pdfdoc) {
    var htmlcode = '<!DOCTYPE html><html><body>'
    htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
    '<h4>Organisation Report</h4></span>'
    tabledetails(req, res, function (responsedetails) {
      var tabledetails3 = responsedetails
      selectupdateorg(req, res, function (response) {
        var riskmap = []

        if (response[0].likelihoodtable != '') {
          for (i = 0; i < response[0].likelihoodtable.length; i++) {
            this['optionlist' + (i + 1)] = response[0].likelihoodtable[i].level
          }
        }
        if (response[0].impacttable != '') {
          for (i = 0; i < response[0].impacttable.length; i++) {
            this['impactoptionlist' + (i + 1)] = response[0].impacttable[i].level
          }
        }
        for (i = 5; i > 0; i--) {
          riskmap.push({
            elements: [
              { color: 'F2F2F2', axisvalue: this['impactoptionlist' + i], width: '27px' },
              { color: '#ffffff', xaxis: optionlist1, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
              { color: '#ffffff', xaxis: optionlist2, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
              { color: '#ffffff', xaxis: optionlist3, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
              { color: '#ffffff', xaxis: optionlist4, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
              { color: '#ffffff', xaxis: optionlist5, yaxis: this['impactoptionlist' + i], riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' }
            ]
          })
        }
        k = 5
        if (tabledetails3[0]) {
          for (i = 1; i <= 5; i++) {
            var row = 'row' + k
            riskmap[i - 1].array2 = tabledetails3[0][row]
            var row1 = (tabledetails3[0][row]).split(',')
            var m = 1
            for (j in row1) {
              riskmap[i - 1].elements[m].color = row1[j]
              m = m + 1
            }
            k = k - 1
          }
        }
        var tabledetails2 = false
        for (m in global.pdfdoc) {
          for (i in riskmap) {
            for (k in riskmap[i].elements) {
              if ((riskmap[i].elements[k].yaxis === global.pdfdoc[m]['Resultant Impact Score']) && (riskmap[i].elements[k].xaxis === global.pdfdoc[m]['Resultant Likelihood Score'])) {
                if (!riskmap[i].elements[k].axisvalue) {
                  riskmap[i].elements[k].riskresultant.push({ keyvalue: (global.pdfdoc.indexOf(global.pdfdoc[m]) + 1) })
                  tabledetails2 = true
                }
              }
              if ((riskmap[i].elements[k].yaxis === global.pdfdoc[m]['Inherent Impact Score']) && (riskmap[i].elements[k].xaxis === global.pdfdoc[m]['Inherent Likelihood Score'])) {
                if (!riskmap[i].elements[k].axisvalue) {
                  riskmap[i].elements[k].riskidinherent.push({ keyvalue: (global.pdfdoc.indexOf(global.pdfdoc[m]) + 1) })
                  tabledetails2 = true
                }
              }
              if ((riskmap[i].elements[k].yaxis === global.pdfdoc[m]['Residual Impact Score']) && (riskmap[i].elements[k].xaxis === global.pdfdoc[m]['Residual Likelihood Score'])) {
                if (!riskmap[i].elements[k].axisvalue) {
                  riskmap[i].elements[k].riskidresidual.push({ keyvalue: (global.pdfdoc.indexOf(global.pdfdoc[m]) + 1) })
                  tabledetails2 = true
                }
              }
            }
          }
        }
        if (tabledetails2 === true) {
          htmlcode += "<table style='text-align: center;padding:5px;font-size:8px;" +
          "border-spacing: 0;border-collapse: collapse;margin:25px 0px 0px 15%;'>"
          htmlcode += '<tr class="vertical-text" >'
          htmlcode += '<td rowspan="6" style="border:none;width:10px;padding:0px" > ' +
          '<div  style=" -webkit-transform: scale(1) rotate(-90deg) translate(0px, 0px);-webkit-transform-origin: 0% 0 0;width:10px">Impact </div></td>'
          htmlcode += '</tr>'
          riskmap.forEach(function (riskmap2) {
            htmlcode += '<tr>'
            riskmap2.elements.forEach(function (elements2) {
              htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
              elements2.yaxis + '"    style="background-color:#' + elements2.color +
              ';border:' + elements2.border + ';height:54px;width:' + elements2.width + '">'
              if (elements2.axisvalue) {
                htmlcode += '' + elements2.axisvalue + ''
              }
              htmlcode += '<div class="tooltip"  style="height: 43px;display: inline-block;overflow: hidden;' +
              'vertical-align: middle;" > '
              if (elements2.riskresultant) {
                elements2.riskresultant.forEach(function (riskresultant) {
                  htmlcode += '<div  class="" style="border: 1px solid #404040;' +
                  'border-radius: 3px;color: transparent;display: inline-block;width:15px">'
                  htmlcode += '<i class="fa fa-square fa-lg tdsizeicon" style="width: 12px;' +
                  '  position: relative;top: 4px;"  >'
                  htmlcode += '<span class="riskid3 rr_1" style="color: #404040;' +
                  'display: inline; font-size: 9px;font-weight: bold;' +
                  'position: relative;top: -4px;">' + riskresultant.keyvalue + '</span>'
                  htmlcode += '</i>'
                  htmlcode += '</div>'
                })
              }
              if (elements2.riskidinherent) {
                elements2.riskidinherent.forEach(function (riskidinherent) {
                  htmlcode += '<div  class="" style="border: 1px solid #404040;' +
                  'border-radius: 50px 7px 7px 7px;color: transparent;display: inline-block;' +
                  'margin-right: 2px;text-align: center;width:15px">'
                  htmlcode += '<i class="fa fa-play fa-2x tdsizeicon" style="width: 12px;' +
                  '  position: relative;top: 4px;"  >'
                  htmlcode += '<span class="riskid3 rr_1" style="color: #404040;' +
                  'display: inline; font-size: 9px;font-weight: bold;position: relative;top: -4px;" >' +
                            riskidinherent.keyvalue + '</span>'
                  htmlcode += '</i>'
                  htmlcode += '</div>'
                })
              }
              if (elements2.riskidresidual) {
                elements2.riskidresidual.forEach(function (riskidresidual) {
                  htmlcode += '<div  class="" style="border: 1px solid #404040;border-radius: 50%;color: transparent;' +
                  'display: inline-block;margin-left: 2px;padding-left: 2px;padding-top: 2px;;width:12px">'
                  htmlcode += '<i class="fa fa-circle fa-lg tdsizeicon" style="width: 12px;' +
                  '  position: relative;top: 4px;"  >'
                  htmlcode += '<span class="riskid3 rr_1" style="color: #404040;display: inline;' +
                  ' font-size: 9px;font-weight: bold;position: relative;top: -4px;left:-2px" >' +
                  riskidresidual.keyvalue + '</span>'
                  htmlcode += '</i>'
                  htmlcode += '</div>'
                })
              }
              htmlcode += '</div>'

              htmlcode += '</td>'
            })
            htmlcode += '</tr>'
          })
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
          htmlcode += '<td colspan="5" style="text-align: center;border: none;padding: 0;">Likelihood</td>'
          htmlcode += '</tr>'
          htmlcode += '</table>'

          req.body.orgid = req.query.orgid
          Organisationcolorcodekey(req, res, function (response3) {
            response3.forEach(function (response2) {
              htmlcode += '<div style="margin-left:70%">'
              htmlcode += '<div style="height:10px;width:10px;background-color:#' + response2.color_code + ';display: inline;float:left;margin-right:5px"></div>'

              htmlcode += '<div style="font-size:10px;">' + response2.keyvalue + '</div>'
              htmlcode += '</div>'
            })
            htmlcode2(req, res, htmlcode)
          })
        } else {
          htmlcode2(req, res, htmlcode)
        }
      })
    })
  }
}

function htmlcode2 (req, res, htmlcode) {
  var k
  var j
  htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
  "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;'>"
  htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
  var headings = ['Risk Reference No.', 'Risk Title', 'Risk Owner', 'Consequence', 'Risk Drivers',
    'Reactive Controls', 'Proactive Controls']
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
      if (data.Consequence == null) {
        data.Consequence = ''
      }
      if (data.RiskDriver == null) {
        data.RiskDriver = ''
      }
      if (data.ReactiveControltitle == null) {
        data.ReactiveControltitle = ''
      }
      if (data.ProactiveControltitle == null) {
        data.ProactiveControltitle = ''
      }
      if (data.Department_Function == null) {
        data.Department_Function = ''
      }
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;'>" + (i + 1) + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data['Risk Reference No'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data['Risk Title'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data['Risk Owner'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data.Consequence + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data.RiskDriver + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data.ReactiveControltitle + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
      data.ProactiveControltitle + '</td>'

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
  pdf.create(htmlcode, options).toFile('./uploads/organisationreport.pdf', function (err, pdf2) {
    if (err) {
      throw err
    } else {
      var data = fs.readFileSync('./uploads/organisationreport.pdf')
      res.contentType('application/pdf')
      res.send(data)
      fs.unlink('./uploads/organisationreport.pdf', function (error) {
        if (error) {
          throw error
        }
        console.log('Deleted html report')
      })
    }
  })
}
function riskdownload (req, res) {
  if (global.riskdownloaddetails) {
    if (global.riskdownloaddetails == '') {
      global.riskdownloaddetails = [{ 'No items to display': '' }]
    }
    if (req.query.type === 'ppt') {
      var PptxGenJS = require('pptxgenjs')
      var pptx = new PptxGenJS()

      pptx.defineSlideMaster({
        title: 'MASTER_SLIDE',
        slideNumber: {x: '90%', y: "0%",fontSize:10, color: "404040" }
    });
    
      if(global.riskdownloaddetails[0]['No items to display']===''){
        
        var slide = pptx.addNewSlide('MASTER_SLIDE')
        
        slide.addText('No items to display', {
          y: '5%', w: '90%', fontFace: 'Trebuchet MS', bold: true,isTextBox: true, align: 'center'
        })
        var filePath = 'uploads/Risk_Identification_Report.pptx'
        pptx.writeFile({ fileName: filePath }).then(fileName => {
          res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'Content-Disposition': 'attachment; filename=Risk_Identification_Report.pptx;'
          })
          readStream = fs.createReadStream(filePath)
          readStream.pipe(res)
          fs.unlink(filePath, function (error) {
            if (error) {
              throw error
            }
            console.log('Deleted Incident_Management_Report')
          })
        })
      }
      else{
        var InherentText
        var InherentLikelihoodText
        var residualLikelihoodText
        var residualText
        var con
        

        //global.riskdownloaddetails = [global.riskdownloaddetails[0], global.riskdownloaddetails[1]]
        for (var i in global.riskdownloaddetails) {
          slide = pptx.addNewSlide('MASTER_SLIDE')
         
          slide.addText('Risk Identification Report - ' + global.orgName, {
            y: '5%', w: '90%', fontFace: 'Trebuchet MS', bold: true, underline: true, isTextBox: true, align: 'center', color: 'ED1A3B'
          })
          var rows = []
          var count = 0
          var keysOfReport = Object.keys(global.riskdownloaddetails[i])
          for (var k in keysOfReport) {
            if (global.mappingelem.indexOf(keysOfReport[k]) != -1 && global.riskdownloaddetails[i][keysOfReport[k]] != '_') {
              rows[count] = []
              rows[count].push({ text: keysOfReport[k], options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
                { text: global.riskdownloaddetails[i][keysOfReport[k]], options: { margin: [2, 10, 1, 10] } })
              count = count + 1
            }
          }

          var riskIndicator = ''
          var lowerLimit = ''
          var upperLimit = ''

          for (con = 1; con < 50; con++) {
            if (global.riskdownloaddetails[i]['Key Risk Indicator ' + con]) {
              riskIndicator = riskIndicator + '\n' + con + '. ' + global.riskdownloaddetails[i]['Key Risk Indicator ' + con]
              lowerLimit = lowerLimit + '\n' + con + '. ' + global.riskdownloaddetails[i]['Lower Limit ' + con]
              upperLimit = upperLimit + '\n' + con + '. ' + global.riskdownloaddetails[i]['Upper Limit ' + con]
            } else {
              break
            }
          }

          rows[count] = []
          rows[count].push({ text: 'Key Risk Indicator', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
            { text: riskIndicator, options: { margin: [2, 10, 1, 10] } })
          count = count + 1
          rows[count] = []
          rows[count].push({ text: 'Lower Limit', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
            { text: lowerLimit, options: { margin: [2, 10, 1, 10] } })
          count = count + 1
          rows[count] = []
          rows[count].push({ text: 'Upper Limit', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
            { text: upperLimit, options: { margin: [2, 10, 1, 10] } })
          let arrBorder1 = [
            {},
            { color: "FFFFFF"},
            {},
            {color: "FFFFFF"},
          ];
          count = count + 1
          rows[count] = []
          rows[count].push({ text: '', options: {colspan: 2,border: arrBorder1}}
          
          )
          

          count = count + 1
          rows[count] = []
          rows[count].push({ text: 'Risk Description', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
            { text: global.riskdownloaddetails[i].Description, options: { margin: [2, 10, 1, 10] } })

          var riskConsequences = ''
          for (con = 1; con < 50; con++) {
            if (global.riskdownloaddetails[i]['Consequence ' + con]) {
              if (riskConsequences == '') {
                riskConsequences = riskConsequences + con + '. ' + global.riskdownloaddetails[i]['Consequence ' + con]
              } else {
                riskConsequences = riskConsequences + '\n' + con + '. ' + global.riskdownloaddetails[i]['Consequence ' + con]
              }
            } else {
              break
            }
          }
          count = count + 1
          rows[count] = []
          rows[count].push({ text: 'Consequences', options: { bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' } },
            { text: riskConsequences, options: { margin: [2, 10, 1, 10] } })

          if (rows.length > 0) {
            slide.addTable(rows, { y: '10%', border: { pt: 1 }, align: 'left', fontFace: 'Trebuchet MS', autoPage: true, colW: [3, 6], fontSize: 10, color: '404040' })
          }
          

         
          slide = pptx.addNewSlide('MASTER_SLIDE')
         
          slide.addText('Risk Identification Report - ' + global.orgName, {
            y: '5%', w: '90%', fontFace: 'Trebuchet MS', bold: true, underline: true, isTextBox: true, align: 'center', color: 'ED1A3B'
          })
          var rows2 = []
          rows2[0] = []
          rows2[0].push({
            text: 'Risk Title',
            options: { w: '20%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' }
          },
          { text: global.riskdownloaddetails[i]['Risk Title'], options: { w: '30%' } },
          {
            text: 'Risk Reference No',
            options: { w: '20%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' }
          },
          { text: global.riskdownloaddetails[i]['Risk Reference No'], options: { w: '30%', valign: 'middle', align: 'center' } }
          )
          rows2[1] = []
          rows2[1].push({
            text: 'Description',
            options: { colspan: 1, w: '30%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4', valign: 'middle' }
          },
          { text: global.riskdownloaddetails[i].Description, options: { colspan: 3, w: '70%' } }

          )
         
          var riskDrivers =[];
          var riskDriverscount=0;
          for (con = 1; con < 50; con++) {
            if (global.riskdownloaddetails[i]['Risk Driver ' + con]) { 
              riskDrivers.push(con + '. ' + global.riskdownloaddetails[i]['Risk Driver ' + con]);
              riskDriverscount=riskDriverscount+1;
            } else {
              break
            }
          }
          var controlCount = 1
          
          var controlsArray =[];
          for (con = 1; con < 50; con++) {
            if (global.riskdownloaddetails[i]['Proactive Control Title ' + con]) {
              controlsArray.push(controlCount + '. ' + global.riskdownloaddetails[i]['Proactive Control Title ' + con])
              controlCount = controlCount + 1
            } else {
              break
            }
          }

          for (con = 1; con < 50; con++) {
            if (global.riskdownloaddetails[i]['Reactive Control Title ' + con]) {
              controlsArray.push(controlCount + '. ' + global.riskdownloaddetails[i]['Reactive Control Title ' + con])
              controlCount = controlCount + 1
            } else {
              break
            }
          }

         

          

          rows2[2] = []
          rows2[2].push(
            { text: 'Risk Drivers', options: { bold: true,colspan: 2, w: '50%' } },
            { text: 'Controls Currently in Place:', options: { bold: true,colspan: 2, w: '50%' } }

          )
          var count2=3
          var newCount=controlCount
          if(riskDriverscount>controlCount){
            newCount=riskDriverscount
          }
          for(var t=0;t<(newCount-1);t++){
            rows2[count2] = []
            rows2[count2].push(
              { text: riskDrivers[t], options: { colspan: 2, w: '50%' } },
              { text: controlsArray[t], options: { colspan: 2, w: '50%' } }

            ) 
            count2=count2+1;

          }
          
          for (con = 1; con < 10; con++) {
            if (global.riskdownloaddetails[i]['Risk Treatment ' + con]) {
              
              var treatmentArray = ''
              var timelineArray = ''
              treatmentArray ='Risk Response ' + con + ': ' + global.riskdownloaddetails[i]['Risk Treatment ' + con] + '\n' + 'Risk Treatment Plan ' + con + ': ' + global.riskdownloaddetails[i]['Risk Treatment Plan ' + con]
              if (global.riskdownloaddetails[i]['Time Line ' + con] != '01/01/00') {
                timelineArray ='Target Completion Date ' + con + ':' + global.riskdownloaddetails[i]['Time Line ' + con]
              }
              rows2[count2] = []
              rows2[count2].push({ text: treatmentArray, options: { colspan: 3 } },
                { text: timelineArray, options: { colspan: 1 } })
              count2 = count2 + 1


            } else {
              break
            }
          }
         

          rows2[count2] = []
          rows2[count2].push({
            text: 'Risk Assessment',
            options: { colspan: 1, w: '25%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4' }
          },
          { text: 'Impact', options: { colspan: 1, w: '25%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4' } },
          {
            text: 'Likelihood',
            options: { colspan: 1, w: '25%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4' }
          },
          { text: 'Risk Score', options: { colspan: 1, w: '25%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4' } }
          )
          if (global.riskdownloaddetails[i]['Inherent Impact Score']) {
            InherentText = global.riskdownloaddetails[i].inherentimpactdescriptor + '(' + global.riskdownloaddetails[i]['Inherent Impact Score'] + ')'
          } else {
            InherentText = ''
          }
          if (global.riskdownloaddetails[i]['Inherent Likelihood Score']) {
            InherentLikelihoodText = global.riskdownloaddetails[i].inherentlikelihoodscoredescriptor + '(' + global.riskdownloaddetails[i]['Inherent Likelihood Score'] + ')'
          } else {
            InherentLikelihoodText = ''
          }
          count2 = count2 + 1
          rows2[count2] = []
          rows2[count2].push(
            { text: 'Inherent Risk', options: { w: '25%', bold: true, align: 'center', color: 'FFFFFF', fill: '#2eafa4' } },
            { text: InherentText, options: { w: '25%', align: 'center' } },
            { text: InherentLikelihoodText, options: { w: '25%', align: 'center' } },
            { text: global.riskdownloaddetails[i]['Total Inherent Score'], options: { w: '25%', align: 'center' } }
          )
          

          if (global.riskdownloaddetails[i]['Residual Impact Score']) {
            residualText = global.riskdownloaddetails[i].residualimpactdescriptor + '(' + global.riskdownloaddetails[i]['Residual Impact Score'] + ')'
          } else {
            residualText = ''
          }
          if (global.riskdownloaddetails[i]['Residual Likelihood Score']) {
            residualLikelihoodText = global.riskdownloaddetails[i].residuallikelihoodscoredescriptor + '(' + global.riskdownloaddetails[i]['Residual Likelihood Score'] + ')'
          } else {
            residualLikelihoodText = ''
          }
          count2 = count2 + 1
          rows2[count2] = []
          rows2[count2].push({
            text: 'Residual Risk',
            options: { w: '25%', bold: true, align: 'center', fill: '#2eafa4', color: 'FFFFFF' }
          },
          { text: residualText, options: { w: '25%', align: 'center' } },
          { text: residualLikelihoodText, options: { w: '25%', align: 'center' } },
          { text: global.riskdownloaddetails[i]['Total Residual Score'], options: { w: '25%', align: 'center' } }
          )
          count2 = count2 + 1
          rows2[count2] = []
          rows2[count2].push(
            { text: 'Risk Owner', options: { colspan: 1, w: '30%', fill: '#2eafa4', bold: true, align: 'center', color: 'FFFFFF' } },
            { text: global.riskdownloaddetails[i]['Risk Owner'], options: { colspan: 3, align: 'center' } }

          )
          if (rows2.length > 0) {
            slide.addTable(rows2, { y: '10%', border: { pt: 1 }, align: 'left', fontFace: 'Trebuchet MS', autoPage: true,autoPageCharWeight:0.5,autoPageLineWeight:0.5, fontSize: 10, color: '404040' })
          }
        }

        filePath = 'uploads/Risk_Identification_Report.pptx'
        pptx.writeFile({ fileName: filePath }).then(fileName => {
          res.writeHead(200, {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'Content-Disposition': 'attachment; filename=Risk_Identification_Report.pptx;'
          })
          readStream = fs.createReadStream(filePath)
          readStream.pipe(res)
          fs.unlink(filePath, function (error) {
            if (error) {
              throw error
            }
            console.log('Deleted Incident Management Report')
          })
        })
      }
    } else {
      var keys = []
      for (i in global.riskdownloaddetails) {
        for (k in global.riskdownloaddetails[i]) {
          if (keys.includes(k) === false) {
            keys.push(k)
          }
        }
      }
      var xls = json2xls(global.riskdownloaddetails, {
        fields: keys
      })
      filePath = 'uploads/Risk_Report.xlsx'
      fs.writeFileSync(filePath, xls, 'binary')

      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': 'attachment; filename=Risk_Report.xlsx;'
      })
      var readStream = fs.createReadStream(filePath)
      readStream.pipe(res)
      fs.unlink(filePath, function (error) {
        if (error) {
          throw error
        }
        console.log('Deleted incident report')
      })
    }
  }
  if (global.wordcontroldocument) {
    var reportdetails = global.wordcontroldocument
    var docx = officegen('docx')
    docx.setDocSubject('Risk Report')
    docx.setDocKeywords('keywords')
    docx.setDescription('test description')
    var headings = ['Risk Reference No.', 'Risk Title', 'Risk Owner', 'Consequence', 'Risk Drivers']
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
    for (var j in global.dynamicfiltersrisk) {
      if (global.dynamicfiltersrisk[j].mappingelem) {
        table[0].push({
          val: global.dynamicfiltersrisk[j].mappingelem,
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
      table[value].push({ val: reportdetails[i]['Risk Reference No'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Risk Title'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i]['Risk Owner'], opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].Consequence, opts: { color: '000000', sz: 16 } },
        { val: reportdetails[i].RiskDriver, opts: { color: '000000', sz: 16 } })
      for (j in global.dynamicfiltersrisk) {
        if (global.dynamicfiltersrisk[j].mappingelem) {
          table[value].push({
            val: reportdetails[i][global.dynamicfiltersrisk[j].mappingelem],
            opts: { color: '000000', sz: 16 }
          })
        }
      }
    }
    var tableStyle = {
      tableColWidth: 1470,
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
      'Content-disposition': 'attachment; filename=risk_report.docx'
    })
    docx.generate(res)
  }

  if (global.riskpdfdoc) {
    var m
    tabledetails(req, res, function (response) {
      var htmlcode = '<!DOCTYPE html><html><body>'
      htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
      '<h4>Risk Report</h4></span>'
      var riskmap = []

      for (i = 5; i > 0; i--) {
        riskmap.push({
          elements: [
            { color: 'F2F2F2', axisvalue: i, width: '27px' },
            { color: '#ffffff', xaxis: '1', yaxis: i, riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
            { color: '#ffffff', xaxis: '2', yaxis: i, riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
            { color: '#ffffff', xaxis: '3', yaxis: i, riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
            { color: '#ffffff', xaxis: '4', yaxis: i, riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' },
            { color: '#ffffff', xaxis: '5', yaxis: i, riskidinherent: [], riskidresidual: [], riskresultant: [], width: '60px', border: '5px solid white' }
          ]
        })
      }
      k = 5
      if (response[0]) {
        for (i = 1; i <= 5; i++) {
          var row = 'row' + k
          riskmap[i - 1].array2 = response[0][row]
          var row1 = (response[0][row]).split(',')
          m = 1
          for (j in row1) {
            riskmap[i - 1].elements[m].color = row1[j]
            m = m + 1
          }
          k = k - 1
        }
      }
      var tabledetails2 = false
      for (m in global.riskpdfdoc) {
        for (i in riskmap) {
          for (k in riskmap[i].elements) {
            if ((riskmap[i].elements[k].yaxis === global.riskpdfdoc[m]['Resultant Impact Score']) && (riskmap[i].elements[k].xaxis === global.riskpdfdoc[m]['Resultant Likelihood Score'])) {
              if (!riskmap[i].elements[k].axisvalue) {
                riskmap[i].elements[k].riskresultant.push({ keyvalue: (global.riskpdfdoc.indexOf(global.riskpdfdoc[m]) + 1) })
                tabledetails2 = true
              }
            }
            if ((riskmap[i].elements[k].yaxis === global.riskpdfdoc[m]['Inherent Impact Score']) && (riskmap[i].elements[k].xaxis === global.riskpdfdoc[m]['Inherent Likelihood Score'])) {
              if (!riskmap[i].elements[k].axisvalue) {
                riskmap[i].elements[k].riskidinherent.push({ keyvalue: (global.riskpdfdoc.indexOf(global.riskpdfdoc[m]) + 1) })
                tabledetails2 = true
              }
            }
            if ((riskmap[i].elements[k].yaxis === global.riskpdfdoc[m]['Residual Impact Score']) &&
            (riskmap[i].elements[k].xaxis === global.riskpdfdoc[m]['Residual Likelihood Score'])) {
              if (!riskmap[i].elements[k].axisvalue) {
                riskmap[i].elements[k].riskidresidual.push({ keyvalue: (global.riskpdfdoc.indexOf(global.riskpdfdoc[m]) + 1) })
                tabledetails2 = true
              }
            }
          }
        }
      }
      if (tabledetails2 === true) {
        htmlcode += "<table style='text-align: center;padding:5px;font-size:8px;" +
        "border-spacing: 0;border-collapse: collapse;margin:25px 0px 0px 15%;'>"
        htmlcode += '<tr class="vertical-text">'
        htmlcode += '<td rowspan="6" style="border:none;width:10px;padding:0px" > ' +
        '<div  style=" -webkit-transform: scale(1) rotate(-90deg) translate(0px, 0px);-webkit-transform-origin: 0% 0 0;width:10px">Impact </div></td>'
        htmlcode += '</tr>'
        riskmap.forEach(function (riskmap2) {
          htmlcode += '<tr>'
          riskmap2.elements.forEach(function (elements2) {
            htmlcode += '<td class="tdsize td' + elements2.axisvalue + '" td_val = "' + elements2.xaxis + '' +
            elements2.yaxis + '"    style="background-color:#' + elements2.color + ';border:' + elements2.border + ';height:54px;width:' + elements2.width + '">'
            if (elements2.axisvalue) {
              htmlcode += '' + elements2.axisvalue + ''
            }
            htmlcode += '<div class="tooltip"  style="height: 43px;display: inline-block;overflow: hidden;vertical-align: middle;" > '
            if (elements2.riskresultant) {
              elements2.riskresultant.forEach(function (riskresultant) {
                htmlcode += '<div  class="" style="border: 1px solid #404040;border-radius: 3px;' +
                'color: transparent;display: inline-block;width:15px">'
                htmlcode += '<i class="fa fa-square fa-lg tdsizeicon" style="width: 12px;' +
                '  position: relative;top: 4px;"  >'
                htmlcode += '<span class="riskid3 rr_1" style="color: #404040;display: inline;' +
                ' font-size: 9px;font-weight: bold;position: relative;top: -4px;" >' +
                            riskresultant.keyvalue + '</span>'
                htmlcode += '</i>'
                htmlcode += '</div>'
              })
            }
            if (elements2.riskidinherent) {
              elements2.riskidinherent.forEach(function (riskidinherent) {
                htmlcode += '<div  class="" style="border: 1px solid #404040;border-radius: 50px 7px 7px 7px;' +
                'color: transparent;display: inline-block;margin-right: 2px;text-align: center;width:15px">'
                htmlcode += '<i class="fa fa-play fa-2x tdsizeicon" style="width: 12px;' +
                '  position: relative;top: 4px;"  >'
                htmlcode += '<span class="riskid3 rr_1" style="color: #404040;display: inline;' +
                ' font-size: 9px;' + 'font-weight: bold;position: relative;top: -4px;" >' +
                            riskidinherent.keyvalue + '</span>'
                htmlcode += '</i>'
                htmlcode += '</div>'
              })
            }
            if (elements2.riskidresidual) {
              elements2.riskidresidual.forEach(function (riskidresidual) {
                htmlcode += '<div  class="" style="border: 1px solid #404040;border-radius: 50%;' +
                'color: transparent;display: inline-block;margin-left: 2px;padding-left: 2px;' +
                        'padding-top: 2px;;width:12px">'
                htmlcode += '<i class="fa fa-circle fa-lg tdsizeicon" style="width: 12px;' +
                ' position: relative;top: 4px;"  >'
                htmlcode += '<span class="riskid3 rr_1" style="color: #404040;display: inline;' +
                ' font-size: 9px;font-weight: bold;position: relative;top: -4px;left:-2px" >' +
                            riskidresidual.keyvalue + '</span>'
                htmlcode += '</i>'
                htmlcode += '</div>'
              })
            }
            htmlcode += '</div>'

            htmlcode += '</td>'
          })
          htmlcode += '</tr>'
        })

        htmlcode += '<tr class="text-center" >'
        htmlcode += '<td  colspan="2" style=" border: none; height: 9px;padding:0px "></td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > 1 </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;" > 2  </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> 3 </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> 4 </td>'
        htmlcode += '<td style=" border: none;height: 10px;padding:9px;background-color:#F2F2F2;"> 5 </td>'
        htmlcode += '</tr>'
        htmlcode += '<tr>'
        htmlcode += '<td colspan="2" style="border: none;"></td>'
        htmlcode += '<td colspan="5" style="text-align: center;border: none;padding: 0;">Likelihood</td>'
        htmlcode += '</tr>'
        htmlcode += '</table>'

        req.body.orgid = req.query.orgid
        Organisationcolorcodekey(req, res, function (response3) {
          response3.forEach(function (response5) {
            htmlcode += '<div style="margin-left:70%">'
            htmlcode += '<div style="height:10px;width:10px;background-color:#' + response5.color_code + ';display: inline;float:left;margin-right:5px"></div>'

            htmlcode += '<div style="font-size:10px;">' + response5.keyvalue + '</div>'
            htmlcode += '</div>'
          })
          // This is intentional
          risktabledetail2(req, res, htmlcode)
        })
      } else {
        risktabledetail2(req, res, htmlcode)
      }
    })
  }
}
function risktabledetail2 (req, res, htmlcode) {
  var k
  var j
  htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
  "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 25px;'>"
  htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
  var headings = ['Risk Reference No.', 'Risk Title', 'Risk Owner', 'Consequence', 'Risk Drivers']
  var count = 5
  for (j in global.dynamicfiltersrisk) {
    count++
  }

  var width = 96 / count
  htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;" +
  "width:4%;word-break:break-all;'>Keys&nbsp;</th>"
  for (k in headings) {
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;word-break:break-all;'>" + headings[k] + '&nbsp;</th>'
  }
  for (j in global.dynamicfiltersrisk) {
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;word-break:break-all;'>" + global.dynamicfiltersrisk[j].mappingelem + '&nbsp;</th>'
  }
  htmlcode += '</tr>'
  if (global.riskpdfdoc == '') {
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
    htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
    "word-break:break-all;color:red'>No items to display</td>"
    htmlcode += '</tr>'
  } else {
    (global.riskpdfdoc).forEach(function (data, i) {
      if (data.Consequence == null) {
        data.Consequence = ''
      }
      if (data.RiskDriver == null) {
        data.RiskDriver = ''
      }
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" + (i + 1) + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
      data['Risk Reference No'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
      data['Risk Title'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
      data['Risk Owner'] + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
      data.Consequence + '</td>'
      htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
      data.RiskDriver + '</td>'
      for (j in global.dynamicfiltersrisk) {
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;'>" +
        data[global.dynamicfiltersrisk[j].mappingelem] + '</td>'
      }
      htmlcode += '</tr>'
    })
  }
  htmlcode += '</table></body></html>'
  var options = {
    format: 'Table'
  }
  pdf.create(htmlcode, options).toFile('./uploads/riskreport.pdf', function (err, pdf2) {
    if (err) {
      throw err
    } else {
      var data = fs.readFileSync('./uploads/riskreport.pdf')
      res.contentType('application/pdf')
      res.send(data)
      fs.unlink('./uploads/riskreport.pdf', function (error) {
        if (error) {
          throw error
        }
        console.log('Deleted risk report')
      })
    }
  })
}
function controldownload (req, res) {
  var i
  if (global.controlreportdetails) {
    if (global.controlreportdetails == '') {
      global.controlreportdetails = [{ 'No items to display': '' }]
    }
    var keys = []
    for (i in global.controlreportdetails) {
      for (var k in global.controlreportdetails[i]) {
        if (keys.includes(k) === false) {
          keys.push(k)
        }
      }
    }
    var xls = json2xls(global.controlreportdetails, {
      fields: keys
    })
    var filePath = 'uploads/Control_Report.xlsx'
    fs.writeFileSync(filePath, xls, 'binary')

    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename=Control_Report.xlsx;'
    })
    var readStream = fs.createReadStream(filePath)
    readStream.pipe(res)
    fs.unlink(filePath, function (error) {
      if (error) {
        throw error
      }
      console.log('Deleted control report')
    })
  }
  if (global.wordcontrolreportdetails) {
    var wordcontrolreportdetails = global.wordcontrolreportdetails
    var docx = officegen('docx')
    docx.setDocSubject('Organisation Report')
    docx.setDocKeywords('keywords')
    docx.setDescription('test description')
    var headings = ['Risk Reference No.', 'Risk Title', 'Control Reference No.', 'Control Title', 'Control Owner']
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

    for (var j in global.dynamicfilterscontrol) {
      if (global.dynamicfilterscontrol[j].mappingelem) {
        table[0].push({
          val: global.dynamicfilterscontrol[j].mappingelem,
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
    for (i in wordcontrolreportdetails) {
      value = value + 1
      table[value] = []
      table[value].push({
        val: wordcontrolreportdetails[i]['Risk Reference No'],
        opts: { color: '000000', sz: 16 }
      }, {
        val: wordcontrolreportdetails[i]['Risk Title'],
        opts: { color: '000000', sz: 16 }
      }, {
        val: wordcontrolreportdetails[i]['Control Reference No'],
        opts: { color: '000000', sz: 16 }
      }, {
        val: wordcontrolreportdetails[i]['Control Title'],
        opts: { color: '000000', sz: 16 }
      }, {
        val: wordcontrolreportdetails[i]['Control Owner'],
        opts: { color: '000000', sz: 16 }
      })
      for (j in global.dynamicfilterscontrol) {
        if (global.dynamicfilterscontrol[j].mappingelem) {
          table[value].push({
            val: wordcontrolreportdetails[i][global.dynamicfilterscontrol[j].mappingelem],
            opts: { color: '000000', sz: 16 }
          })
        }
      }
    }
    var tableStyle = {
      tableColWidth: 1470,
      tableSize: 12,
      tableColor: 'ada',
      tableAlign: 'left',
      tableFontFamily: 'Trebuchet MS',
      borders: true
    }
    docx.createTable(table, tableStyle)
    if (wordcontrolreportdetails == '') {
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
      'Content-disposition': 'attachment; filename=control_report.docx'
    })
    docx.generate(res)
  }
  if (global.pdfcontrolreport) {
    var htmlcode = '<!DOCTYPE html><html><body>'
    htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
    '<h4>Control Report</h4></span>'
    htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
    "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 25px;'>"
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
    var count = 5
    for (j in global.dynamicfilterscontrol) {
      count++
    }
    var width = 100 / count
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;'>Risk Reference No.&nbsp;</th>"
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;'>Risk Title&nbsp;</th>"
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;'>Control Reference No.&nbsp;</th>"
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;'>Control Title&nbsp;</th>"
    htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width +
    "%;'>Control Owner&nbsp;</th>"

    for (j in global.dynamicfilterscontrol) {
      htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + width + "%;'>" +
      global.dynamicfilterscontrol[j].mappingelem + '&nbsp;</th>'
    }
    htmlcode += '</tr>'
    if (global.pdfcontrolreport == '') {
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
      "color:red'>No items to display</td>"
      htmlcode += '</tr>'
    } else {
      (global.pdfcontrolreport).forEach(function (data) {
        if (data['Control Owner'].length > 1) {
          data['existControl Owner'] = data['Control Owner']
        }
        if (data['Control Owner 2'].length > 1) {
          data['existControl Owner 2'] = data['Control Owner 2']
        }
        if (data['Control Owner 3'].length > 1) {
          data['existControl Owner 3'] = data['Control Owner 3']
        }
        if (data['Control Owner 4'].length > 1) {
          data['existControl Owner 4'] = data['Control Owner 4']
        }
        if (data['Control Owner 5'].length > 1) {
          data['existControl Owner 5'] = data['Control Owner 5']
        }

        data.ControlOwners = [data['existControl Owner'], data['existControl Owner 2'], data['existControl Owner 3'], data['existControl Owner 4'], data['existControl Owner 5']].filter(Boolean).join(', ')
        if (data.Consequence == null) {
          data.Consequence = ''
        }
        if (data.RiskDriver == null) {
          data.RiskDriver = ''
        }
        if (data.ReactiveControltitle == null) {
          data.ReactiveControltitle = ''
        }
        if (data.ProactiveControltitle == null) {
          data.ProactiveControltitle = ''
        }
        if (data.Department_Function == null) {
          data.Department_Function = ''
        }
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
        data['Risk Reference No'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
        data['Risk Title'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
        data['Control Reference No'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
        data['Control Title'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
        data.ControlOwners + '</td>'
        for (j in global.dynamicfilterscontrol) {
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;min-width: 70px;max-width: 70px;overflow-wrap: break-word;'>" +
          data[global.dynamicfilterscontrol[j].mappingelem] + '</td>'
        }
        htmlcode += '</tr>'
      })
    }
    htmlcode += '</table></body></html>'
    var options = {
      format: 'Table'
    }
    pdf.create(htmlcode, options).toFile('./uploads/controlreport.pdf', function (err, pdf2) {
      if (err) {
        throw err
      } else {
        var data = fs.readFileSync('./uploads/controlreport.pdf')
        res.contentType('application/pdf')
        res.send(data)
        fs.unlink('./uploads/controlreport.pdf', function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted report')
        })
      }
    })
  }
}

function boardreporting2 (req, res) {
  var i
  var j
  var boardreporting = []
  global.boardreporting = []
  var request = new Request('dbo.Reporting', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (i in boardreporting) {
        if (req.session.appetiteby === 'risk_category') {
          boardreporting[i].riskscorecolor = boardreporting[i].categorycolorcode
          boardreporting[i].riskscorekey = boardreporting[i].categorykey
        }
        if (req.session.appetiteby === 'board_objective') {
          boardreporting[i].riskscorecolor = boardreporting[i].objectivecolorcode
          boardreporting[i].riskscorekey = boardreporting[i].objectivekey
        }
      }
      boardriskdetails(req, res, boardreporting, function (boardrisks) {
        for (i in boardrisks) {
          boardrisks[i].details = []
          for (j in boardreporting) {
            if (boardrisks[i].id === boardreporting[j].id) {
              boardrisks[i].details.push(boardreporting[j])
              if (boardrisks[i].colorcode) {
                boardreporting[j].colorcode = boardrisks[i].colorcode
              }
              if (boardrisks[i].colorcode_key) {
                boardreporting[j].colorcode_key = boardrisks[i].colorcode_key
              }
            }
          }
          if (boardrisks[i].details.length === 0) {
            boardrisks[i].details = [{}]
          }
        }
        trackerelements(req, res, function (boardrisks2) { // calls for getting the row count
          for (i in boardrisks) {
            for (var k in boardrisks[i].details) {
              boardrisks[i].details[k].tracker = []
              for (j in boardrisks2) {
                if ((boardrisks[i].details[k].title === boardrisks2[j].title) && (boardrisks[i].id === boardrisks2[j].id)) {
                  boardrisks[i].details[k].tracker.push(boardrisks2[j])
                }
              }
            }
          }
          global.boardreporting = boardrisks
          res.json(boardrisks)
        })
      })

      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    boardreporting.push(new Filter.boardreporting(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'boardreporting')
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}

function boardreportingRecord (req, res) {
  var jsondata = []
  if (global.boardreporting) {
    global.boardreporting.forEach(function (data) {
      (data.details).forEach(function (data2) {
        var observationtitle = []
        if (data2.tracker) {
          data2.tracker.forEach(function (track) {
            observationtitle.push((track.observation_title).concat('(' + track.type + ')'))
          })
        }
        observationtitle = observationtitle.toString()
        var json = {
          'Board Risk': data.boardrisk,
          'Entity Department Risk': data2.title,
          'Entity Department': data2.department,
          'Resultant Risk Evaluation': data2.riskscorekey,
          'Tracker Element Linked to risk': observationtitle,
          'Board Risk Evaluation': data2.colorcode_key
        }
        jsondata.push(json)
      })
    })
    res.xls('BoardReporting_Record.xlsx', jsondata)
  } else {
    global.boardreporting = [{ Nodata: '' }]
  }
}

function boardriskdetails (req, res, boardreporting, cb) {
  var boardriskdet = []
  var request = new Request('dbo.Reporting', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(boardriskdet)
    }
  })
  request.on('row', function (columns) {
    boardriskdet.push(new Filter.boardriskdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'boardriskdetails')
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  if (req.body.board_risk_category_id) {
    if (req.body.board_risk_category_id.id) {
      request.addParameter('board_risk_category_id', TYPES.VarChar, req.body.board_risk_category_id.id)
    }
  }
  dbConnector.callProcedure(request)
}
function trackerelements (req, res, cb) {
  var trackerele = []
  var request = new Request('dbo.Reporting', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(trackerele)
    }
  })
  request.on('row', function (columns) {
    trackerele.push(new Filter.trackerelements(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'trackerelements')
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  dbConnector.callProcedure(request)
}
function colorsubmit (req, res) {
  var result = []
  async.each(req.body, function (data, callback) {
    colorsubmitdetails(data, req, res, function (count) {
      result.push(count)
      callback()
    })
  }, function (err) {
    if (err) {
      console.log('A file failed to process')
    } else {
      res.json(result)
    }
  })
}
function colorsubmitdetails (data, req, res, cb) {
  var result = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Reporting', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(result)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'colorsubmitdetails')
  request.addParameter('id', TYPES.Int, data.brcid)
  request.addParameter('colorcode', TYPES.VarChar, data.colorcode)
  request.addParameter('colorcode_key', TYPES.VarChar, data.colorcode_key)
  request.addParameter('range', TYPES.VarChar, data.range)
  request.addParameter('org_id', TYPES.Int, data.orgid)
  request.addParameter('board_risk_category_id', TYPES.VarChar, data.board_risk_category_id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
var controller = {
  selectControleFilter: function (req, res) {
    selectControleFilter(req, res)
  },
  download: function (req, res) {
    download(req, res)
  },
  riskdownload: function (req, res) {
    riskdownload(req, res)
  },
  downloadurl: function (req, res) {
    downloadurl(req, res)
  },
  riskdownloadurl: function (req, res) {
    riskdownloadurl(req, res)
  },
  controldownload: function (req, res) {
    controldownload(req, res)
  },
  boardreporting: function (req, res) {
    boardreporting2(req, res)
  },
  boardreportingRecord: function (req, res) {
    boardreportingRecord(req, res)
  },
  colorsubmit: function (req, res) {
    colorsubmit(req, res)
  },
  organisationcolor: function (req, res) {
    Organisationcolorcodekey(req, res, function (response) {
      res.json(response)
    })
  },
  risk_status_tolerance: function (req, res) {
    riskStatusTolerance(req, res)
  }
}
module.exports = controller
