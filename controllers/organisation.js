var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Organisation = require('../models/organisation')
var getlengthtb = require('../models/tablerowcount')

var Commontbfields = require('../controllers/commontbfields')
var Identity = require('../models/identity')

var Getattrtb = require('../models/getattrtb')
var updateselect = require('../models/updateselect')
var mapdet = require('../models/mapdet')

var Managerisk = require('../models/managerisk')
var async = require('async')

var config = require('../config')
var fs = require('fs')
function filedetails (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.filedetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'filedetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function mappingelements (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.Product(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select')
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  dbConnector.callProcedure(request)
}

function getmapiso (req, res, statementName) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationmanagement', function (errorRow, rowCount) {
    if (errorRow) {
      console.log(errorRow)
      res.status(500).json({ error: errorRow })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.Getmaptracker(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function getoptions (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationmanagement', function (errorRow2, rowCount) {
    if (errorRow2) {
      console.log(errorRow2)
      res.status(500).json({ error: errorRow2 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.Getoptions(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getoptions')
  dbConnector.callProcedure(request)
}
function count (req, res, detail, statementName, passid) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errorRow3, rowCount) {
    if (errorRow3) {
      console.log(errorRow3)
      res.status(500).json({ error: errorRow3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Getattrtb(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  console.log('passid', passid)
  if (passid === true) {
    console.log('statementName', statementName)
    request.addParameter('id', TYPES.Int, detail.id)
  }
  dbConnector.callProcedure(request)
}

function listdescriptions (req, res, detail, statementName) {
  var products1 = []
  var myJsonString
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      getdescriptions(req, res, products1[0].tbname, function (products) {
        myJsonString = JSON.stringify(products)
        res.send(myJsonString)
      })
    }
  })
  request.on('row', function (columns) {
    products1.push(new Organisation.Product(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, detail.id)
  dbConnector.callProcedure(request)
}
function getdescriptions (req, res, details, callback) {
  var products1 = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      callback(products1)
    }
  })
  request.on('row', function (columns) {
    products1.push(new Organisation.Product2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'newstatementtype')
  request.addParameter('table', TYPES.VarChar, details)
  request.addParameter('tabledescription', TYPES.VarChar, details + 'description')
  dbConnector.callProcedure(request)
}

function addinternalaudit (req, res, value, languageid, orgId, statementName, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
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
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('org_id', TYPES.Int, orgId)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Languageid', TYPES.Int, languageid)
  request.addParameter('Rating_id', TYPES.VarChar, value.rating_id)
  request.addParameter('Description', TYPES.VarChar, value.description)
  dbConnector.callProcedure(request)
}

function addrolesuser (req, res, value, languageid, orgId, cb) {
  var products = []
  if (value.roles) {
    var request = new Request('dbo.Organisationmanagement', function (errorRow4, rowCount) {
      if (errorRow4) {
        console.log(errorRow4)
        res.status(500).json({ error: errorRow4 })
      } else {
        dbConnector.closeConnection(request.__connection)
        return cb(products)
      }
    })
    request.addParameter('StatementType', TYPES.VarChar, 'add_rolesanduser')
    request.addParameter('org_id', TYPES.Int, orgId)
    request.addParameter('roleid', TYPES.Int, value.roles.roleid)
    request.addParameter('number_of_users', TYPES.Int, value.noofusers)
    dbConnector.callProcedure(request)
  } else {
    return cb(products)
  }
}
function updaterolesuser (req, res, value, orgId, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errorRow5, rowCount) {
    if (errorRow5) {
      console.log(errorRow5)
      res.status(500).json({ error: errorRow5 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'update_roleanduser')
  request.addParameter('org_id', TYPES.Int, orgId)
  request.addParameter('roleid', TYPES.Int, value.roles.roleid)
  request.addParameter('orglicid', TYPES.VarChar, value.orglicid)
  request.addParameter('number_of_users', TYPES.Int, value.noofusers)
  dbConnector.callProcedure(request)
}
function addcolorcodekey (req, res, orgId, keyitems, cb) {
  var colorcode = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(colorcode)
    }
  })
  request.on('row', function (columns) {
    colorcode.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Addcolorcodekey')
  request.addParameter('id', TYPES.Int, keyitems.id)
  request.addParameter('org_id', TYPES.Int, orgId)
  request.addParameter('color_code', TYPES.VarChar, keyitems.color_code)
  request.addParameter('keyvalue', TYPES.VarChar, keyitems.key)
  dbConnector.callProcedure(request)
}
function addsettings (req, res, orgId, keyitems, cb) {
  var colorcode = []
  var request = new Request('dbo.Organisationmanagement', function (errorRow6, rowCount) {
    if (errorRow6) {
      console.log(errorRow6)
      res.status(500).json({ error: errorRow6 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(colorcode)
    }
  })
  request.on('row', function (columns) {
    colorcode.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Addsettings')
  request.addParameter('org_id', TYPES.Int, orgId)
  request.addParameter('keyvalue', TYPES.VarChar, keyitems)
  dbConnector.callProcedure(request)
}
function updateimpactdetails (req, res, value, statementName, cb) {
  var products = []

  if (value.level) {
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Organisationmanagement', function (errorRow7, rowCount) {
      if (errorRow7) {
        console.log(errorRow7)
        res.status(500).json({ error: errorRow7 })
      } else {
        dbConnector.closeConnection(request.__connection)
        return cb(products)
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, statementName)

    if (statementName === 'Updatingtabledetails') {
      request.addParameter('id', TYPES.Int, value.id)
      request.addParameter('rating_id', TYPES.Int, value.rating_id)
      request.addParameter('level', TYPES.Int, value.level)
      request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
      request.addParameter('Updateddate', TYPES.VarChar, isodate)
      request.addParameter('Updatedip', TYPES.VarChar, ip)
    } else {
      request.addParameter('level', TYPES.VarChar, value.level)
      request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
      request.addParameter('Createddate', TYPES.VarChar, isodate)
      request.addParameter('Createdip', TYPES.VarChar, ip)
      request.addParameter('Languageid', TYPES.Int, req.body.languageid)
    }
    request.addParameter('org_id', TYPES.Int, req.body.org_id)
    request.addParameter('TableName', TYPES.VarChar, value.tablename)
    request.addParameter('Name', TYPES.VarChar, value.descriptor)
    request.addParameter('Description', TYPES.VarChar, value.description)
    request.addParameter('TableNamesecond', TYPES.VarChar, value.tablename + 'description')

    if (!req.body.added_upload_checkbox) {
      request.addParameter('impact_table_description', TYPES.VarChar, req.body.upload_checkbox)
      req.body.added_upload_checkbox = true
    }
    dbConnector.callProcedure(request)
  } else {
    return cb(products)
  }
}
function updateinternalaudit (req, res, value, orgId, statementName, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var request = new Request('dbo.Organisationmanagement', function (errorRow8, rowCount) {
    if (errorRow8) {
      console.log(errorRow8)
      res.status(500).json({ error: errorRow8 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, value.id)
  request.addParameter('Rating_id', TYPES.Int, value.rating_id)
  request.addParameter('Updatedby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Updateddate', TYPES.VarChar, isodate)
  request.addParameter('Updatedip', TYPES.VarChar, ip)
  request.addParameter('Description', TYPES.VarChar, value.description)
  dbConnector.callProcedure(request)
}

function saveriskimpacttable (req, res, details) {
  if (req.body.item === 'impact') {
    req.body.added_upload_checkbox = false
    async.each(details.impacttable, function (value, callback) {
      if (value.id) {
        updateimpactdetails(req, res, value, 'Updatingtabledetails', function (output3) {
          callback()
        })
      } else {
        updateimpactdetails(req, res, value, 'likelihooddetails', function (output3) {
          callback()
        })
      }
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.send([])
      }
    })
  } else {
    req.body.added_upload_checkbox = false
    async.each(details.likelihood, function (value, callback) {
      if (value.id) {
        updateimpactdetails(req, res, value, 'Updatingtabledetails', function (output4) {
          callback()
        })
      } else {
        updateimpactdetails(req, res, value, 'likelihooddetails', function (output4) {
          callback()
        })
      }
    }, function (error9) {
      if (error9) {
        console.log('A file failed to process')
      } else {
        res.send([])
      }
    })
  }
}
function saveinternalTable (req, res, details) {
  if (req.body.item === 'internalaudit') {
    async.each(details.internalaudit, function (value, callback) {
      if (value.id) {
        updateinternalaudit(req, res, value, req.body.org_id, 'Update_internalriskrating', function (output3) {
          callback()
        })
      } else {
        addinternalaudit(req, res, value, req.body.languageid, req.body.org_id, 'add_internalriskrating', function (output3) {
          callback()
        })
      }
    }, function (errFun) {
      if (errFun) {
        console.log('A file failed to process')
      } else {
        res.send([])
      }
    })
  } else {
    async.each(details.externalaudit, function (value, callback) {
      if (value.id) {
        updateinternalaudit(req, res, value, req.body.org_id, 'Update_externalriskrating', function (output3) {
          callback()
        })
      } else {
        addinternalaudit(req, res, value, req.body.languageid, req.body.org_id, 'add_externalriskrating', function (output3) {
          callback()
        })
      }
    }, function (errFun2) {
      if (errFun2) {
        console.log('A file failed to process')
      } else {
        res.send([])
      }
    })
  }
}
function heatmapcolorcodetable (req, res, details) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      async.each(req.body.keyitems, function (value, callback) {
        addcolorcodekey(req, res, req.body.org_id, value, function (output3) {
          callback()
        })
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          res.send([])
        }
      })
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'heatmapcolorcodetable')
  request.addParameter('id', TYPES.Int, req.body.org_id)
  request.addParameter('row1', TYPES.VarChar, details.riskmap[4].array2)
  request.addParameter('row2', TYPES.VarChar, details.riskmap[3].array2)
  request.addParameter('row3', TYPES.VarChar, details.riskmap[2].array2)
  request.addParameter('row4', TYPES.VarChar, details.riskmap[1].array2)
  request.addParameter('row5', TYPES.VarChar, details.riskmap[0].array2)
  dbConnector.callProcedure(request)
}
function appetiteRangetable (req, res) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      async.each(req.body.appetite_range, function (value, callback) {
        addappetiteRange(req, res, value, req.body.org_id, function (output3) {
          callback()
        })
      }, function (errFun3) {
        if (errFun3) {
          console.log('A file failed to process')
        } else {
          res.send([])
        }
      })
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'appetite_rangetable')
  request.addParameter('id', TYPES.Int, req.body.org_id)
  if (req.body.rangeselect) {
    request.addParameter('rangeselect', TYPES.VarChar, req.body.rangeselect.name)
  }
  dbConnector.callProcedure(request)
}
function addmtpd2 (req, res, value, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFun4, rowCount) {
    if (errFun4) {
      console.log(errFun4)
      res.status(500).json({ error: errFun4 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'addmtpd2')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('name', TYPES.VarChar, value.item)
  request.addParameter('id', TYPES.Int, value.id)
  request.addParameter('mtpdcount', TYPES.Int, req.body.maxtime)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function addmtpd (req, res) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      async.each(req.body.maxtimearray, function (value, callback) {
        addmtpd2(req, res, value, function (output3) {
          callback()
        })
      }, function (errFun5) {
        if (errFun5) {
          console.log('A file failed to process')
        } else {
          res.send([])
        }
      })
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'addmtpd')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('mtpdcount', TYPES.Int, req.body.maxtime)
  console.log('req.body.maxtimearray[0].id', req.body.maxtimearray[0].id)
  if (req.body.maxtimearray[0].id) {
    request.addParameter('maxtime1stelement', TYPES.Int, req.body.maxtimearray[0].id)
  }
  dbConnector.callProcedure(request)
}

function licensetable (req, res) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      async.each(req.body.roleandusers, function (value, callback) {
        if (value.orglicid) {
          updaterolesuser(req, res, value, req.body.org_id, function (output3) {
            callback()
          })
        } else {
          addrolesuser(req, res, value, req.body.languageid, req.body.org_id, function (output3) {
            callback()
          })
        }
      }, function (errFun6) {
        if (errFun6) {
          console.log('A file failed to process')
        } else {
          res.send([])
        }
      })
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'licensetable')
  request.addParameter('id', TYPES.Int, req.body.org_id)
  request.addParameter('license_erm', TYPES.VarChar, req.body.license_erm)
  request.addParameter('license_erm_no', TYPES.Int, req.body.license_erm_no)
  request.addParameter('license_rt', TYPES.VarChar, req.body.license_rt)
  request.addParameter('license_rt_no', TYPES.Int, req.body.license_rt_no)
  request.addParameter('license_cm', TYPES.VarChar, req.body.license_cm)
  request.addParameter('license_cm_no', TYPES.Int, req.body.license_cm_no)
  request.addParameter('license_bcm', TYPES.VarChar, req.body.license_bcm)
  request.addParameter('license_bcm_no', TYPES.Int, req.body.license_bcm_no)
  request.addParameter('license_gdpr', TYPES.VarChar, req.body.license_gdpr)
  request.addParameter('license_gdpr_no', TYPES.Int, req.body.license_gdpr_no)
  request.addParameter('managedby', TYPES.VarChar, req.body.managedby)
  dbConnector.callProcedure(request)
}

function addorganisation (req, res, details) {
  var products = []
  var myJsonString
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Organisationmanagement', function (errFun7, rowCount) {
    if (errFun7) {
      console.log(errFun7)
      res.status(500).json({ error: errFun7 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    myJsonString = JSON.stringify(products)

    var ip = req.session.ipaddress
    var details2 = {
      table: 'Organisation',
      createddate: isodate,
      createdby: req.session.user[0].id,
      createdip: ip,
      id: products[0].id,
      $flg: 'Create'
    }
    Commontbfields.commondata(details2)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insert')
  request.addParameter('Name', TYPES.VarChar, details.name)
  request.addParameter('Category', TYPES.VarChar, details.category)
  request.addParameter('Country', TYPES.VarChar, details.country)
  request.addParameter('Type', TYPES.VarChar, details.type)
  request.addParameter('Number', TYPES.VarChar, details.number)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('no_of_records', TYPES.VarChar, details.no_of_records)
  request.addParameter('prefix', TYPES.VarChar, details.prefix)
  request.addParameter('address', TYPES.VarChar, details.address)
  request.addParameter('emailaddress', TYPES.VarChar, details.email)
  request.addParameter('webaddress', TYPES.VarChar, details.web)
  request.addParameter('currency', TYPES.VarChar, details.currency.id)
  request.addParameter('maxscore', TYPES.VarChar, details.score)
  request.addParameter('settings', TYPES.VarChar, req.body.settings)
  dbConnector.callProcedure(request)
}
function updateorganisation (req, res, details) {
  var products = []
  var i
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      for (i in req.body.settingsid) {
        addsettings(req, res, details.id, req.body.settingsid[i], function (keyitemoutput) {
          // This is intentional
        })
      }
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
    var ip = req.connection.remoteAddress
    var details2 = {
      table: 'Organisation',
      createddate: isodate,
      createdby: req.session.user[0].id,
      createdip: ip,
      id: products[0].id,
      $flg: 'Update'
    }
    Commontbfields.commondata(details2)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updateorg')
  request.addParameter('Name', TYPES.VarChar, details.name)
  request.addParameter('Category', TYPES.VarChar, details.category)
  request.addParameter('Country', TYPES.VarChar, details.country)
  request.addParameter('Type', TYPES.VarChar, details.type)
  request.addParameter('Number', TYPES.VarChar, details.number)
  request.addParameter('Description', TYPES.VarChar, details.description)
  request.addParameter('no_of_records', TYPES.VarChar, details.no_of_records)
  request.addParameter('prefix', TYPES.VarChar, details.prefix)
  request.addParameter('id', TYPES.VarChar, details.id)
  request.addParameter('address', TYPES.VarChar, details.address)
  request.addParameter('emailaddress', TYPES.VarChar, details.email)
  request.addParameter('webaddress', TYPES.VarChar, details.web)
  request.addParameter('currency', TYPES.VarChar, details.currency.id)
  request.addParameter('maxscore', TYPES.VarChar, details.score)
  request.addParameter('settings', TYPES.VarChar, req.body.settings)
  request.addParameter('settingsid', TYPES.VarChar, req.body.settingsid)
  dbConnector.callProcedure(request)
}
function savegeneralsettings (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savegeneralsettings')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  if (req.body.email_setting === 'all_email' || req.body.email_setting === 'grouped_email') {
    request.addParameter('emailnotification', TYPES.VarChar, true)
  } else {
    request.addParameter('emailnotification', TYPES.VarChar, false)
  }
  request.addParameter('autofailemail', TYPES.VarChar, req.body.autofailemail)
  request.addParameter('email_setting', TYPES.VarChar, req.body.email_setting)

  dbConnector.callProcedure(request)
}
function savecommonSettings (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFun8, rowCount) {
    if (errFun8) {
      console.log(errFun8)
      res.status(500).json({ error: errFun8 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'savecommon_settings')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('appetiteby', TYPES.VarChar, details.appetite)
  request.addParameter('potentialloss', TYPES.VarChar, details.potentialloss)
  request.addParameter('monetaryimpact', TYPES.VarChar, req.body.monetaryimpact)
  request.addParameter('boardreporting', TYPES.VarChar, req.body.boardreporting)
  request.addParameter('clusterreporting', TYPES.VarChar, req.body.clusterreporting)
  request.addParameter('flip', TYPES.VarChar, req.body.flip)
  dbConnector.callProcedure(request)
}
function addappetiteRange (req, res, element, orgId, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFun9, rowCount) {
    if (errFun9) {
      console.log(errFun9)
      res.status(500).json({ error: errFun9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'addappetite_range')
  request.addParameter('delete', TYPES.VarChar, element.deleted)
  request.addParameter('id', TYPES.VarChar, element.id)
  request.addParameter('org_id', TYPES.VarChar, orgId.toString())
  request.addParameter('Start', TYPES.VarChar, element.value)
  request.addParameter('End', TYPES.VarChar, element.value2)
  request.addParameter('Colorcode', TYPES.VarChar, element.colorcode)
  request.addParameter('Key', TYPES.VarChar, element.key)
  request.addParameter('Font_colorcode', TYPES.VarChar, element.font_colorcode)
  dbConnector.callProcedure(request)
}
function updateappetiteRangelist (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFun1, rowCount) {
    if (errFun1) {
      console.log(errFun1)
      res.status(500).json({ error: errFun1 })
    } else {
      res.json(products)

      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.updateappetite_rangelist(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updateappetite_rangelist')
  request.addParameter('id', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}
function orgrangeselect (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFun2, rowCount) {
    if (errFun2) {
      console.log(errFun2)
      res.status(500).json({ error: errFun2 })
    } else {
      res.json(products)

      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.orgrangeselect(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'orgrangeselect')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function addregulations (req, res, regulation, orgId, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Organisationmanagement', function (errF3, rowCount) {
    if (errF3) {
      console.log(errF3)
      res.status(500).json({ error: errF3 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'addregulations')
  request.addParameter('org_id', TYPES.VarChar, orgId.toString())
  request.addParameter('name', TYPES.VarChar, regulation.name)
  request.addParameter('delete', TYPES.VarChar, regulation.deleted)
  request.addParameter('table', TYPES.VarChar, regulation.tablename)
  request.addParameter('id', TYPES.VarChar, regulation.id)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  if (regulation.tablename === 'aml' && regulation.weighting) {
    request.addParameter('weighting', TYPES.Int, regulation.weighting)
  }
  dbConnector.callProcedure(request)
}

function addOrgWithbcm (req, res, element, statementName) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('orgid', TYPES.VarChar, element.orgid)
  request.addParameter('mappedelem', TYPES.VarChar, element.mappedelem)
  request.addParameter('attrid', TYPES.VarChar, element.attrid)
  if (element.type) {
    request.addParameter('options', TYPES.VarChar, element.type)
  }
  dbConnector.callProcedure(request)
}

function updateboardriskorgmapelm (res, element, idwithorg) {
  var request = new Request('dbo.Organisationmanagement', function (errFu4, rowCount) {
    if (errFu4) {
      console.log(errFu4)
      res.status(500).json({ error: errFu4 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updateboardriskorgmapelm')
  request.addParameter('id', TYPES.VarChar, element.orgid)
  request.addParameter('attrid', TYPES.VarChar, idwithorg.toString())
  dbConnector.callProcedure(request)
}
function updatemapattr (req, res, element) {
  var i
  global.idwithorg = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (element.mappedelem === 26) {
        if (element.attrid) {
          var arrayofattrid = (element.attrid).split(',')
          for (i = 0; i < arrayofattrid.length; i++) {
            (global.idwithorg).push(Number(arrayofattrid[i]))
          }
        }

        updateboardriskorgmapelm(res, element, global.idwithorg)
      }
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updatemappedelem')
  request.addParameter('id', TYPES.VarChar, element.orgid)
  request.addParameter('mappedelem', TYPES.VarChar, element.mappedelem)
  request.addParameter('attrid', TYPES.VarChar, element.attrid)
  dbConnector.callProcedure(request)
}
function updateorgwithrisktracker (req, res, element) {
  var request = new Request('dbo.Organisationmanagement', function (errFu5, rowCount) {
    if (errFu5) {
      console.log(errFu5)
      res.status(500).json({ error: errFu5 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'updateorgwithrisktracker')
  request.addParameter('id', TYPES.VarChar, element.orgid)
  request.addParameter('mappedelem', TYPES.VarChar, element.mappedelem)
  request.addParameter('attrid', TYPES.VarChar, element.attrid)
  request.addParameter('options', TYPES.VarChar, element.type)
  dbConnector.callProcedure(request)
}
function addmapattr (req, res, element) {
  var request = new Request('dbo.Organisationmanagement', function (errFu6, rowCount) {
    if (errFu6) {
      console.log(errFu6)
      res.status(500).json({ error: errFu6 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Insertattr')
  request.addParameter('orgid', TYPES.VarChar, element.orgid)
  request.addParameter('mappedelem', TYPES.VarChar, element.mappedelem)
  request.addParameter('attrid', TYPES.VarChar, element.attrid)
  dbConnector.callProcedure(request)
}
function updateorgwithbcm (req, res, element, statementName) {
  var request = new Request('dbo.Organisationmanagement', function (errFu7, rowCount) {
    if (errFu7) {
      console.log(errFu7)
      res.status(500).json({ error: errFu7 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, element.orgid)
  request.addParameter('mappedelem', TYPES.VarChar, element.mappedelem)
  request.addParameter('attrid', TYPES.VarChar, element.attrid)

  dbConnector.callProcedure(request)
}

function getorganisation (req, res, product) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchkey !== '') {
        Commontbfields.getRecordCount(req, res, product, 'dbo.Organisationmanagement', 'Search', function (count2) { // calls for getting the row count
          res.json([{ standards: products, count: count2, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        Commontbfields.getRecordCount(req, res, product, 'dbo.Organisationmanagement', 'Count', function (count3) { // calls for getting the row count
          res.json([{ standards: products, count: count3, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })

  request.on('row', function (columns) {
    products.push(new Organisation.organisationdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'SelectOrg')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchkey', TYPES.VarChar, product.searchkey)
  dbConnector.callProcedure(request)
}
function deleteorg (req, res, org, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFu8, rowCount) {
    if (errFu8) {
      console.log(errFu8)
      res.status(500).json({ error: errFu8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)

  if (statementName === 'Deleterole') {
    request.addParameter('orglicid', TYPES.Int, org.id)
  } else {
    request.addParameter('id', TYPES.Int, org.id)
  }
  dbConnector.callProcedure(request)
}

function getcheckboxermmodule (req, res, org) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFu9, rowCount) {
    if (errFu9) {
      console.log(errFu9)
      res.status(500).json({ error: errFu9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new updateselect(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updateselect')
  request.addParameter('id', TYPES.Int, org.id)
  dbConnector.callProcedure(request)
}
function selectupdateorg (req, res, org) {
  updatedetails(req, res, org.id, 'Impacttable', function (impacttable) {
    updatedetails(req, res, org.id, 'Likelihoodtable', function (likelihoodtable) {
      updateriskmaptable(req, res, org.id, function (riskmaptable) {
        updatecolorcodekey(req, res, org.id, function (colorcodekey) {
          res.json([{
            impacttable: impacttable,
            likelihoodtable: likelihoodtable,
            riskmaptable: riskmaptable,
            colorcodekey: colorcodekey
          }])
        })
      })
    })
  })
}
function selectupdateorgapifunction (req, res, org, cb) {
  updatedetails(req, res, org.orgid, 'Impacttable', function (impacttable) {
    updatedetails(req, res, org.orgid, 'Likelihoodtable', function (likelihoodtable) {
      updateriskmaptable(req, res, org.orgid, function (riskmaptable) {
        updatecolorcodekey(req, res, org.orgid, function (colorcodekey) {
          return cb([{
            impacttable: impacttable,
            likelihoodtable: likelihoodtable,
            riskmaptable: riskmaptable,
            colorcodekey: colorcodekey
          }])
        })
      })
    })
  })
}
function getcheckboxtracker (req, res, org, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json([{ products: products }])
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new updateselect(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, org.id)
  dbConnector.callProcedure(request)
}
function updatecolorcodekey (req, res, orgid, cb) {
  var colorcodekey = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(colorcodekey)
    }
  })
  request.on('row', function (columns) {
    colorcodekey.push(new Organisation.Updatecolorcodekey(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatecolorcodekey')
  request.addParameter('id', TYPES.VarChar, orgid)
  dbConnector.callProcedure(request)
}
function updateriskmaptable (req, res, orgid, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errFu1, rowCount) {
    if (errFu1) {
      console.log(errFu1)
      res.status(500).json({ error: errFu1 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.Updateriskmaptable(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updateriskmaptable')
  request.addParameter('id', TYPES.VarChar, orgid)
  dbConnector.callProcedure(request)
}
function updatedetails (req, res, orgid, tablename, cb) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro2, rowCount) {
    if (erro2) {
      console.log(erro2)
      res.status(500).json({ error: erro2 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.updatetabledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Updatetabledetails')
  request.addParameter('TableName', TYPES.VarChar, tablename)
  request.addParameter('TableNamesecond', TYPES.VarChar, tablename + 'description')
  request.addParameter('id', TYPES.VarChar, orgid)
  dbConnector.callProcedure(request)
}
function mapdetails (req, res, org) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Organisationmanagement', function (erro3, rowCount) {
    if (erro3) {
      console.log(erro3)
      res.status(500).json({ error: erro3 })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new mapdet(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'detailsselect')
  request.addParameter('id', TYPES.Int, org.id)
  dbConnector.callProcedure(request)
}
function riskautofill (req, res, statementName) {
  var key = req.body.key
  var output = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(output)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'riskautofill') {
      output.push(new Managerisk.autofill(columns))
    } else if (statementName === 'assetautofill') {
      output.push(new Managerisk.assetautofill(columns))
    } else if (statementName === 'clauseautofill') {
      output.push(new Managerisk.clauseautofill(columns))
    } else if (statementName === 'controlautofill') {
      output.push(new Organisation.Autofillcontrol(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Searchrisk', TYPES.VarChar, key)
  dbConnector.callProcedure(request)
}

function listAllCategories (req, res) {
  var products = []
  var myJsonString
  var request = new Request('dbo.Categories', function (errList, rowCount) {
    if (errList) {
      console.log(errList)
      res.status(500).json({ error: errList })
    } else {
      res.send(myJsonString)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.Product2(columns))
    myJsonString = JSON.stringify(products)
  })
  request.addParameter('StatementType', TYPES.VarChar, 'SelectAll')
  dbConnector.callProcedure(request)
}
function removeMapElements (req, res, elements) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errList2, rowCount) {
    if (errList2) {
      console.log(errList2)
      res.status(500).json({ error: errList2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'removemappedelement')
  request.addParameter('mappedelem', TYPES.VarChar, elements.map_id)
  request.addParameter('attrid', TYPES.VarChar, elements.desc_id)
  dbConnector.callProcedure(request)
}
function checkMapElements (req, res, elements, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errList3, rowCount) {
    if (errList3) {
      console.log(errList3)
      res.status(500).json({ error: errList3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new getlengthtb(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('mappedelemname', TYPES.VarChar, elements.map_name)
  request.addParameter('attrid', TYPES.VarChar, elements.desc_id)
  dbConnector.callProcedure(request)
}
function getorgbyid (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errList4, rowCount) {
    if (errList4) {
      console.log(errList4)
      res.status(500).json({ error: errList4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.getorg(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getOrg')
  request.addParameter('orgid', TYPES.Int, details.id)
  dbConnector.callProcedure(request)
}
function adminOrgDetailsByid (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errList5, rowCount) {
    if (errList5) {
      console.log(errList5)
      res.status(500).json({ error: errList5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.organisationdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getOrg')
  request.addParameter('orgid', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function mtpddetails (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errmt, rowCount) {
    if (errmt) {
      console.log(errmt)
      res.status(500).json({ error: errmt })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.mtpddetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'mtpddetails')
  request.addParameter('org_id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}
function uploadfile (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro6, rowCount) {
    if (erro6) {
      console.log(erro6)
      res.status(500).json({ error: erro6 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.urldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'uploadfile')
  request.addParameter('id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function gdprpolicyuploadfile (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro5, rowCount) {
    if (erro5) {
      console.log(erro5)
      res.status(500).json({ error: erro5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.gdprpolicyuploadfile(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'gdprpolicyuploadfile')
  request.addParameter('id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function footerdetails (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro9, rowCount) {
    if (erro9) {
      console.log(erro9)
      res.status(500).json({ error: erro9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.footerdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'footerdetails')
  request.addParameter('id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}
function updatefilepath (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro8, rowCount) {
    if (erro8) {
      console.log(erro8)
      res.status(500).json({ error: erro8 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.footerdetails(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  if (req.body.type === 'aml_risk_assessment') {
    request.addParameter('StatementType', TYPES.VarChar, 'updatefilepath_aml_risk')
  } else if (req.body.type === 'aml_framework_risk_appetite') {
    request.addParameter('StatementType', TYPES.VarChar, 'updatefilepath_aml_framework')
  } else if (req.body.type === 'erm_risk_impact_table_description') {
    request.addParameter('StatementType', TYPES.VarChar, 'erm_risk_impact_table_description')
  } else if (req.body.type === 'erm_risk_likelihood_table_description') {
    request.addParameter('StatementType', TYPES.VarChar, 'erm_risk_likelihood_table_description')
  } else {
    request.addParameter('StatementType', TYPES.VarChar, 'updatefilepath')
  }

  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('File', TYPES.VarChar, req.file.originalname)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function updatelogofilepath (req, res) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json('Logo updated successfully')
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'updatelogofilepath')
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('File', TYPES.VarChar, req.file.originalname)
  request.addParameter('id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function organisationsettings (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro7, rowCount) {
    if (erro7) {
      console.log(erro7)
      res.status(500).json({ error: erro7 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.settings(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (statementName === 'organisationsettings') {
    request.addParameter('id', TYPES.Int, req.body.id)
  }

  dbConnector.callProcedure(request)
}
function getrolecount (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro4, rowCount) {
    if (erro4) {
      console.log(erro4)
      res.status(500).json({ error: erro4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.getrolecount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getrolecount')
  request.addParameter('Id', TYPES.Int, req.body.id)
  if (req.body.role) {
    request.addParameter('roleid', TYPES.Int, req.body.role)
  }
  dbConnector.callProcedure(request)
}
function getadduserdetails (req, res) {
  var products = []
  var request = new Request('dbo.Role', function (er2, rowCount) {
    if (er2) {
      console.log(er2)
      res.status(500).json({ error: er2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.getadduserdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getadduserdetails')
  request.addParameter('role', TYPES.VarChar, req.body.role)
  request.addParameter('id', TYPES.Int, req.body.id)
  if (req.body.searchuser) {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchuser)
  }
  if (req.body.role === 'risk_moderator') {
    request.addParameter('risk_moderator', TYPES.VarChar, req.body.role)
  }
  dbConnector.callProcedure(request)
}
function risktrackeroption (req, res) {
  var option = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      listtrackerriskratings(req, res, function (trackerriskratings) {
        res.json([{ option: option, trackerriskratings: trackerriskratings }])
      })
    }
  })
  request.on('row', function (columns) {
    option.push(new Organisation.risktrackeroption(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'risktrackeroption')
  dbConnector.callProcedure(request)
}
function listtrackerriskratings (req, res, cb) {
  var riskratings = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(riskratings)
    }
  })
  request.on('row', function (columns) {
    riskratings.push(new Organisation.listtrackerriskratings(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'listtrackerriskratings')
  dbConnector.callProcedure(request)
}

function organisationuserdata (req, res) {
  var userdata = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      global.userdata = userdata
      res.send(userdata)
    }
  })
  request.on('row', function (columns) {
    userdata.push(new Organisation.organisationuserdata(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'organisationuserdata')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function manageorganisationuserdata (req, res) {
  var userdata = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      global.userdata2 = userdata
      res.send(userdata)
    }
  })
  request.on('row', function (columns) {
    userdata.push(new Organisation.organisationuserdata(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'manageorganisationuserdata')
  request.addParameter('orgid', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function orgboardrisk (req, res) {
  var userdata = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(userdata)
    }
  })
  request.on('row', function (columns) {
    userdata.push(new Organisation.orgboardrisk(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'orgboardrisk')
  request.addParameter('org_id', TYPES.Int, req.body.id)

  dbConnector.callProcedure(request)
}
function orgriskrating (req, res) {
  var userdata = []
  var request = new Request('dbo.Organisationmanagement', function (er1, rowCount) {
    if (er1) {
      console.log(er1)
      res.status(500).json({ error: er1 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(userdata)
    }
  })
  request.on('row', function (columns) {
    userdata.push(new Organisation.orgriskrating(columns, req.body.type))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'orgriskrating')
  request.addParameter('org_id', TYPES.Int, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  if (req.body.type == 'complaint_category_reviewers' || req.body.type == 'incident_category_reviewers') {
    request.addParameter('id', TYPES.Int, req.body.complaint_category_id)
  }
  dbConnector.callProcedure(request)
}

function organisationuserRecord (req, res) {
  if (global.userdata) {
    if (global.userdata == '') {
      global.userdata = [{ Nodata: '' }]
    }
    res.xls('Organisation_Users.xlsx', global.userdata)
  }
}
function manageorganisationuserRecord (req, res) {
  if (global.userdata2) {
    if (global.userdata2 == '') {
      global.userdata2 = [{ Nodata: '' }]
    }
    res.xls('Organisation_Users.xlsx', global.userdata2)
  }
}

function riskrating (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error9, rowCount) {
    if (error9) {
      console.log(error9)
      res.status(500).json({ error: error9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.riskrating(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'riskrating')
  dbConnector.callProcedure(request)
}

function getroleandusers (req, res, detail) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro, rowCount) {
    if (erro) {
      console.log(erro)
      res.status(500).json({ error: erro })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.roleandusers(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getroleandusers')
  request.addParameter('id', TYPES.Int, detail.id)
  dbConnector.callProcedure(request)
}
function documenthistory (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error5, rowCount) {
    if (error5) {
      console.log(error5)
      res.status(500).json({ error: error5 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.documenthistory(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.orgid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function getregulatorydetails (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.type === 'aml') {
        res.json(products)
      } else {
        async.each(products, function (item, callback) {
          getregulatoryquestions(req, res, item, function (count2) {
            callback()
          })
        }, function (err2) {
          if (err2) {
            console.log('A file failed to process')
          } else {
            res.json(products)
          }
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'aml' || req.body.type === 'aml_customer_questions') {
      products.push(new Organisation.aml_getregulatorydetails(columns))
    } else {
      products.push(new Organisation.getregulatorydetails(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getregulatorydetails')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function getregulatoryquestions (req, res, item, cb) {
  var getregulatoryquestion = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (getregulatoryquestion == '') {
        getregulatoryquestion = [{ id: '' }]
      }
      item.details.questions = getregulatoryquestion
      dbConnector.closeConnection(request.__connection)
      return cb(item)
    }
  })
  request.on('row', function (columns) {
    getregulatoryquestion.push(new Organisation.getregulatoryquestions(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getregulatoryquestions')
  request.addParameter('id', TYPES.Int, item.details.id)
  request.addParameter('table', TYPES.VarChar, item.type)
  dbConnector.callProcedure(request)
}

function getcmDocumentrepositorydetails (req, res, statementName, statementName2) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (item, callback) {
        getcmDocumentrepositoryfiledetails(req, res, item, statementName2, function (count2) {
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
  request.on('row', function (columns) {
    products.push(new Organisation.getpolicydetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function getcmDocumentrepositoryfiledetails (req, res, item, statementName, cb) {
  var filedetail = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (filedetail == '') {
        filedetail = [{ id: '' }]
      }
      item.details.files = filedetail
      dbConnector.closeConnection(request.__connection)
      return cb(item)
    }
  })
  request.on('row', function (columns) {
    filedetail.push(new Organisation.getfiledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, item.details.id)
  dbConnector.callProcedure(request)
}

function bcmImplementation (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error4, rowCount) {
    if (error4) {
      console.log(error4)
      res.status(500).json({ error: error4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('id', TYPES.VarChar, req.body.fileid)
  request.addParameter('StatementType', TYPES.VarChar, 'bcm_implementation')
  if (req.file) {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('File', TYPES.VarChar, req.file.originalname)
  }
  dbConnector.callProcedure(request)
}

function organisationBcmImplementationFiles (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errorf3, rowCount) {
    if (errorf3) {
      console.log(errorf3)
      res.status(500).json({ error: errorf3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.organisation_bcm_implementation_files(columns))
  })
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('StatementType', TYPES.VarChar, statementName)

  dbConnector.callProcedure(request)
}

function bcmImplementationPdfname (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (errorF2, rowCount) {
    if (errorF2) {
      console.log(errorF2)
      res.status(500).json({ error: errorF2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.bcm_implementation_pdfname(columns))
  })
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('StatementType', TYPES.VarChar, 'bcm_implementation_pdfname')

  dbConnector.callProcedure(request)
}

function deleteBcmImplementation (req, res) {
  if (req.body.filename) {
    var filePath = config.fileuploadpath + 'implementation/' + req.body.org_id + '/' + req.body.filename
    fs.unlink(filePath, function (error) {
      if (error) {
        throw error
      }
      console.log('Deleted')
    })
  }
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (erro1, rowCount) {
    if (erro1) {
      console.log(erro1)
      res.status(500).json({ error: erro1 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('org_id', TYPES.VarChar, req.body.org_id)
  request.addParameter('StatementType', TYPES.VarChar, 'delete_bcm_implementation')
  dbConnector.callProcedure(request)
}

function updatebcmfilepath (req, res, statementName) {
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      console.log('Logo updated successfully')
      res.json('Logo updated successfully')
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('File', TYPES.VarChar, req.file.originalname)
  request.addParameter('id', TYPES.Int, req.body.orgid)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}

function addsurvey (req, res, details) {
  var products = []
  var j
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      for (j in details.rating) {
        addsurveyresponse(req, res, details.rating[j], details, products[0].id)
      }

      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'addsurvey')
  request.addParameter('legal_regulatory_id', TYPES.Int, details.id)
  request.addParameter('organisation_id', TYPES.Int, details.orgid)
  request.addParameter('question', TYPES.VarChar, details.addquestion.question)
  request.addParameter('id', TYPES.VarChar, req.body.questionid)
  request.addParameter('assignedto', TYPES.Int, details.addquestion.Assigned.id)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('tablename', TYPES.VarChar, req.body.tablename)
  dbConnector.callProcedure(request)
}
function addsurveyresponse (req, res, details, detailsapi, questionid) {
  if (details.response) {
    var response = details.response
    response = response.replace(/''/g, "'")
  }
  var request = new Request('dbo.Organisationmanagement', function (error8, rowCount) {
    if (error8) {
      console.log(error8)
      res.status(500).json({ error: error8 })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    // This is intentional
  })

  request.addParameter('StatementType', TYPES.VarChar, 'addsurveyresponse')
  request.addParameter('regulation_id', TYPES.Int, detailsapi.id)
  if (details.id != '') {
    request.addParameter('id', TYPES.Int, details.id)
  }
  request.addParameter('response', TYPES.VarChar, response)
  if (req.body.tablename === 'aml') {
    request.addParameter('score', TYPES.VarChar, details.score)
  } else {
    request.addParameter('rating', TYPES.VarChar, details.responserating.id)
  }

  request.addParameter('organisation_id', TYPES.Int, detailsapi.orgid)
  request.addParameter('tablename', TYPES.VarChar, req.body.tablename)
  request.addParameter('questionid', TYPES.Int, questionid)
  dbConnector.callProcedure(request)
}

function surveyresponsedetails (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error3, rowCount) {
    if (error3) {
      console.log(error3)
      res.status(500).json({ error: error3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (req.body.tablename === 'aml_customer_answers') {
      products.push(new Organisation.aml_customer_answers(columns))
    } else {
      products.push(new Organisation.surveyresponsedetails(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'surveyresponsedetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('tablename', TYPES.VarChar, req.body.tablename)
  dbConnector.callProcedure(request)
}

function deletesurveyrating (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error2, rowCount) {
    if (error2) {
      console.log(error2)
      res.status(500).json({ error: error2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('table', TYPES.VarChar, req.body.tablename)
  dbConnector.callProcedure(request)
}

function surveyallResults (req, res, details) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.surveyall_results(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'surveyall_results')
  request.addParameter('id', TYPES.VarChar, req.body.organisation_id)
  dbConnector.callProcedure(request)
}

function savebcmimplementation (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')

  request.addParameter('StatementType', TYPES.VarChar, 'savebcmimplementation')

  if (req.body.id) {
    request.addParameter('id', TYPES.Int, req.body.id)
  }
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function saveimplementationFile (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'savebcmimplementation')
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}

function getimplementationfiles (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      async.each(products, function (item, callback) {
        getbcmfiledetails(req, res, item, function (count2) {
          callback()
        })
      }, function (err3) {
        if (err3) {
          console.log('A file failed to process')
        } else {
          res.json(products)
          dbConnector.closeConnection(request.__connection)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.getimplementationfiles(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getimplementationfiles')
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function getbcmfiledetails (req, res, item, cb) {
  var filedetail = []
  var request = new Request('dbo.Organisationmanagement', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      if (filedetail == '') {
        filedetail = [{ id: '' }]
      }
      item.details.files = filedetail
      dbConnector.closeConnection(request.__connection)
      return cb(item)
    }
  })
  request.on('row', function (columns) {
    filedetail.push(new Organisation.getbcmfiledetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'getbcmfiledetails')
  request.addParameter('id', TYPES.Int, item.details.id)
  dbConnector.callProcedure(request)
}

function bcmImplementationsave (req, res) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, 'bcm_implementationsave')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('orgid', TYPES.Int, req.body.org_id)
  request.addParameter('title', TYPES.VarChar, req.body.name)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('org_bcm_implementation_id', TYPES.Int, req.body.org_bcm_implementation_id)
  dbConnector.callProcedure(request)
}

function deletebcmimplementation (req, res, statementName) {
  var products = []
  var request = new Request('dbo.Organisationmanagement', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('orgid', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}

function deletedocumenthis (req, res) {
  var products = [{ status: true }]
  var request = new Request('dbo.Organisationmanagement', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'deletedocumenthis')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('item', TYPES.VarChar, req.body.item)

  dbConnector.callProcedure(request)
}
var controller = {
  listorganisation: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey

    }
    getorganisation(req, res, product)
  },
  getorgbyid: function (req, res) {
    var details = {
      id: req.params.id
    }
    getorgbyid(req, res, details)
  },
  listAllCategories: function (req, res) {
    listAllCategories(req, res)
  },
  riskautofill: function (req, res) {
    riskautofill(req, res, 'riskautofill')
  },
  assetautofill: function (req, res) {
    riskautofill(req, res, 'assetautofill')
  },
  clauseautofill: function (req, res) {
    riskautofill(req, res, 'clauseautofill')
  },
  controlautofill: function (req, res) {
    riskautofill(req, res, 'controlautofill')
  },
  listmappingelements: function (req, res) {
    mappingelements(req, res)
  },
  getmaptracker: function (req, res) {
    getmapiso(req, res, 'getmaptracker')
  },
  getmapiso: function (req, res) {
    getmapiso(req, res, 'getmapiso')
  },
  getmapcompliance: function (req, res) {
    getmapiso(req, res, 'getmapcompliance')
  },
  getmapgdpr: function (req, res) {
    getmapiso(req, res, 'getmapgdpr')
  },
  getmapbcm: function (req, res) {
    getmapiso(req, res, 'getmapbcm')
  },
  getmapsoc: function (req, res) {
    getmapiso(req, res, 'getmapsoc')
  },
  getmapaml: function (req, res) {
    getmapiso(req, res, 'getmapaml')
  },
  count: function (req, res) {
    count(req, res, '', 'Countaddorg', false)
  },
  counttracker: function (req, res) {
    count(req, res, '', 'counttracker', false)
  },
  countisomodule: function (req, res) {
    count(req, res, '', 'countisomodule', false)
  },
  countcompliancemodule: function (req, res) {
    count(req, res, '', 'countcompliancemodule', false)
  },
  countgdprmodule: function (req, res) {
    count(req, res, '', 'countgdprmodule', false)
  },
  countbcmmodule: function (req, res) {
    count(req, res, '', 'countbcmmodule', false)
  },
  countsocmodule: function (req, res) {
    count(req, res, '', 'countsocmodule', false)
  },
  countamlmodule: function (req, res) {
    count(req, res, '', 'countamlmodule', false)
  },
  countmappelem: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'Countmappelem', true)
  },
  countelementstracker: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementstracker', true)
  },
  countelementsiso: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementsiso', true)
  },
  countelementscompliance: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementscompliance', true)
  },
  countelementsgdpr: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementsgdpr', true)
  },
  countelementsbcm: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementsbcm', true)
  },
  countelementssoc: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementssoc', true)
  },
  countelementsaml: function (req, res) {
    var org = {
      id: req.params.id
    }
    count(req, res, org, 'countelementsaml', true)
  },
  deleteorganisation: function (req, res) {
    var org = {
      id: req.params.id
    }
    deleteorg(req, res, org, 'Delete')
  },
  deleterole: function (req, res) {
    var org = {
      id: req.params.id
    }
    deleteorg(req, res, org, 'Deleterole')
  },
  selectupdateorg: function (req, res) {
    var org = {
      id: req.params.id
    }
    selectupdateorg(req, res, org)
  },
  selectupdateorgapifunction: function (req, res, id, cb) {
    selectupdateorgapifunction(req, res, id, cb)
  },
  getcheckboxermmodule: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxermmodule(req, res, org)
  },
  getcheckboxtracker: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxtracker')
  },
  getcheckboxiso: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxiso')
  },
  getcheckboxcompliance: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxcompliance')
  },
  getcheckboxgdpr: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxgdpr')
  },
  getcheckboxbcm: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxbcm')
  },
  getcheckboxsoc: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxsoc')
  },
  getcheckboxaml: function (req, res) {
    var org = {
      id: req.params.id
    }
    getcheckboxtracker(req, res, org, 'getcheckboxaml')
  },
  mapdetails: function (req, res) {
    var org = {
      id: req.params.id
    }
    mapdetails(req, res, org)
  },

  listdescriptions: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'Descript')
  },
  getattrtracker: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattrtracker')
  },
  getattriso: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattriso')
  },
  getattrcompliance: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattrcompliance')
  },
  getattrgdpr: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattrgdpr')
  },
  getattrbcm: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattrbcm')
  },
  getattrsoc: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattrsoc')
  },
  getattraml: function (req, res) {
    var detail = {
      id: req.params.id
    }
    listdescriptions(req, res, detail, 'getattraml')
  },
  addorganisation: function (req, res) {
    var details = {
      name: req.body.Organisation,
      category: req.body.orgCategory,
      country: req.body.orgCountry,
      type: req.body.Type,
      number: req.body.ContactNumber,
      description: req.body.description,
      no_of_records: req.body.no_of_records,
      prefix: req.body.prefix,
      url: req.body.url,
      filename: req.body.filename,
      address: req.body.address,
      email: req.body.email,
      web: req.body.web,
      appetite: req.body.appetite,
      internalaudit: req.body.internalaudit,
      externalaudit: req.body.externalaudit,
      currency: req.body.currency,
      potentialloss: req.body.potentialloss,
      riskmap: req.body.riskmap,
      score: req.body.score,
      roleandusers: req.body.roleandusers
    }
    addorganisation(req, res, details)
  },
  saveriskimpacttable: function (req, res) {
    var details = {

      impacttable: req.body.impacttable,
      likelihood: req.body.likelihood
    }
    for (var j in details.impacttable) {
      details.impacttable[j].tablename = 'Impacttable'
    }
    for (j in details.likelihood) {
      details.likelihood[j].tablename = 'Likelihoodtable'
    }
    saveriskimpacttable(req, res, details)
  },
  saveinternal_table: function (req, res) {
    var details = {

      internalaudit: req.body.internalaudit,
      externalaudit: req.body.externalaudit
    }
    saveinternalTable(req, res, details)
  },
  heatmapcolorcodetable: function (req, res) {
    var details = {
      riskmap: req.body.riskmap

    }
    heatmapcolorcodetable(req, res, details)
  },
  appetite_rangetable: function (req, res) {
    appetiteRangetable(req, res)
  },
  licensetable: function (req, res) {
    licensetable(req, res)
  },
  updateorganisation: function (req, res) {
    var details = {
      name: req.body.Organisation,
      category: req.body.orgCategory,
      country: req.body.orgCountry,
      type: req.body.Type,
      number: req.body.ContactNumber,
      description: req.body.description,
      no_of_records: req.body.no_of_records,
      prefix: req.body.prefix,
      id: req.params.id,
      url: req.body.url,
      filename: req.body.filename,
      address: req.body.address,
      email: req.body.email,
      web: req.body.web,
      appetite: req.body.appetite,
      internalaudit: req.body.internalaudit,
      externalaudit: req.body.externalaudit,
      currency: req.body.currency,
      potentialloss: req.body.potentialloss,
      score: req.body.score,
      roleandusers: req.body.roleandusers
    }

    for (var j in req.body.regulations) {
      req.body.regulations[j].tablename = 'Legal_regulatory'
    }
    for (j in req.body.best_practice) {
      req.body.best_practice[j].tablename = 'Best_practice'
    }
    for (j in req.body.internalprocedure) {
      req.body.internalprocedure[j].tablename = 'Internal_procedure'
    }
    updateorganisation(req, res, details)
  },
  savecommon_settings: function (req, res) {
    var details = {

      appetite: req.body.appetite,
      potentialloss: req.body.potentialloss

    }
    savecommonSettings(req, res, details)
  },
  savegeneralsettings: function (req, res) {
    savegeneralsettings(req, res)
  },
  addmapelem: function (req, res) {
    for (const value of req.body) {
      addmapattr(req, res, value[0])
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithRiskstracker: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithRiskstracker')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithiso: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithiso')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithcompliance: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithcompliance')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithgdpr: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithgdpr')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithbcm: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithbcm')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithsoc: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithsoc')
    }
    var a = ['added']
    return res.json(a)
  },
  addOrgWithaml: function (req, res) {
    for (const value of req.body) {
      addOrgWithbcm(req, res, value[0], 'addOrgWithaml')
    }
    var a = ['added']
    return res.json(a)
  },
  updatemapelem: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updatemapattr(req, res, req.body[i][0])
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithrisktracker: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithrisktracker(req, res, req.body[i][0])
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithiso: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithiso')
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithcompliance: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithcompliance')
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithgdpr: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithgdpr')
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithbcm: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithbcm')
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithsoc: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithsoc')
    }
    var a = ['updated']
    return res.json(a)
  },
  updateorgwithaml: function (req, res) {
    var i
    for (i = 0; i < req.body.length; i++) {
      updateorgwithbcm(req, res, req.body[i][0], 'updateorgwithaml')
    }
    var a = ['updated']
    return res.json(a)
  },
  removeMapElements: function (req, res) {
    var detail = {
      map_id: req.body.map_id,
      desc_id: req.body.desc_id
    }
    removeMapElements(req, res, detail)
  },
  checkMapElements: function (req, res) {
    var detail = {
      map_name: req.body.map_name,
      desc_id: req.body.desc_id
    }
    checkMapElements(req, res, detail, 'checkmapelementexist')
  },
  uploadfile: function (req, res) {
    uploadfile(req, res)
  },
  gdprpolicyuploadfile: function (req, res) {
    gdprpolicyuploadfile(req, res)
  },
  footerdetails: function (req, res) {
    footerdetails(req, res)
  },
  updatefilepath: function (req, res) {
    updatefilepath(req, res)
  },
  updatelogofilepath: function (req, res) {
    updatelogofilepath(req, res)
  },
  updatebcmfilepath: function (req, res) {
    updatebcmfilepath(req, res, 'updatebcmfilepath')
  },
  updategdprfilepath: function (req, res) {
    updatebcmfilepath(req, res, 'updategdprfilepath')
  },
  settings: function (req, res) {
    organisationsettings(req, res, 'settings')
  },
  organisationsettings: function (req, res) {
    organisationsettings(req, res, 'organisationsettings')
  },
  getrolecount: function (req, res) {
    getrolecount(req, res)
  },
  getadduserdetails: function (req, res) {
    getadduserdetails(req, res)
  },
  risktrackeroption: function (req, res) {
    risktrackeroption(req, res)
  },
  checkBeforeDeletemrisktrackerMp: function (req, res) {
    var detail = {
      map_name: req.body.map_name,
      desc_id: req.body.desc_id
    }
    checkMapElements(req, res, detail, 'checkBeforeDeletemrisktrackerMp')
  },
  getoptions: function (req, res) {
    getoptions(req, res)
  },
  organisationuserdata: function (req, res) {
    organisationuserdata(req, res)
  },
  organisationuserRecord: function (req, res) {
    organisationuserRecord(req, res)
  },
  orgboardrisk: function (req, res) {
    orgboardrisk(req, res)
  },
  orgriskrating: function (req, res) {
    orgriskrating(req, res)
  },
  riskrating: function (req, res) {
    riskrating(req, res)
  },
  getroleandusers: function (req, res) {
    var detail = {
      id: req.body.id
    }
    getroleandusers(req, res, detail)
  },
  documenthistory: function (req, res) {
    documenthistory(req, res, 'documenthistory')
  },
  bcmdocumenthistory: function (req, res) {
    documenthistory(req, res, 'bcmdocumenthistory')
  },
  manageorganisationuserRecord: function (req, res) {
    manageorganisationuserRecord(req, res)
  },
  manageorganisationuserdata: function (req, res) {
    manageorganisationuserdata(req, res)
  },
  filedetails: function (req, res) {
    filedetails(req, res)
  },
  getregulatorydetails: function (req, res) {
    getregulatorydetails(req, res)
  },
  getpolicydetails: function (req, res) {
    getcmDocumentrepositorydetails(req, res, 'getpolicydetails', 'getfiledetails')
  },
  getcm_documentrepositorydetails: function (req, res) {
    getcmDocumentrepositorydetails(req, res, 'getcm_documentrepositorydetails', 'getcm_documentrepositoryfiledetails')
  },
  getiso_documentrepositorydetails: function (req, res) {
    getcmDocumentrepositorydetails(req, res, 'getiso_documentrepositorydetails', 'getiso_documentrepositoryfiledetails')
  },
  updateappetite_rangelist: function (req, res) {
    var details = {
      id: req.params.id
    }
    updateappetiteRangelist(req, res, details)
  },
  orgrangeselect: function (req, res) {
    orgrangeselect(req, res)
  },
  bcm_implementation: function (req, res) {
    bcmImplementation(req, res)
  },
  organisation_bcm_implementation_files: function (req, res) {
    organisationBcmImplementationFiles(req, res, 'organisation_bcm_implementation_files')
  },
  organisation_bcm_implementation_subfiles: function (req, res) {
    organisationBcmImplementationFiles(req, res, 'organisation_bcm_implementation_subfiles')
  },
  bcm_implementation_pdfname: function (req, res) {
    bcmImplementationPdfname(req, res)
  },
  delete_bcm_implementation: function (req, res) {
    deleteBcmImplementation(req, res)
  },
  addsurvey: function (req, res) {
    var details = {
      addquestion: req.body.addquestion,
      orgid: req.body.orgid,
      id: req.body.id,
      rating: req.body.rating
    }
    if (req.body.tablename === 'aml') {
      for (var j in req.body.rating) {
        addsurveyresponse(req, res, req.body.rating[j], details, 0)
      }
      res.json([])
    } else {
      addsurvey(req, res, details)
    }
  },

  surveyresponsedetails: function (req, res) {
    surveyresponsedetails(req, res)
  },
  addregulations: function (req, res) {
    addregulations(req, res, req.body.regulations, req.body.id, function (output) {
      res.json(output)
    })
  },
  deleteregulations: function (req, res) {
    deletesurveyrating(req, res, 'deleteregulations')
  },
  deletesurveyrating: function (req, res) {
    deletesurveyrating(req, res, 'deletesurveyrating')
  },
  surveyall_results: function (req, res) {
    surveyallResults(req, res)
  },
  savebcmimplementation: function (req, res) {
    savebcmimplementation(req, res)
  },
  saveimplementationFile: function (req, res) {
    saveimplementationFile(req, res)
  },
  getimplementationfiles: function (req, res) {
    getimplementationfiles(req, res)
  },
  bcm_implementationsave: function (req, res) {
    bcmImplementationsave(req, res)
  },
  deletebcmimplementation: function (req, res) {
    deletebcmimplementation(req, res, 'deletebcmimplementation')
  },
  deleteimplementationFile: function (req, res) {
    deletebcmimplementation(req, res, 'deleteimplementationFile')
  },
  admin_org_details_byid: function (req, res) {
    adminOrgDetailsByid(req, res)
  },
  addmtpd: function (req, res) {
    addmtpd(req, res)
  },
  mtpddetails: function (req, res) {
    mtpddetails(req, res)
  },
  deletedocumenthis: function (req, res) {
    deletedocumenthis(req, res)
  }
}
module.exports = controller
