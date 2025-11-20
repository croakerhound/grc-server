var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Soc_assessment = require('../models/soc_assessment')
var fs = require('fs')
var config = require('../config')
var Commonfile = require('../controllers/commontbfields')
var Identity = require('../models/identity')
var recordcount = require('../models/recordcount')
var json2xls = require('json2xls')
var pdf = require('html-pdf')
var Dashboardbuilder = require('../models/dashboardbuilder')
var AmlCft = require('../models/aml_cft')
var officegen = require('officegen')

var he = require('he')
function socProcessList (req, res, product) {
  var products = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.type === 'report_audit') {
        global.soc_audit_report = products
        global.reportType = req.body.reportType
        res.json(products)
      } else if (req.body.type === 'soc_process_report' || req.body.type === 'definition_report') {
        global.soc_background_report = products

        res.json(products)
      } else {
        getRecordCountsearch(req, res, product, function (count) { // calls for getting the row count
          res.json([{ standards: products, count: count, perpage: global.perpage }])// sending the response
        })
      }
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'risk') {
      products.push(new Soc_assessment.risk_list(columns))
    } else if (req.body.type === 'test_scripts') {
      products.push(new Soc_assessment.test_scripts(columns))
    } else if (req.body.type === 'audit_results') {
      products.push(new Soc_assessment.audit_results(columns))
    } else if (req.body.type === 'report_audit') {
      products.push(new Soc_assessment.report_audit(columns))
    } else if (req.body.type === 'definition' || req.body.type === 'definition_report') {
      products.push(new Soc_assessment.save_background(columns))
    } else if (req.body.type === 'aml_list_know_your_customer' || req.body.type === 'aml_list_mytask') {
      products.push(new AmlCft.aml_list_know_your_customer(columns))
    } else {
      products.push(new Soc_assessment.process_list(columns))
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'soc_process_list')
  request.addParameter('pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('pagesize', TYPES.VarChar, global.perpage)
  request.addParameter('sort', TYPES.VarChar, req.body.sort)
  if (req.body.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  }
  if (req.body.searchdescription !== '') {
    request.addParameter('Searchdescription', TYPES.VarChar, req.body.searchdescription)
  }
  request.addParameter('user_id', TYPES.Int, req.body.userid)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('soc_process_id', TYPES.Int, req.body.soc_process_id)
  dbConnector.callProcedure(request)
}

function getRecordCountsearch (req, res, product, cb) {
  var record = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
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
  request.addParameter('StatementType', TYPES.VarChar, 'Search')
  if (req.body.searchkey && req.body.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  }
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('user_id', TYPES.Int, req.body.userid)
  dbConnector.callProcedure(request)
}
function saveSocProcess (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'save_soc_process')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)

  request.addParameter('location', TYPES.VarChar, req.body.location)
  request.addParameter('process', TYPES.VarChar, req.body.process)
  if (req.body.process_owner) {
    request.addParameter('process_owner', TYPES.VarChar, req.body.process_owner.id)
  }
  if (req.body.entity_detail) {
    request.addParameter('entity', TYPES.Int, req.body.entity_detail.id)
  }
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('scoped_in', TYPES.VarChar, req.body.scoped_in)
  request.addParameter('observation', TYPES.VarChar, req.body.observation)
  dbConnector.callProcedure(request)
}
function saveProcessSteps (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'save_process_steps')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('date_validated', TYPES.VarChar, req.body.date_validated)
  request.addParameter('prepared_by', TYPES.VarChar, req.body.prepared_by)
  request.addParameter('step_content', TYPES.VarChar, req.body.step_content)
  request.addParameter('validated_by', TYPES.VarChar, req.body.validated_by)
  request.addParameter('soc_process_id', TYPES.VarChar, req.body.soc_process_id)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}
function saveSamplingMethodology (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (req.body.type === 'list_testing_methodology') {
        global.soc_background_report2 = validationid
      }
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'list_testing_methodology') {
      validationid.push(new Soc_assessment.list_methodology(columns))
    } else {
      validationid.push(new Identity(columns))
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'save_sampling_methodology')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('frequency', TYPES.VarChar, req.body.frequency)
  request.addParameter('sample_size', TYPES.VarChar, req.body.sample_size)
  request.addParameter('user_id', TYPES.Int, req.body.user_id)
  request.addParameter('soc_testing_methodology_id', TYPES.Int, req.body.soc_testing_methodology_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('id', TYPES.VarChar, req.body.id)
  dbConnector.callProcedure(request)
}

