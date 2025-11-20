var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var recordcount = require('../models/recordcount')
var Phonedirectory = require('../models/phonedirectory')
var async = require('async')
var fs = require('fs')
var date = new Date()
var year = date.getFullYear()
var month = date.getMonth() + 1
var dt = date.getDate()
if (dt < 10) {
  dt = '0' + dt
}
if (month < 10) {
  month = '0' + month
}
date = year + '_' + month + '_' + dt
var logger = require('logger').createLogger()
logger = require('logger').createLogger('logs/phonedirectorynotify_' + date + '.log')
var nodemailer = require('nodemailer')
var config = require('../config')
var forEach = require('async-foreach').forEach
var Battlebox = require('../models/battlebox')
var GdprTreatment = require('../models/gdprTreatment')

function nofitydetails (req, res) {
  if (req.body.details.email) {
    var transporter = nodemailer.createTransport(config.smtp_setting)
    var mailOptions = {
      from: config.from_email, // sender address
      to: req.body.details.email, // list of receivers
      subject: req.body.subject, // Subject line
      html: req.body.content // html body
    }
    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log(error)
        res.json([])
        logger.info('Email:', req.body.email, 'Time:', new Date(), 'Success:', 'false', 'Details:', req.body, 'input:', req.body)
      } else {
        console.log('Message sent: ' + info)
        res.json([])
        logger.info('Email:', req.body.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', req.body, 'input:', req.body)
      }
    })
  } else {
    console.log('please add email')
    res.json([])
    logger.info('Email:', req.body.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', req.body, 'input:', req.body)
  }
}
function nofityalldetails (req, res) {
  var products = []
  var request = new Request('dbo.Phonedirectory', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json([])
      forEach(products, function (details, index, arr) {
        var done = this.async();
        (function addItem (details2) {
          nofityalldetailsusingforeach(details2, req, function (count) {
            if (count) {
              done()
            }
          })
        })(details)
      }, function (notAborted, arr) {
        console.log('completed2')
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Phonedirectory.nofityalldetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectallidentifier')
  request.addParameter('Orgid', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('page', TYPES.VarChar, req.body.page)

  dbConnector.callProcedure(request)
}
function nofityalldetailsusingforeach (details, req, cb) {
  var output = []
  if (details.email) {
    var transporter = nodemailer.createTransport(config.smtp_setting)
    var subject = req.body.subject

    var mailOptions = {
      from: config.from_email, // sender address
      to: details.email, // list of receivers
      subject: subject, // Subject line
      html: req.body.content // html body
    }
    transporter.sendMail(mailOptions, function (error, info) {
      if (error) {
        console.log('error', error)
        logger.info('Email:', details.email, 'Time:', new Date(), 'Success:', 'false', 'Details:', details, 'input:', req.body)
        return cb(output)
      } else {
        console.log('Message sent: ' + 'success')
        logger.info('Email:', details.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', details, 'input:', req.body)
        return cb(output)
      }
    })
  } else {
    logger.info('Email:', details.email, 'Time:', new Date(), 'Success:', 'true', 'Details:', details, 'input:', req.body)
    return cb(output)
  }
}
function phonedirectorylist (req, res, product, spName, statementName) {
  var output = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchcom !== '') {
        if (statementName === 'gdprlisttreatment') {
          getRecordCount(req, res, product, 'Searchtreatment', function (count) { // calls for getting the row count
            res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
            dbConnector.closeConnection(request.__connection)
          })
        } else {
          getRecordCount(req, res, product, 'Search', spName, function (count) { // calls for getting the row count
            res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
            dbConnector.closeConnection(request.__connection)
          })
        }
      } else {
        getRecordCount(req, res, product, 'Count', spName, function (count) { // calls for getting the row count
          res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (statementName === 'phonedirectorylist') {
      output.push(new Phonedirectory.phonedirectorylist(columns))
    } else if (statementName === 'battleboxlist') {
      output.push(new Battlebox.battleboxlist(columns))
    } else if (statementName === 'gdprlisttreatment') {
      output.push(new GdprTreatment.gdprlisttreatment(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  if (statementName === 'gdprlisttreatment') {
    request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
    request.addParameter('userid', TYPES.VarChar, req.body.userid)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
  } else {
    request.addParameter('Searchkey', TYPES.VarChar, product.searchcom)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  if (statementName === 'phonedirectorylist') {
    request.addParameter('type', TYPES.VarChar, req.body.type)
  }
  dbConnector.callProcedure(request)
}

function getRecordCount (req, res, product, statementName, spName, cb) {
  var record = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record[0].count)
    }
  })
  request.on('row', function (columns) {
    record.push(new recordcount(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchcom !== '') {
    if (spName === 'dbo.Phonedirectory') {
      request.addParameter('Searchkey', TYPES.VarChar, product.searchcom)
    } else if (spName === 'dbo.Battleboxdetails' || spName === 'dbo.Gdprtreatment') {
      request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
    }
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  if (spName === 'dbo.Phonedirectory') {
    request.addParameter('type', TYPES.VarChar, req.body.type)
  }
  if (spName === 'dbo.Gdprtreatment') {
    request.addParameter('userid', TYPES.VarChar, req.body.userid)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
  }
  dbConnector.callProcedure(request)
}
function addphonedirectory (req, res) {
  var request = new Request('dbo.Phonedirectory', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json([{ status: 'true' }])
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('StatementType', TYPES.VarChar, 'addphonedirectory')
  if (req.body.id) {
    request.addParameter('id', TYPES.Int, req.body.id)
  }
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type.id)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('contacts', TYPES.VarChar, req.body.contact)
  request.addParameter('company', TYPES.VarChar, req.body.company)
  request.addParameter('category', TYPES.VarChar, req.body.category)
  request.addParameter('email', TYPES.VarChar, req.body.email)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  dbConnector.callProcedure(request)
}
function phonedetails (req, res) {
  var record = []
  var request = new Request('dbo.Phonedirectory', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    record.push(new Phonedirectory.phonedetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'phonedetails')
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function deletephonedirectory (req, res, spName, statementName) {
  var record = [{ status: true }]
  var request = new Request(spName, function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('Orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.Int, req.body.id)
  dbConnector.callProcedure(request)
}

function uploadphonedirectory (req, res, result, cb) {
  var count
  if ((((result.type === 'external' || result.type === 'External') && result.company) || (result.type === 'internal' || result.type === 'Internal')) && result.name && result.contacts && result.email) {
    var request = new Request('dbo.Phonedirectory', function (err, rowCount) {
      if (err) {
        console.log(err)
        count = 0
        return cb(count)
      } else {
        count = 1
        dbConnector.closeConnection(request.__connection)
        return cb(count)
      }
    })
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    if (result.type === 'External') {
      result.type = 'external'
    } else if (result.type === 'Internal') {
      result.type = 'internal'
    }
    request.addParameter('StatementType', TYPES.VarChar, 'uploadphonedirectory')
    request.addParameter('Orgid', TYPES.VarChar, req.body.orgid)
    request.addParameter('type', TYPES.VarChar, result.type)
    request.addParameter('contacts', TYPES.VarChar, result.contacts)
    request.addParameter('category', TYPES.VarChar, result.category)
    request.addParameter('name', TYPES.VarChar, result.name)
    request.addParameter('email', TYPES.VarChar, result.email)
    if (result.type === 'external') {
      request.addParameter('company', TYPES.VarChar, result.company)
    }
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('languageid', TYPES.Int, req.body.languageid)

    dbConnector.callProcedure(request)
  } else {
    count = 0
    return cb(count)
  }
}

var controller = {
  phonedirectorylist: function (req, res) {
    var product = {
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchkey,
      org_id: req.body.org_id
    }
    phonedirectorylist(req, res, product, 'dbo.Phonedirectory', 'phonedirectorylist')
  },
  battleboxlist: function (req, res) {
    var product = {
      pageno: req.body.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id
    }
    phonedirectorylist(req, res, product, 'dbo.Battleboxdetails', 'battleboxlist')
  },
  gdprlisttreatment: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id
    }
    phonedirectorylist(req, res, product, 'dbo.Gdprtreatment', 'gdprlisttreatment')
  },
  addphonedirectory: function (req, res) {
    addphonedirectory(req, res)
  },
  phonedetails: function (req, res) {
    phonedetails(req, res)
  },
  deletephonedirectory: function (req, res) {
    deletephonedirectory(req, res, 'dbo.Phonedirectory', 'deletephonedirectory')
  },
  deletebattlebox: function (req, res) {
    deletephonedirectory(req, res, 'dbo.Battleboxdetails', 'deletebattlebox')
  },
  uploadphonedirectory: function (req, res, result) {
    var totalcount = 0
    var originalcount = 0

    async.eachSeries(result, function (eachresult, callback) {
      totalcount = totalcount + 1
      uploadphonedirectory(req, res, eachresult, function (count) {
        originalcount = originalcount + count
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('err', err)
      } else {
        res.json({ originalcount: originalcount, totalcount: totalcount })
        fs.unlink('./uploads/' + req.file.filename, function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted organisationreport')
        })
      }
    })
  },
  nofitydetails: function (req, res) {
    if (req.body.page === 'all' || req.body.page === 'allforboth') {
      if (req.body.email === true) {
        nofityalldetails(req, res)
      }
    } else {
      if (req.body.email === true) {
        nofitydetails(req, res)
      }
    }
  }
}
module.exports = controller
