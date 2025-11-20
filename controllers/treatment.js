var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var recordcount = require('../models/recordcount')
var Treatment = require('../models/treatment')
var Commonfile = require('../controllers/commontbfields')
var Actionlibrary = require('../models/actionlibrary')
function mailtoriskreviewer (req, res, body) {
  var identifier = 'RISK_SCHEDULED_FOR_REVIEW'
  if (req.session.user[0].email_setting != 'no_email') {
    var products = []
    var request = new Request('dbo.Treatment', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description

        content = content.replace('[risk_title]', body.title)
        content = content.replace('[referenceno]', body.referenceno)
        content = content.replace('[name]', products[1].firstname)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Treatment.mailtoriskreviewer(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifierreviewer')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, body.reviewer)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function listtreatmentrisk (req, res, product, spName) {
  var output = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (product.searchcom !== '') {
        getRecordCount(req, res, product, spName, 'Searchtreatment', function (count) { // calls for getting the row count
          res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      } else {
        getRecordCount(req, res, product, spName, 'Count', function (count) { // calls for getting the row count
          console.log('output', output)
          res.json([{ standards: output, count: count, perpage: product.perpage }]) // sending the response
          dbConnector.closeConnection(request.__connection)
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (spName === 'dbo.Actionlibrary') {
      output.push(new Actionlibrary.treatmentlist(columns))
    } else {
      output.push(new Treatment.treatmentlist(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Select2')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function getRecordCount (req, res, product, spName, statementName, cb) {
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
    request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  }
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function listriskreviewdetails (req, res, product, riskdetailsreview) {
  var output = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (product.searchcom !== '') {
        getRecordCountofreview(req, res, product, riskdetailsreview, 'Search', function (count) {
          res.json([{ standards: output, count: count, perpage: product.perpage }])
        })
      } else {
        getRecordCountofreview(req, res, product, riskdetailsreview, 'Reviewcount', function (count) {
          res.json([{ standards: output, count: count, perpage: product.perpage }])
        })
      }
    }
  })
  request.on('row', function (columns) {
    output.push(new Treatment.list(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Riskreviewdetails')
  request.addParameter('pagenumber', TYPES.VarChar, product.pageno)
  request.addParameter('pagesize', TYPES.VarChar, product.perpage)
  request.addParameter('sort', TYPES.VarChar, product.sort)
  request.addParameter('sorder', TYPES.VarChar, product.sorder)
  request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  request.addParameter('riskdetailsreview', TYPES.VarChar, (riskdetailsreview).toString())

  dbConnector.callProcedure(request)
}
function riskreviewfrequency (req, res, product) {
  var riskdetails = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (var k in riskdetails) {
        if (riskdetails[k].riskreviewfrequency) {
          var i
          var now = new Date()
          now.setUTCHours(0, 0, 0, 0)
          var now2 = new Date(riskdetails[k].riskreviewdate)
          if (riskdetails[k].riskreviewfrequency === 'Monthly') {
            i = 30
          }
          if (riskdetails[k].riskreviewfrequency === 'Quarterly') {
            i = 90
          }
          if (riskdetails[k].riskreviewfrequency === 'Half-yearly') {
            i = 180
          }
          if (riskdetails[k].riskreviewfrequency === 'Yearly') {
            i = 365
          }
          for (var d = now2; d <= now; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+i)) {
          
            var dd = d.getDate()
            var mm = d.getMonth() + 1 // January is 0!
            var yyyy = d.getFullYear()
            if (dd < 10) {
              dd = '0' + dd
            }
            if (mm < 10) {
              mm = '0' + mm
            }
            var questiondate = mm + '/' + dd + '/' + yyyy
            if (now >= new Date(questiondate)) {
              riskdetails[k].date = questiondate
              riskdetails[k].refrequency = true
            }
          }
        } else {
          riskdetails[k].date = new Date()
          riskdetails[k].refrequency = false
        }
      }
      var riskdetailsreview = []
      for (i in riskdetails) {
        if (riskdetails[i].date) {
          riskdetailsreview.push(riskdetails[i].id)
        }
      }
      if (riskdetailsreview == '') {
        riskdetailsreview = [0]
      }
      listriskreviewdetails(req, res, product, riskdetailsreview)
    }
  })
  request.on('row', function (columns) {
    riskdetails.push(new Treatment.riskreviewfrequency(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'riskreviewfrequency')
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  dbConnector.callProcedure(request)
}
function getRecordCountofreview (req, res, product, riskdetailsreview, statementName, cb) {
  var record = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Treatment.trendriskscore(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (product.searchcom != '') {
    request.addParameter('Searchrisk', TYPES.VarChar, product.searchcom)
  }
  request.addParameter('userid', TYPES.VarChar, req.body.userid)
  request.addParameter('Orgid', TYPES.VarChar, product.org_id)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  request.addParameter('riskdetailsreview', TYPES.VarChar, (riskdetailsreview).toString())
  dbConnector.callProcedure(request)
}

function treatmentstatus (req, res) {
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  var record = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
      if (req.body.update.status.id === 'done') {
        mailtoriskreviewer(req, res, req.body)
      }
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Savetreatmentstatus')
  request.addParameter('id', TYPES.VarChar, req.body.action_id)
  request.addParameter('Status', TYPES.VarChar, req.body.update.status.id)
  request.addParameter('Comment', TYPES.VarChar, req.body.update.remarks)
  request.addParameter('hourglassstatus', TYPES.VarChar, req.body.update.hourglassstatus)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('Module', TYPES.VarChar, req.body.module)
  request.addParameter('orgid', TYPES.VarChar, req.body.descript)
  dbConnector.callProcedure(request)
}
function treatmentdetails (req, res) {
  var details = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(details)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    details.push(new Treatment.treatmentdetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selecttreatmentdetails')
  request.addParameter('id', TYPES.VarChar, req.body.id)
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('module', TYPES.VarChar, req.body.module)
  dbConnector.callProcedure(request)
}

function uploadtreatment (req, res) {
  var products = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'uploadtreatment')
  request.addParameter('id', TYPES.VarChar, req.body.actionid)
  if (req.file) {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('filelink', TYPES.VarChar, req.file.originalname)
  }
  dbConnector.callProcedure(request)
}

function rtphistory (req, res) {
  var record = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(record)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    record.push(new Treatment.rtphistory(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'rtphistory')
  request.addParameter('orgid', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}

function viewplandetails (req, res) {
  var record = []
  var request = new Request('dbo.Treatment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(record)
    }
  })
  request.on('row', function (columns) {
    record.push(new Treatment.viewplandetails(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'Selectaction')
  request.addParameter('orgid', TYPES.VarChar, req.body.org_id)
  request.addParameter('id', TYPES.VarChar, req.body.action_id)
  dbConnector.callProcedure(request)
}

var controller = {
  listtreatmentrisk: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id
    }
    listtreatmentrisk(req, res, product, 'dbo.Treatment')
  },
  cmlisttreatmentrisk: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id
    }
    listtreatmentrisk(req, res, product, 'dbo.Actionlibrary')
  },
  treatmentstatus: function (req, res) {
    treatmentstatus(req, res)
  },
  listriskreviewdetails: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: req.session.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchcom: req.body.searchcom,
      org_id: req.body.org_id
    }
    riskreviewfrequency(req, res, product)
  },
  treatmentdetails: function (req, res) {
    treatmentdetails(req, res)
  },
  uploadtreatment: function (req, res) {
    uploadtreatment(req, res)
  },
  rtphistory: function (req, res) {
    rtphistory(req, res)
  },
  viewplandetails: function (req, res) {
    viewplandetails(req, res)
  }

}
module.exports = controller
