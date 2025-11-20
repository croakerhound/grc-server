var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Bdorisk = require('../models/bdorisk')
var Identity = require('../models/identity')
var Modulecolumns = require('../models/modulecolumns')
var async = require('async')
var Commontbfields = require('../controllers/commontbfields')
var config = require('../config')
var Bdoasset = require('../models/bdoasset')
var Bdoclauses = require('../models/bdoclauses')
var Bdocontrol = require('../models/bdocontrol')
function addbdorisk (req, res, details, consedriveropp) {
  var countername = 'Bdorisks'
  var prefix = config.bdorisk_prefix
  Commontbfields.counterid(req, res, countername, prefix, function (count) {
    var counter = count[0]
    var referenceno = count[1]

    var products = []
    var myJsonString
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Bdorisk', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        async.each(consedriveropp, function (value, callback) {
          adddriver(req, res, value, 'Insertdriver', products[0].id, function (output) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            res.send(myJsonString)
            dbConnector.closeConnection(request.__connection)
          }
        })
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
      myJsonString = JSON.stringify(products)
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('StatementType', TYPES.VarChar, 'Insert')
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Category', TYPES.VarChar, details.category)
    request.addParameter('Industry', TYPES.VarChar, details.industry)

    dbConnector.callProcedure(request)
  })
}
function adddriver (req, res, value, statementName, riskId, cb) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('TableName', TYPES.VarChar, value.tablename)
  if (statementName === 'Insertdriver1') {
    request.addParameter('id', TYPES.VarChar, riskId)
  } else {
    request.addParameter('Riskid', TYPES.VarChar, riskId)
  }
  request.addParameter('Name', TYPES.VarChar, value.name)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  dbConnector.callProcedure(request)
}

