process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'
var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var redis = require('redis')
var Email = require('../models/email')
var config = require('../config')
var client = redis.createClient(config.REDISCLOUD_URL, { no_ready_check: true })
var Commonfile = require('../controllers/commontbfields')
client.on('connect', function () {
  console.log('connected')
})
function addemailtemp (req, res, data) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Emailtemplates', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product(columns))
    myJsonString = JSON.stringify(products)
  })

  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, data.name)
  request.addParameter('Subject', TYPES.VarChar, data.subject)
  request.addParameter('Identifier', TYPES.VarChar, data.identifier)
  request.addParameter('Description', TYPES.VarChar, data.description)
  request.addParameter('Languageid', TYPES.Int, data.languageid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function templates (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Emailtemplates', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Templates')
  dbConnector.callProcedure(request)
}
function identifierchecking (req, res, data) {
  var products = []
  var request = new Request('dbo.Emailtemplates', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (products[0].message === 'Identifier not exist') {
        res.json([{ value: true }])
      } else {
        res.json([{ value: false }])
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Productd(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Identifierchecking')
  request.addParameter('Identifier', TYPES.VarChar, data.identifier)
  dbConnector.callProcedure(request)
}

function gettemp (req, res, details) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Emailtemplates', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

function updatemail (req, res, data) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Emailtemplates', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product3(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, data.id)
  request.addParameter('Name', TYPES.VarChar, data.name)
  request.addParameter('Subject', TYPES.VarChar, data.subject)
  request.addParameter('Identifier', TYPES.VarChar, data.identifier)
  request.addParameter('Description', TYPES.VarChar, data.description)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function deletemail (req, res, email) {
  var products = []
  var request = new Request('dbo.Emailtemplates', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Delete')
  request.addParameter('id', TYPES.Int, email.id)
  dbConnector.callProcedure(request)
}
function listemailtemp (req, res, product) {
  var products = []
  var request = new Request('dbo.Emailtemplates', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Commonfile.getRecordCount(req, res, product, 'dbo.Emailtemplates', 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        Commonfile.getRecordCount(req, res, product, 'dbo.Emailtemplates', 'Count', function (count) {
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    products.push(new Email.Product4(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Pagenumber', TYPES.VarChar, product.page_no)
  request.addParameter('Pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  dbConnector.callProcedure(request)
}

var controller = {
  listemailtemp: function (req, res) {
    var product = {
      page_no: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listemailtemp(req, res, product)
  },
  addemailtemplate: function (req, res) {
    var data = {
      name: req.body.name,
      subject: req.body.subject,
      identifier: req.body.identifier,
      description: req.body.description,
      languageid: req.body.languageid
    }
    addemailtemp(req, res, data)
  },
  gettemplate: function (req, res) {
    templates(req, res)
  },
  identifierchecking: function (req, res) {
    var data = {
      identifier: req.body.identifier
    }
    identifierchecking(req, res, data)
  },
  updatemail: function (req, res) {
    var data = {
      id: req.body.temp_id,
      name: req.body.name,
      subject: req.body.subject,
      identifier: req.body.identifier,
      description: req.body.description
    }
    updatemail(req, res, data)
  },
  gettemp: function (req, res) {
    var data = {
      id: req.body.id
    }
    gettemp(req, res, data)
  },
  deletemail: function (req, res) {
    var email = {
      id: req.params.id
    }
    deletemail(req, res, email)
  }
}
module.exports = controller
