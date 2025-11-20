var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Role = require('../models/role')
var async = require('async')
var nodemailer = require('nodemailer')
var config = require('../config')

function modules (req, res) {
  var module2 = []
  var request = new Request('dbo.Role', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var result = []
      async.each(module2, function (module, callback) {
        selectalldetails(req, res, module, function (count) {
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
    module2.push(new Role.Modules(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  dbConnector.callProcedure(request)
}
function selectalldetails (req, res, product, cb) {
  var products = []
  var request = new Request('dbo.Role', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      var output = { modules: product, submodules: products }

      dbConnector.closeConnection(request.__connection)
      return cb(output)
    }
  })
  request.on('row', function (columns) {
    products.push(new Role.Submodules(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('id', TYPES.VarChar, product.id)
  dbConnector.callProcedure(request)
}
function deleterole (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Deleterole')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}

function tabs (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.Tabs(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select3')
  dbConnector.callProcedure(request)
}

function listroles (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.List(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Listroles')
  dbConnector.callProcedure(request)
}

function listNewroles (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.List(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'list_roles')
  request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  dbConnector.callProcedure(request)
}

function listmodules (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.Listmodules(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Listmodules')
  request.addParameter('Usertype', TYPES.VarChar, req.body.user_type)
  dbConnector.callProcedure(request)
}

function moduledetails1 (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.Moduledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Moduledetails')
  request.addParameter('Identifier', TYPES.VarChar, req.body.role)
  dbConnector.callProcedure(request)
}
function moduleids (req, res) {
  var module = []
  var request = new Request('dbo.Role', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(module)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    module.push(new Role.Moduleids(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Moduleids')
  dbConnector.callProcedure(request)
}
function saverole (req, res, moduledetails, roleid, cb) {
  var module = []
  var request = new Request('dbo.Role', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(module)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Usertype', TYPES.VarChar, roleid)
  request.addParameter('Description', TYPES.VarChar, '')
  request.addParameter('Module_id', TYPES.Int, moduledetails.module_id)
  request.addParameter('Submod_id', TYPES.Int, moduledetails.submodule_id)
  request.addParameter('Tab_id', TYPES.Int, moduledetails.tab_id)
  request.addParameter('Read', TYPES.VarChar, moduledetails.read)
  request.addParameter('Write', TYPES.VarChar, moduledetails.write)
  request.addParameter('Delete', TYPES.VarChar, moduledetails.delete1)
  dbConnector.callProcedure(request)
}

function mailtoAMTteam (req, res, identyfier, role) {
  var identifier = 'ROLE_CREATED'
  var products = []
  var request = new Request('dbo.EmailtemplateS', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var content = products[0].description
      content = content.replace('[identyfier]', identyfier)

      content = content.replace('[role]', role)
      var transporter = nodemailer.createTransport(config.smtp_setting)
      var mailOptions = {
        from: config.from_email, // sender address
        to: 'bdo.support@amt.in',
        /* to: 'gigi@amt.in', */
        subject: products[0].subject, // Subject line
        html: content // html body
      }
      transporter.sendMail(mailOptions, function (error, info) {
        if (error) {
          console.log(error)
        } else {
          console.log('Message sentrole: ' + info)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Role.Selectidentifier(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
  request.addParameter('Identifier', TYPES.VarChar, identifier)
  dbConnector.callProcedure(request)
}
function updaterole (req, res, moduledetails, role, description, cb) {
  var module = []
  var request = new Request('dbo.Role', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(module)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Update')
  request.addParameter('Usertype', TYPES.VarChar, role)
  request.addParameter('Usertypename', TYPES.VarChar, req.body.role)
  request.addParameter('Description', TYPES.VarChar, description)
  request.addParameter('Module_id', TYPES.Int, moduledetails.module_id)
  request.addParameter('Submod_id', TYPES.Int, moduledetails.submodule_id)
  request.addParameter('Tab_id', TYPES.Int, moduledetails.tab_id)
  request.addParameter('Read', TYPES.VarChar, moduledetails.read)
  request.addParameter('Write', TYPES.VarChar, moduledetails.write)
  request.addParameter('Delete', TYPES.VarChar, moduledetails.delete1)
  dbConnector.callProcedure(request)
}
function insertrole (req, res) {
  var module = []
  var myJsonString
  var request = new Request('dbo.Role', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      mailtoAMTteam(req, res, req.body.identifier, req.body.role)
      async.each(req.body.modules, function (modulevalue, callback) {
        saverole(req, res, modulevalue, module[0].id, function (output) {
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
    module.push(new Role.Insertrole(columns))
    myJsonString = JSON.stringify(module)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insertrole')
  request.addParameter('Usertype', TYPES.VarChar, req.body.role)
  request.addParameter('Description', TYPES.VarChar, req.body.description)
  request.addParameter('Identifier', TYPES.VarChar, req.body.identifier)
  dbConnector.callProcedure(request)
}

var controller = {
  modules: function (req, res) {
    modules(req, res)
  },
  tabs: function (req, res) {
    tabs(req, res)
  },
  listroles: function (req, res) {
    listroles(req, res)
  },
  list_roles: function (req, res) {
    listNewroles(req, res)
  },
  listmodules: function (req, res) {
    listmodules(req, res)
  },
  updaterole: function (req, res) {
    var result = []
    async.each(req.body.modules, function (module, callback) {
      updaterole(req, res, module, req.body.role_id, req.body.description, function (count) {
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(result)
      }
    })
  },
  deleterole: function (req, res) {
    deleterole(req, res)
  },
  saverole: function (req, res) {
    insertrole(req, res)
  },
  moduledetails: function (req, res) {
    moduledetails1(req, res)
  },
  moduleids: function (req, res) {
    moduleids(req, res)
  }

}
module.exports = controller