function listrisk (req, res, product, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Commontbfields.getRecordCount(req, res, product, spName, 'Search', function (count) { // calls for getting the row count
          res.json([{ controls: products, risks: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        Commontbfields.getRecordCount(req, res, product, spName, 'Count', function (count) { // calls for getting the row count
          res.json([{ controls: products, risks: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (spName === 'dbo.Bdoassets') {
      products.push(new Bdoasset.Bdoassetlist(columns))
    } else if (spName === 'dbo.Clauses') {
      products.push(new Bdoclauses.listclauses(columns))
    } else if (spName === 'dbo.Bdocontrols') {
      products.push(new Bdocontrol.Bdocontrollist(columns))
    } else {
      products.push(new Bdorisk.Bdorisklist(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  dbConnector.callProcedure(request)
}

function updatebdorisk (req, res, details, consedriveropp) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(consedriveropp, function (value, callback) {
        adddriver(req, res, value, 'Insertdriver', details.id, function (output3) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.json(products)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, details.id)
  request.addParameter('Title', TYPES.VarChar, details.title)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('Category', TYPES.VarChar, details.category)
  request.addParameter('Industry', TYPES.VarChar, details.industry)
  dbConnector.callProcedure(request)
}
function bdoupdatelist (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      updatedetails(req, res, details.id, 'Bdo_risk_consequence', function (consequence) {
        updatedetails(req, res, details.id, 'Bdo_risk_driver', function (driver) {
          updatedetails(req, res, details.id, 'Bdo_risk_opportunities', function (opportunities) {
            res.json([{ details: products, consequence: consequence, driver: driver, opportunities: opportunities }])
          })
        })
      }
      )
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Bdoriskdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}
function insertintoorganisationrisk (req, res, details, detai, consedriveropp) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(consedriveropp, function (value, callback) {
        adddriver(req, res, value, 'Insertdriver1', products[0].id, function (output) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process 1')
        } else {
          res.send(myJsonString)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Orgadd')
  request.addParameter('Riskid', TYPES.Int, detai.id)
  request.addParameter('Objectiveid', TYPES.Int, detai.org_id)
  request.addParameter('Description', TYPES.VarChar, details[0].riskdescription)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].username)
  request.addParameter('Createdip', TYPES.VarChar, ip)

  dbConnector.callProcedure(request)
}

function bdoupdatelist1 (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Bdorisk', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      updatedetails(req, res, details.id, 'Bdo_risk_consequence', function (consequence) {
        updatedetails(req, res, details.id, 'Bdo_risk_driver', function (driver) {
          updatedetails(req, res, details.id, 'Bdo_risk_opportunities', function (opportunities) {
            for (j in consequence) {
              consequence[j].tablename = 'Organisation_risk_consequence'
            }
            for (j in driver) {
              driver[j].tablename = 'Organisation_risk_driver'
            }
            for (j in opportunities) {
              opportunities[j].tablename = 'Organisation_risk_opportunities'
            }
            var consedriveropp = consequence.concat(driver).concat(opportunities)

            insertintoorganisationrisk(req, res, products, details, consedriveropp)
            dbConnector.closeConnection(request.__connection)
          })
        })
      }
      )
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

function updatedetails (req, res, details, tablename, cb) {
  var products = []

  var request = new Request('dbo.Bdorisk', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Bdorisk.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectdetails')
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('id', TYPES.VarChar, details)
  dbConnector.callProcedure(request)
}
function deleterisk (req, res, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Delete')
  request.addParameter('id', TYPES.Int, req.params.id)
  dbConnector.callProcedure(request)
}
function modulecoloums (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Modulecolumns(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Coloums')
  request.addParameter('id', TYPES.Int, details.userid)
  request.addParameter('Module', TYPES.VarChar, details.module)
  dbConnector.callProcedure(request)
}

function insertcoloums (req, res, details) {
  var products = []
  var request = new Request('dbo.Bdorisk', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insertcoloum')
  request.addParameter('id', TYPES.Int, details.userid)
  request.addParameter('Module', TYPES.VarChar, details.module)
  request.addParameter('Coloums', TYPES.VarChar, details.coloums)
  dbConnector.callProcedure(request)
}

var controller = {
  addbdorisk: function (req, res) {
    var details = {
      title: req.body.title,
      description: req.body.description,
      driver: req.body.driver,
      consequence: req.body.consequence,
      opportunities: req.body.opportunities,
      languageid: req.body.languageid,
      category: req.body.category,
      industry: req.body.industry
    }
    var j
    for (j in details.consequence) {
      details.consequence[j].tablename = 'Bdo_risk_consequence'
    }
    for (j in details.driver) {
      details.driver[j].tablename = 'Bdo_risk_driver'
    }
    for (j in details.opportunities) {
      details.opportunities[j].tablename = 'Bdo_risk_opportunities'
    }
    var consedriveropp = details.consequence.concat(details.driver).concat(details.opportunities)
    addbdorisk(req, res, details, consedriveropp)
  },
  listrisk: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listrisk(req, res, product, 'dbo.Bdorisk')
  },
  listassets: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listrisk(req, res, product, 'dbo.Bdoassets')
  },
  listclauses: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listrisk(req, res, product, 'dbo.Clauses')
  },
  bdocontrollist: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listrisk(req, res, product, 'dbo.Bdocontrols')
  },
  updatebdorisk: function (req, res) {
    var details = {
      id: req.params.id,
      title: req.body.title,
      description: req.body.description,
      driver: req.body.driver,
      consequence: req.body.consequence,
      opportunities: req.body.opportunities,
      languageid: req.body.languageid,
      category: req.body.category,
      industry: req.body.industry

    }
    var j
    for (j in details.consequence) {
      details.consequence[j].tablename = 'Bdo_risk_consequence'
    }
    for (j in details.driver) {
      details.driver[j].tablename = 'Bdo_risk_driver'
    }
    for (j in details.opportunities) {
      details.opportunities[j].tablename = 'Bdo_risk_opportunities'
    }
    var consedriveropp = details.consequence.concat(details.driver).concat(details.opportunities)

    updatebdorisk(req, res, details, consedriveropp)
  },
  deleterisk: function (req, res) {
    deleterisk(req, res, 'dbo.Bdorisk')
  },
  deleteasset: function (req, res) {
    deleterisk(req, res, 'dbo.Bdoassets')
  },
  deleteclause: function (req, res) {
    deleterisk(req, res, 'dbo.Clauses')
  },
  deletecontrol: function (req, res) {
    deleterisk(req, res, 'dbo.Bdocontrols')
  },
  bdoupdatelist: function (req, res) {
    var details = {
      id: req.params.id
    }
    bdoupdatelist(req, res, details)
  },
  bdoupdatelist1: function (req, res) {
    var details = {
      id: req.body.risk_id,
      org_id: req.body.org_id

    }
    bdoupdatelist1(req, res, details)
  },
  modulecoloums: function (req, res) {
    var details = {
      userid: req.body.userid,
      module: req.body.module

    }
    modulecoloums(req, res, details)
  },

  insertcoloums: function (req, res) {
    var details = {
      userid: req.body.userid,
      module: req.body.module,
      coloums: req.body.coloums
    }
    insertcoloums(req, res, details)
  }
}
module.exports = controller
