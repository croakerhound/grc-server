var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var Governance = require('../models/governance')

var async = require('async')
function selectmappingelem (req, res, product) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.Product(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Orgid', TYPES.VarChar, product.orgid)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function selectalldetails (req, res, product) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Governance', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('tablename', TYPES.VarChar, product.tbname + 'description')
  request.addParameter('list', TYPES.VarChar, product.attrid)
  dbConnector.callProcedure(request)
}
function riskevaluationsummary (req, res) {
  var riskdetails = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      controlownersdetails(req, res, riskdetails, function (treatmentplanstatus) {
        res.json(treatmentplanstatus)
      })
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Governance.riskevaluation(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Userriskevaluation')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('appetiteby', TYPES.VarChar, req.session.appetiteby)
  dbConnector.callProcedure(request)
}
function controlownersdetails (req, res, riskdetails, cb) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (var i in riskdetails) {
        for (var j in products) {
          if (riskdetails[i].id == products[j].id) {
            riskdetails[i].controlowner = true
          }
        }
      }
      return cb(riskdetails)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.controlownersdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'controlownersdetails')
  request.addParameter('id', TYPES.Int, req.body.orgid)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}

function risktolerance (req, res) {
  var risktolerancedetails = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var result = []
      async.each(risktolerancedetails, function (details, callback) {
        updatelist(req, res, details, function (count) {
          result.push(count)
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(result)
        }
      })
    }
  })
  request.on('row', function (columns) {
    risktolerancedetails.push(new Governance.risktolerance(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktolerance')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}
function updatelist (req, res, details, cb) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var output = { elements: details, objectiveappetite: products }
      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.risktolerancedetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktoleranceappetite')
  request.addParameter('id', TYPES.Int, details.reference_id)
  request.addParameter('appetitetype', TYPES.VarChar, details.appetiteby)
  dbConnector.callProcedure(request)
}
function groupriskmap (req, res) {
  var groupriskmapdetails = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(groupriskmapdetails)
    }
  })
  request.on('row', function (columns) {
    groupriskmapdetails.push(new Governance.groupriskmap(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'groupriskmap')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function organisationusers (req, res) {
  var departments = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      organisationcontrolowners(req, res, departments, function (departmentsdetails) {
        res.json(departmentsdetails)
      })
    }
  })
  request.on('row', function (columns) {
    departments.push(new Governance.organisationusers(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'organisationusers')
  request.addParameter('id', TYPES.VarChar, req.body.orgid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}
function organisationcontrolowners (req, res, departments, cb) {
  var products = []
  var request = new Request('dbo.Governance', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (var i in departments) {
        departments[i].controlowner = []
        for (var j in products) {
          if (departments[i].departmentid == products[j].departmentid) {
            if (products[j].controlowner != ' ') {
              if (!(departments[i].controlowner).includes(products[j].controlowner)) {
                departments[i].controlowner.push(products[j].controlowner)
              }
            }
            if (products[j].controlowner_2 != ' ') {
              if (!(departments[i].controlowner).includes(products[j].controlowner_2)) {
                departments[i].controlowner.push(products[j].controlowner_2)
              }
            }
            if (products[j].controlowner_3 != ' ') {
              if (!(departments[i].controlowner).includes(products[j].controlowner_3)) {
                departments[i].controlowner.push(products[j].controlowner_3)
              }
            }
            if (products[j].controlowner_4 != ' ') {
              if (!(departments[i].controlowner).includes(products[j].controlowner_4)) {
                departments[i].controlowner.push(products[j].controlowner_4)
              }
            }
            if (products[j].controlowner_5 != ' ') {
              if (!(departments[i].controlowner).includes(products[j].controlowner_5)) {
                departments[i].controlowner.push(products[j].controlowner_5)
              }
            }
          }
        }
      }
      
      return cb(departments)
    }
  })
  request.on('row', function (columns) {
    products.push(new Governance.organisationcontrolowners(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'organisationcontrolowners')
  request.addParameter('id', TYPES.Int, req.body.orgid)

  dbConnector.callProcedure(request)
}
var controller = {
  selectmappingelem: function (req, res) {
    var product = {
      orgid: req.body.orgid
    }
    selectmappingelem(req, res, product)
  },
  selectdetails: function (req, res) {
    var product = {
      tbname: req.body.tbname,
      attrid: req.body.attrid
    }
    selectalldetails(req, res, product)
  },
  riskevaluationsummary: function (req, res) {
    riskevaluationsummary(req, res)
  },
  risktolerance: function (req, res) {
    risktolerance(req, res)
  },
  groupriskmap: function (req, res) {
    groupriskmap(req, res)
  },
  organisationusers: function (req, res) {
    organisationusers(req, res)
  }
}
module.exports = controller
