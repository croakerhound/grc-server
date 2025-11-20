var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Objective = require('../models/objective')
var Identity = require('../models/identity')
var Commonfile = require('../controllers/commontbfields')
var Country = require('../models/country')
function listcategory (req, res, product, spName) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Commonfile.getRecordCount(req, res, product, spName, 'Search', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        Commonfile.getRecordCount(req, res, product, spName, 'Count', function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (spName === 'dbo.Categories') {
      products.push(new Objective.Categories(columns))
    } else if (spName === 'dbo.Objective') {
      products.push(new Objective.Product3(columns))
    } else {
      products.push(new Country(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('Pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  dbConnector.callProcedure(request)
}
function addranges (req, res, element, details, spName) {
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Addcolorrange')
  if (spName === 'dbo.Categories') {
    request.addParameter('Category_id', TYPES.VarChar, details)
  } else {
    request.addParameter('Objective_id1', TYPES.VarChar, details)
  }

  request.addParameter('Start', TYPES.VarChar, element.value)
  request.addParameter('End', TYPES.VarChar, element.value2)
  request.addParameter('Colorcode', TYPES.VarChar, element.colorcode)
  request.addParameter('Key', TYPES.VarChar, element.key)
  request.addParameter('Font_colorcode', TYPES.VarChar, element.font_colorcode)
  dbConnector.callProcedure(request)
}
function addcategory (req, res, obj, spName) {
  var products = []
  var myJsonString
  var j
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (obj.range != undefined) {
        for (j = 0; j < obj.range.length; j++) {
          addranges(req, res, obj.range[j], products[0].id, spName)
        }
      }
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  if (spName === 'dbo.Categories') {
    request.addParameter('Name', TYPES.VarChar, obj.name)
  } else {
    request.addParameter('Objective', TYPES.VarChar, obj.name)
    request.addParameter('Type', TYPES.VarChar, obj.type)
  }

  request.addParameter('Description', TYPES.VarChar, obj.description)
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('Languageid', TYPES.Int, obj.languageid)
  request.addParameter('Dialtype', TYPES.VarChar, obj.dialtype)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('appetitescore', TYPES.Int, obj.appetitescore)

  dbConnector.callProcedure(request)
}
function updatecategory (req, res, obj, spName) {
  var products = []
  var j
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j = 0; j < obj.range.length; j++) {
        addranges(req, res, obj.range[j], obj.id, spName)
      }
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Objective.Product(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('id', TYPES.Int, obj.id)
  if (spName === 'dbo.Categories') {
    request.addParameter('Name', TYPES.VarChar, obj.name)
  } else {
    request.addParameter('Objective', TYPES.VarChar, obj.name)
    request.addParameter('Type', TYPES.VarChar, obj.type)
  }
  request.addParameter('Description', TYPES.VarChar, obj.description)
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('Dialtype', TYPES.VarChar, obj.dialtype)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('appetitescore', TYPES.Int, obj.appetitescore)
  dbConnector.callProcedure(request)
}

function deletecategory (req, res, obj, spName) {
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
  request.addParameter('id', TYPES.Int, obj.id)
  dbConnector.callProcedure(request)
}
function updatecategorylist (req, res, details, spName) {
  var products = []
  var myJsonString
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Objective.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectwithid')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}

var controller = {
  listcategory: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey

    }
    listcategory(req, res, product, 'dbo.Categories')
  },
  listcountry: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey
    }
    listcategory(req, res, product, 'dbo.Countries')
  },
  listobjective: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey

    }
    listcategory(req, res, product, 'dbo.Objective')
  },
  addcategory: function (req, res) {
    var obj = {
      name: req.body.name,
      description: req.body.description,
      range: req.body.range,
      languageid: req.body.languageid,
      dialtype: req.body.dialtype,
      appetitescore: req.body.appetitescore
    }
    addcategory(req, res, obj, 'dbo.Categories')
  },
  updatecategory: function (req, res) {
    var obj = {
      id: req.params.id,
      name: req.body.name,
      description: req.body.description,
      range: req.body.range,
      dialtype: req.body.dialtype,
      appetitescore: req.body.appetitescore
    }
    updatecategory(req, res, obj, 'dbo.Categories')
  },
  addobjective: function (req, res) {
    var obj = {
      name: req.body.name,
      description: req.body.description,
      type: req.body.type,
      range: req.body.range,
      languageid: req.body.languageid,
      dialtype: req.body.dialtype,
      appetitescore: req.body.appetitescore

    }
    addcategory(req, res, obj, 'dbo.Objective')
  },
  updateobjective: function (req, res) {
    var obj = {
      id: req.params.id,
      name: req.body.name,
      description: req.body.description,
      type: req.body.type,
      range: req.body.range,
      dialtype: req.body.dialtype,
      appetitescore: req.body.appetitescore

    }
    updatecategory(req, res, obj, 'dbo.Objective')
  },
  deletecategory: function (req, res) {
    var obj = {
      id: req.params.id
    }
    deletecategory(req, res, obj, 'dbo.Categories')
  },
  deleteobjective: function (req, res) {
    var obj = {
      id: req.params.id
    }
    deletecategory(req, res, obj, 'dbo.Objective')
  },
  deletecountry: function (req, res) {
    var obj = {
      id: req.params.id
    }
    deletecategory(req, res, obj, 'dbo.Countries')
  },
  updatecategorylist: function (req, res) {
    var details = {
      id: req.params.id
    }
    updatecategorylist(req, res, details, 'dbo.Categories')
  },
  updatelist: function (req, res) {
    var details = {
      id: req.params.id
    }
    updatecategorylist(req, res, details, 'dbo.Objective')
  }
}
module.exports = controller