function socFlowchartUpload (req, res, spName) {
  var theme = [{ filename: req.file.filename }]
  var filesize = ((req.file.size) / (1024 * 1024)).toFixed(2)
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_flowchart_upload')
  request.addParameter('soc_process_id', TYPES.Int, req.body.soc_process_id)
  request.addParameter('sectionname', TYPES.VarChar, req.body.sectionname)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('filesize', TYPES.VarChar, filesize)
  request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
  request.addParameter('approved_on', TYPES.VarChar, req.body.approved_on)
  dbConnector.callProcedure(request)
}
function listProcessSteps (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Soc_assessment.list_process_steps(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'list_process_steps')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('soc_process_id', TYPES.VarChar, req.body.soc_process_id)
  dbConnector.callProcedure(request)
}

function socProcessDetails (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Soc_assessment.soc_process_details(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_process_details')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  request.addParameter('soc_process_id', TYPES.VarChar, req.body.soc_process_id)
  dbConnector.callProcedure(request)
}
function socSaveApprovedOn (req, res) {
  var theme = []

  var request = new Request('dbo.Soc_assessment', function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'soc_save_approved_on')
  request.addParameter('soc_process_id', TYPES.Int, req.body.soc_process_id)
  request.addParameter('approved_by', TYPES.Int, req.body.approved_by)
  request.addParameter('approved_on', TYPES.VarChar, req.body.approved_on)
  dbConnector.callProcedure(request)
}

function saveSocRisk (req, res) {
  var validationid = []
  var request = new Request('dbo.Soc_assessment', function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.json(validationid)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    validationid.push(new Identity(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'save_soc_risk')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('riskdescription', TYPES.VarChar, req.body.riskdescription)
  request.addParameter('risk_owner', TYPES.VarChar, req.body.risk_owner.id)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('soc_process_id', TYPES.Int, req.body.soc_process_id)
  dbConnector.callProcedure(request)
}
function deleteSocRisk (req, res) {
  var theme = []

  var request = new Request('dbo.Soc_assessment', function (err8, rowCount) {
    if (err8) {
      console.log(err8)
      res.status(500).json({ error: err8 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'delete_soc_risk')
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('type', TYPES.VarChar, req.body.type)

  dbConnector.callProcedure(request)
}
function socProcesses (req, res) {
  var products = []

  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      console.log('productsproducts', products)
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Soc_assessment.process_list(columns))
  })
  console.log('req.body.orgidreq.body.orgid', req.body.orgid)
  request.addParameter('StatementType', TYPES.VarChar, 'soc_processes')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}
function socAddorgcontrol (req, res, details) {
  var countername = 'soc_managecontrol'
  var prefix = details.prefix + '-' + config.bdo_soc_control_prefix
  Commonfile.counteridorganisation(req, res, countername, prefix, details.org_id, function (count) {
    var counter = count[0]
    var referenceno = count[1]
    var products = []
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    var ip = req.session.ipaddress
    var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        res.json(products)
        for (var j in req.body.processes) {
          socAddControlProcess(req, res, req.body.processes[j], products[0].id, function (output2) {
            // This is intentional
          })
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Identity(columns))
    })
    request.addParameter('Name', TYPES.VarChar, countername)
    request.addParameter('Referenceno', TYPES.VarChar, referenceno)
    request.addParameter('organisation_id', TYPES.VarChar, details.org_id)
    request.addParameter('Referencecount', TYPES.VarChar, counter)
    request.addParameter('StatementType', TYPES.VarChar, 'soc_addorgcontrol')
    request.addParameter('Description', TYPES.VarChar, details.description)
    request.addParameter('Title', TYPES.VarChar, details.title)
    request.addParameter('Objective_id', TYPES.Int, details.objective)
    request.addParameter('Languageid', TYPES.VarChar, details.languageid)
    request.addParameter('Createddate', TYPES.VarChar, isodate)
    request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('Createdip', TYPES.VarChar, ip)
    request.addParameter('Module', TYPES.VarChar, req.body.module)
    dbConnector.callProcedure(request)
  })
}
function socAddControlProcess (req, res, opportunities, controlId, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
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
  request.addParameter('StatementType', TYPES.VarChar, 'add_control_process')
  if (req.body.type === 'management_assertion') {
    request.addParameter('soc_process_id', TYPES.VarChar, opportunities.name.id)
    request.addParameter('oppid', TYPES.VarChar, opportunities.id)
    request.addParameter('delete', TYPES.VarChar, opportunities.deleted)
  } else {
    if(opportunities.selected_process){
      if (opportunities.selected_process.new_user) {
        request.addParameter('assign_user_name', TYPES.VarChar, opportunities.selected_process.Name)
      } else {
        request.addParameter('soc_process_id', TYPES.VarChar, opportunities.selected_process.id)
      }
    }
    request.addParameter('oppid', TYPES.VarChar, opportunities.id)
    request.addParameter('delete', TYPES.VarChar, opportunities.deleted)
  }
  request.addParameter('control_id', TYPES.Int, controlId)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function allSocRisks (req, res) {
  var products = []

  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(products)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    products.push(new Soc_assessment.risk_list(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, 'all_soc_risks')
  request.addParameter('organisation_id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function controlProcessDetails (req, res) {
  var products = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Soc_assessment.control_process_details(columns, req.body.type))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'control_process_details')
  request.addParameter('control_id', TYPES.Int, req.body.control_id)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function socProcessControlList (req, res) {
  var products = []
  var request = new Request('dbo.Soc_assessment', function (err9, rowCount) {
    if (err9) {
      console.log(err9)
      res.status(500).json({ error: err9 })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.send(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Soc_assessment.soc_process_control_list(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_process_control_list')
  request.addParameter('soc_process_id', TYPES.Int, req.body.soc_process_id)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  dbConnector.callProcedure(request)
}
function saveBackground (req, res) {
  var products = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (req.body.type === 'list' || req.body.type === 'list_testing_methodology') {
        global.soc_background_report = products
      }

      res.send(products)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'list' || req.body.type === 'list_testing_methodology') {
      products.push(new Soc_assessment.save_background(columns))
    } else {
      products.push(new Identity(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'save_background')
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('description', TYPES.VarChar, req.body.description)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('user_id', TYPES.Int, req.body.user_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('id', TYPES.Int, req.body.id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  dbConnector.callProcedure(request)
}
function socBackgroundDownload (req, res) {
  if (req.query.type === 'word' || req.query.type === 'process_word' || req.query.type === 'definition_word' || req.query.type === 'methodology_word') {
    var docx = officegen('docx')
    docx.setDocSubject('SOC Report')
    docx.setDocKeywords('keywords')
    docx.setDescription('Description')
    if (req.query.type === 'process_word') {
      var headings = ['Entity/unit', 'Location', 'Process', 'Process owner', 'Scoped in']
    } else if (req.query.type === 'definition_word') {
      headings = ['Keywords', 'Definition']
    } else {
      headings = ['Title', 'Description']
    }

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
    var value = 0

    for (let soc_background of global.soc_background_report) {
    
      if (req.query.type === 'process_word') {
        if (soc_background.scoped_in === true) {
          soc_background.scoped_in2 = 'Yes'
        }
        value = value + 1
        table[value] = []
        table[value].push({
          val: soc_background.entity,
          opts: { color: '000000', sz: 16 }
        }, {
          val: soc_background.location,
          opts: { color: '000000', sz: 16 }
        },
        {
          val: soc_background.process,
          opts: { color: '000000', sz: 16 }
        },
        {
          val: soc_background.process_owner.Name,
          opts: { color: '000000', sz: 16 }
        },
        {
          val: soc_background.scoped_in2,
          opts: { color: '000000', sz: 16 }
        })
      } else {
        if (req.query.type === 'word' || req.query.type === 'methodology_word') {
          if (soc_background.description) {
            soc_background.text2 = (soc_background.description).replace(/<[^>]+>/g, '')
            soc_background.text = he.decode(soc_background.text2)
          }
        } else {
          soc_background.text = soc_background.description
        }
        value = value + 1
        table[value] = []
        table[value].push({
          val: soc_background.title,
          opts: { color: '000000', sz: 16 }
        }, {
          val: soc_background.text,
          opts: { color: '000000', sz: 16 }
        })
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
    if (global.soc_background_report == '') {
      var pObj = docx.createP()
      pObj.options.align = 'center'
      pObj.addText('No items to display', { font_size: 12, padding: 20, color: 'ff0000' })
    }

    if (req.query.type === 'methodology_word') {
      var headings2 = ['Frequency of control activity', 'Minimum sample size for 12 months']
      var table2 = [[]]
      for (r in headings2) {
        table2[0].push({
          val: headings2[r],
          opts: {
            b: true,
            sz: '20',
            color: '000000',
            fontFamily: 'Trebuchet MS'
          }
        })
      }
      var value2 = 0
      for (var i in global.soc_background_report2) {
        value2 = value2 + 1
        table2[value2] = []
        table2[value2].push({
          val: global.soc_background_report2[i].frequency,
          opts: { color: '000000', sz: 16 }
        }, {
          val: global.soc_background_report2[i].sample_size,
          opts: { color: '000000', sz: 16 }
        })
      }
      var tableStyle2 = {
        tableColWidth: 1470,
        tableSize: 12,
        tableColor: 'ada',
        tableAlign: 'left',
        tableFontFamily: 'Trebuchet MS',
        borders: true
      }

      docx.createTable(table2, tableStyle2)
    }
    docx.on('finalize', function (written) {
      console.log('Finish to create Word file.\nTotal bytes created: ' + written + '\n')
    })
    docx.on('error', function (err) {
      console.log(err)
    })
    res.writeHead(200, {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.documentml.document',
      'Content-disposition': 'attachment; filename=soc_report.docx'
    })
    docx.generate(res)
  }
  if (req.query.type === 'pdf' || req.query.type === 'process_pdf' || req.query.type === 'definition_pdf' || req.query.type === 'methodology_pdf') {
    var htmlcode = '<!DOCTYPE html><html><body>'
    htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
    '<h4>SOC Report</h4></span>'
    htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
    "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;'>"
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
    if (req.query.type === 'process_pdf') {
      headings = [{ width: '20%', title: 'Entity/unit' }, { width: '20%', title: 'Location' }, { width: '20%', title: 'Process' }, { width: '20%', title: 'Process owner' }, { width: '20%', title: 'Scoped in' }]
    } else if (req.query.type === 'definition_pdf') {
      headings = [{ width: '40%', title: 'Keywords' }, { width: '50%', title: 'Definition' }]
    } else {
      headings = [{ width: '40%', title: 'Title' }, { width: '50%', title: 'Description' }]
    }

    for (var k in headings) {
      htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + headings[k].width +
      "%;word-break:normal;'>" + headings[k].title + '&nbsp;</th>'
    }
    htmlcode += '</tr>'
    if (global.soc_background_report == '') {
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
      "word-break:break-all;color:red'>No items to display</td>"
      htmlcode += '</tr>'
    } else {
      if (req.query.type === 'process_pdf') {
        (global.soc_background_report).forEach(function (data, i4) {
          if (data.entity == null) {
            data.entity = ''
          }
          if (data.location == null) {
            data.location = ''
          }
          if (data.process == null) {
            data.process = ''
          }
          if (data['process_owner.Name'] == null) {
            data['process_owner.Name'] = ''
          }
          if (data.scoped_in == null) {
            data.scoped_in = ''
          }
          htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.entity + '</td>'
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.location + '</td>'
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.process + '</td>'
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.process_owner.Name + '</td>'
          if (data.scoped_in && data.scoped_in!= "0") {
            htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
            'Yes' + '</td>'
          } else {
            htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
            '' + '</td>'
          }

          htmlcode += '</tr>'
        })
      } else {
        (global.soc_background_report).forEach(function (data, i4) {
          if (data.title == null) {
            data.title = ''
          }
          if (data.description == null) {
            data.description = ''
          }
          htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.title + '</td>'
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.description + '</td>'
          htmlcode += '</tr>'
        })
      }
    }
    htmlcode += '</table>'
    if (req.query.type === 'methodology_pdf') {
      htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
      "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;'>"
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
      headings = [{ width: '40%', title: 'Frequency of control activity' }, { width: '50%', title: 'Minimum sample size for 12 months' }]

      for (k in headings) {
        htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + headings[k].width +
        "%;word-break:normal;'>" + headings[k].title + '&nbsp;</th>'
      }
      htmlcode += '</tr>'
      if (global.soc_background_report2 == '') {
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
        htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
        "word-break:break-all;color:red'>No items to display</td>"
        htmlcode += '</tr>'
      } else {
        (global.soc_background_report2).forEach(function (data, i4) {
          if (data.frequency == null) {
            data.frequency = ''
          }
          if (data.sample_size == null) {
            data.sample_size = ''
          }
          htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.frequency + '</td>'
          htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
          data.sample_size + '</td>'
          htmlcode += '</tr>'
        })
      }
      htmlcode += '</table>'
    }

    htmlcode += '</body></html>'
    var options = {
      format: 'Table'
    }
    pdf.create(htmlcode, options).toFile('./uploads/soc_backgroundreport.pdf', function (err, pdf2) {
      if (err) {
        throw err
      } else {
        var data = fs.readFileSync('./uploads/soc_backgroundreport.pdf')
        res.contentType('application/pdf')
        res.send(data)
        fs.unlink('./uploads/soc_backgroundreport.pdf', function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted soc_backgroundreport')
        })
      }
    })
  }
}
function socAuditDownload (req, res) {
  if (global.reportType === 'excel') {
    if (global.soc_audit_report == '') {
      global.soc_audit_report = [{ 'No items to display': '' }]
    }
    var keys = []
    for (var i in global.soc_audit_report) {
      for (var k in global.soc_audit_report[i]) {
        if (!keys.includes(k)) {
          keys.push(k)
        }
      }
    }
    var xls = json2xls(global.soc_audit_report, {
      fields: keys
    })
    var filePath = 'uploads/Audit_Results_Report.xlsx'
    fs.writeFileSync(filePath, xls, 'binary')
    res.writeHead(200, {
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': 'attachment; filename=Audit_Results_Report.xlsx;'
    })
    var readStream = fs.createReadStream(filePath)
    readStream.pipe(res)
    fs.unlink(filePath, function (error) {
      if (error) {
        throw error
      }
      console.log('Deleted Audit Result report')
    })
  }

  if (global.reportType === 'pdf') {
    var htmlcode = '<!DOCTYPE html><html><body>'
    htmlcode += "<span style='text-align:center;margin:0px 0px 2px 0px;padding:0px;font-size:10px'>" +
    '<h4>Audit Results Report</h4></span>'
    htmlcode += "<table style='text-align: center;padding:5px;border: 1px solid #ddd;font-size:8px;" +
    "border-spacing: 0;border-collapse: collapse;margin:2px 0px 0px 2px;'>"
    htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;padding:2.5px'>"
    var headings = [{ width: '20%', title: 'Process' }, { width: '15%', title: 'Control Objective' }, { width: '15%', title: 'Control Title' }, { width: '15%', title: 'Test Scripts' }, { width: '10%', title: 'Design Adequacy' }, { width: '10%', title: 'Operating Effectiveness' }, { width: '15%', title: 'Audit observations' }]
    for (k in headings) {
      htmlcode += "<th style='border: 1px solid #ddd;text-align:center;padding:2.5px;width:" + headings[k].width +
      "%;word-break:normal;'>" + headings[k].title + '&nbsp;</th>'
    }
    htmlcode += '</tr>'
    if (global.soc_audit_report == '') {
      htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"
      htmlcode += "<td colspan='8' style='text-align:center;border: 1px solid #ddd;padding:2.5px;" +
      "word-break:break-all;color:red'>No items to display</td>"
      htmlcode += '</tr>'
    } else {
      (global.soc_audit_report).forEach(function (data, i4) {
        if (data.Process == null) {
          data.Process = ''
        }
        if (data['Control Objective'] == null) {
          data['Control Objective'] = ''
        }
        if (data['Control Title'] == null) {
          data['Control Title'] = ''
        }
        if (data['Test Scripts'] == null) {
          data['Test Scripts'] = ''
        }
        if (data['Design Adequacy'] == null) {
          data['Design Adequacy'] = ''
        }
        if (data['Operating Effectiveness'] == null) {
          data['Operating Effectiveness'] = ''
        }
        if (data['Audit observations'] == null) {
          data['Audit observations'] = ''
        }
        htmlcode += "<tr style='border-spacing: 0;border-collapse: collapse;border: 1px solid #ddd;'>"

        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data.Process + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Control Objective'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Control Title'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Test Scripts'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Design Adequacy'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Operating Effectiveness'] + '</td>'
        htmlcode += "<td style='text-align:center;border: 1px solid #ddd;padding:2.5px;word-break:break-all;'>" +
        data['Audit observations'] + '</td>'

        htmlcode += '</tr>'
      })
    }
    htmlcode += '</table>'
    htmlcode += '</body></html>'
    var options = {
      format: 'Table'
    }
    pdf.create(htmlcode, options).toFile('./uploads/soc_auditreport.pdf', function (err, pdf2) {
      if (err) {
        throw err
      } else {
        var data = fs.readFileSync('./uploads/soc_auditreport.pdf')
        res.contentType('application/pdf')
        res.send(data)
        fs.unlink('./uploads/soc_auditreport.pdf', function (error) {
          if (error) {
            throw error
          }
          console.log('Deleted soc_auditreport')
        })
      }
    })
  }
}
function socControlpiechart (req, res) {
  var controls = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      
      socControlpiechartdetailsdashboard(req, res, controls)
      
    }
  })
  request.on('row', function (columns) {
    controls.push(new Dashboardbuilder.Controlpiechart(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_Controlpiechart')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function socControlpiechartdetailsdashboard (req, res, control) {
  var getanswersstatus = []
  var j
  var i
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      for (j in getanswersstatus) {
        if (!getanswersstatus[j].identifier && getanswersstatus[j].questioncreateddate) {
          getanswersstatus[j].identifier = 'fail'
        }
      }
      for (i in control) {
        var flag = false
        for (var m in getanswersstatus) {
          if (getanswersstatus[m].control_id === control[i].control_id) {
            if (getanswersstatus[m].identifier === 'minor_fail' || getanswersstatus[m].identifier === 'major_fail' || getanswersstatus[m].identifier === 'fail') {
              control[i].status = 'Failed'
              break
            } else {
              if (getanswersstatus[m].identifier === 'pass') {
                control[i].status = 'Passed'
              } else {
                flag = true
              }
            }
          }
        }
        if (flag === true && control[i].status !== 'Failed') {
          control[i].status = 'Pending'
        }
      }
      res.json(control)
    }
  })
  request.on('row', function (columns) {
    getanswersstatus.push(new Dashboardbuilder.openforcontrolstatusanswered2(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_controlpiechartdetailsdashboard')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  dbConnector.callProcedure(request)
}

function socControlDetails (req, res, manageriskId, details) {
  var answerdetails = []
  var request = new Request('dbo.Soc_assessment', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      res.json(answerdetails)
    }
  })
  request.on('row', function (columns) {
    answerdetails.push(new Soc_assessment.soc_control_details(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'soc_control_details')
  request.addParameter('orgid', TYPES.VarChar, req.body.orgid)
  request.addParameter('control_id_array', TYPES.VarChar, (req.body.control_id_array).toString())
  dbConnector.callProcedure(request)
}

var controller = {
  save_soc_process: function (req, res) {
    saveSocProcess(req, res)
  },
  soc_process_list: function (req, res) {
    socProcessList(req, res)
  },
  save_process_steps: function (req, res) {
    saveProcessSteps(req, res)
  },
  list_process_steps: function (req, res) {
    listProcessSteps(req, res)
  },
  soc_flowchart_upload: function (req, res) {
    socFlowchartUpload(req, res)
  },
  soc_process_details: function (req, res) {
    socProcessDetails(req, res)
  },
  soc_save_approved_on: function (req, res) {
    socSaveApprovedOn(req, res)
  },
  save_soc_risk: function (req, res) {
    saveSocRisk(req, res)
  },
  delete_soc_risk: function (req, res) {
    deleteSocRisk(req, res)
  },
  soc_processes: function (req, res) {
    socProcesses(req, res)
  },
  soc_addorgcontrol: function (req, res) {
    var details = {
      org_id: req.body.org_id,
      description: req.body.description,
      title: req.body.title,
      objective: req.body.objective,
      languageid: req.body.languageid,
      prefix: req.body.prefix

    }
    socAddorgcontrol(req, res, details)
  },
  all_soc_risks: function (req, res) {
    allSocRisks(req, res)
  },
  control_process_details: function (req, res) {
    controlProcessDetails(req, res)
  },
  soc_add_control_process: function (req, res) {
    if (req.body.type === 'management_assertion') {
      for (var j in req.body.management_assertion) {
        socAddControlProcess(req, res, req.body.management_assertion[j], req.body.id, function (output2) {
          // This is intentional
        })
      }
    } else {
      for (j in req.body.processes) {
        socAddControlProcess(req, res, req.body.processes[j], req.body.id, function (output2) {
          // This is intentional
        })
      }
    }
    res.json([])
  },
  soc_process_control_list: function (req, res) {
    socProcessControlList(req, res)
  },
  soc_audit_download: function (req, res) {
    socAuditDownload(req, res)
  },
  soc_background_download: function (req, res) {
    socBackgroundDownload(req, res)
  },
  save_background: function (req, res) {
    saveBackground(req, res)
  },
  save_sampling_methodology: function (req, res) {
    saveSamplingMethodology(req, res)
  },
  soc_controlpiechart: function (req, res) {
    socControlpiechart(req, res)
  },
  soc_control_details: function (req, res) {
    socControlDetails(req, res)
  }
}
module.exports = controller
