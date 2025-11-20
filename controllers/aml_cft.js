var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var Aml_cft = require('../models/aml_cft')
var recordcount = require('../models/recordcount')
var Commonfile = require('../controllers/commontbfields')
var forEach = require('async-foreach').forEach
var nodemailer = require('nodemailer')
var config = require('../config')

function amlSaveGovernance (req, res, product) {
  var products = []

  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'aml_save' || req.body.type === 'aml_save_description' || req.body.type === 'aml_job' || req.body.type === 'aml_organogram' || req.body.type === 'aml_delete') {
      products.push(new Aml_cft.aml_save_governance(columns))
    } else if (req.body.type === 'aml_list') {
      products.push(new Aml_cft.aml_list(columns))
    } else if (req.body.type === 'aml_list_description') {
      products.push(new Aml_cft.aml_list_description(columns))
    } else if (req.body.type === 'aml_list_role') {
      products.push(new Aml_cft.aml_list_role(columns))
    } else if (req.body.type === 'aml_list_job_documents') {
      products.push(new Aml_cft.aml_list_job_documents(columns))
    } else if (req.body.type === 'aml_list_organogram_documents') {
      products.push(new Aml_cft.aml_list_organogram_documents(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'aml_save_governance')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('title', TYPES.VarChar, req.body.title)
  request.addParameter('id', TYPES.Int, req.body.id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, 1)
  request.addParameter('aml_governance_id', TYPES.Int, req.body.aml_governance_id)
  request.addParameter('description', TYPES.VarChar, req.body.description)

  if (req.body.type === 'aml_job' || req.body.type === 'aml_organogram') {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
    console.log('req.body.document_id', req.body.document_id)
    if (req.body.document_id) {
      request.addParameter('document_id', TYPES.Int, req.body.document_id)
    }
  }
  dbConnector.callProcedure(request)
}

function amlKnowYourCustomer (req, res, product) {
  var products = []

  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)

      if ((req.body.type === 'individual_face_to_face_applications_residents' || req.body.type === 'individual_face_to_face_applications_non_residents' || req.body.type === 'individual_none_face_to_face_applications_personal' || req.body.type === 'local_companies' || req.body.type === 'foreign_companies' || req.body.type === 'trusts') && req.body.compliance_manager) {
        if (req.body.compliance_manager && req.body.compliance_manager.id) {
          mailtoComplianceManager(req, res, req.body.compliance_manager.id, req.body.name, 'AML_KNOW_YOUR_CUSTOMER')
        }
      }
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'aml_save_know_your_customer' || req.body.type === 'individual_face_to_face_applications_residents' || req.body.type === 'individual_face_to_face_applications_non_residents' || req.body.type === 'individual_none_face_to_face_applications_personal' || req.body.type === 'local_companies' || req.body.type === 'foreign_companies' || req.body.type === 'trusts') {
      products.push(new Aml_cft.aml_save_governance(columns))
    }
    if (req.body.type === 'aml_list_customer_details') {
      products.push(new Aml_cft.aml_list_customer_details(columns))
    }
    if (req.body.type === 'aml_list_directors_details') {
      products.push(new Aml_cft.aml_list_directors_details(columns))
    }
    if (req.body.type === 'aml_list_document_details') {
      products.push(new Aml_cft.aml_list_document_details(columns))
    }
    if (req.body.type === 'aml_list_document_proof') {
      products.push(new Aml_cft.aml_list_document_proof(columns))
    }
    if (req.body.type === 'aml_list_local_companies_document_proof') {
      products.push(new Aml_cft.aml_list_local_companies_document_proof(columns))
    }
    if (req.body.type === 'aml_list_trained_users') {
      products.push(new Aml_cft.aml_list_trained_users(columns))
    }
    if (req.body.type === 'aml_list_bar_chart') {
      products.push(new Aml_cft.aml_save_governance(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'aml_know_your_customer')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('user_id', TYPES.Int, req.body.userid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('id', TYPES.Int, req.body.id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, 1)
  if (req.body.type === 'individual_face_to_face_applications_residents') {
    request.addParameter('name', TYPES.VarChar, req.body.name)
    request.addParameter('surname', TYPES.VarChar, req.body.surname)
    request.addParameter('national_identity_card_number', TYPES.VarChar, req.body.national_identity_card_number)
    request.addParameter('marital_name', TYPES.VarChar, req.body.marital_name)
    request.addParameter('gender', TYPES.VarChar, req.body.gender)
    request.addParameter('dob', TYPES.VarChar, req.body.dob)
    request.addParameter('permanent_residential_address', TYPES.VarChar, req.body.permanent_residential_address)
    request.addParameter('nature_of_business', TYPES.VarChar, req.body.nature_of_business)
    request.addParameter('financial_transactions', TYPES.VarChar, req.body.financial_transactions)
    request.addParameter('beneficial_relationship', TYPES.VarChar, req.body.beneficial_relationship)
  } else if (req.body.type === 'local_companies' || req.body.type === 'foreign_companies') {
    request.addParameter('name', TYPES.VarChar, req.body.name)
    request.addParameter('legal_form', TYPES.VarChar, req.body.legal_form)
    request.addParameter('status_and_proof', TYPES.VarChar, req.body.status_and_proof)
    request.addParameter('address', TYPES.VarChar, req.body.address)
    request.addParameter('list_of_authorised_signatories', TYPES.VarChar, req.body.list_of_authorised_signatories)

    request.addParameter('telephone', TYPES.VarChar, req.body.telephone)
    request.addParameter('date_of_incorporation', TYPES.VarChar, req.body.date_of_incorporation)
    request.addParameter('business_registration_number', TYPES.VarChar, req.body.business_registration_number)
    request.addParameter('nature', TYPES.VarChar, req.body.nature)
    request.addParameter('type_of_business', TYPES.VarChar, req.body.type_of_business)
    request.addParameter('category', TYPES.VarChar, req.body.category)
    request.addParameter('company_number', TYPES.VarChar, req.body.company_number)
  } else if (req.body.type === 'trusts') {
    request.addParameter('name', TYPES.VarChar, req.body.name)
    request.addParameter('address', TYPES.VarChar, req.body.address)
    request.addParameter('country', TYPES.VarChar, req.body.country)
    request.addParameter('nature', TYPES.VarChar, req.body.nature)
    request.addParameter('purpose', TYPES.VarChar, req.body.purpose)
    request.addParameter('objects', TYPES.VarChar, req.body.objects)
    request.addParameter('beneficiaries', TYPES.VarChar, req.body.beneficiaries)
    request.addParameter('authority_mandate', TYPES.VarChar, req.body.authority_mandate)
  } else if (req.body.type === 'individual_face_to_face_applications_non_residents' || req.body.type === 'individual_none_face_to_face_applications_personal') {
    request.addParameter('name', TYPES.VarChar, req.body.name)
    request.addParameter('surname', TYPES.VarChar, req.body.surname)
    request.addParameter('address', TYPES.VarChar, req.body.address)

    request.addParameter('mailing_address', TYPES.VarChar, req.body.mailing_address)

    request.addParameter('telephone', TYPES.VarChar, req.body.telephone)
    request.addParameter('nationality', TYPES.VarChar, req.body.nationality)
    request.addParameter('dob', TYPES.VarChar, req.body.dob)
    request.addParameter('place_of_birth', TYPES.VarChar, req.body.place_of_birth)
    request.addParameter('occupation', TYPES.VarChar, req.body.occupation)
    request.addParameter('independent_bank_reference', TYPES.VarChar, req.body.independent_bank_reference)
    if (req.body.type === 'individual_none_face_to_face_applications_personal') {
      request.addParameter('passport_details', TYPES.VarChar, req.body.passport_details)
      request.addParameter('country', TYPES.VarChar, req.body.country)
      request.addParameter('issue_date', TYPES.VarChar, req.body.issue_date)
      request.addParameter('expiry_date', TYPES.VarChar, req.body.expiry_date)
    }
  } else {
    request.addParameter('name', TYPES.VarChar, req.body.name)
    request.addParameter('surname', TYPES.VarChar, req.body.surname)
    request.addParameter('address', TYPES.VarChar, req.body.address)
    request.addParameter('dob', TYPES.VarChar, req.body.dob)
    request.addParameter('place_of_birth', TYPES.VarChar, req.body.place_of_birth)
    request.addParameter('nationality', TYPES.VarChar, req.body.nationality)
    request.addParameter('gender', TYPES.VarChar, req.body.gender)
    request.addParameter('passport_no', TYPES.VarChar, req.body.passport_no)
    request.addParameter('email_address', TYPES.VarChar, req.body.email_address)
    request.addParameter('occupation', TYPES.VarChar, req.body.occupation)
    request.addParameter('name_of_employee', TYPES.VarChar, req.body.name_of_employee)
    request.addParameter('business_owner', TYPES.VarChar, req.body.business_owner)
    request.addParameter('business_owner_surname', TYPES.VarChar, req.body.business_owner_surname)
    request.addParameter('business_name', TYPES.VarChar, req.body.business_name)
    request.addParameter('contact_number', TYPES.VarChar, req.body.contact_number)
    request.addParameter('business_address', TYPES.VarChar, req.body.business_address)
    request.addParameter('business_email_address', TYPES.VarChar, req.body.business_email_address)
    request.addParameter('type_of_business', TYPES.VarChar, req.body.type_of_business)
    request.addParameter('date_of_registration', TYPES.VarChar, req.body.date_of_registration)
    request.addParameter('date_of_incorporation', TYPES.VarChar, req.body.date_of_incorporation)
    request.addParameter('registration_date', TYPES.VarChar, req.body.registration_date)
    request.addParameter('next_review_date', TYPES.VarChar, req.body.next_review_date)
  }

  if (req.body.type_of_customer) {
    request.addParameter('type_of_customer', TYPES.Int, req.body.type_of_customer.id)
  }
  if (req.body.compliance_manager) {
    request.addParameter('compliance_manager', TYPES.Int, req.body.compliance_manager.id)
  }
  if (req.body.type === 'aml_list_document_proof' || req.body.type === 'aml_list_local_companies_document_proof') {
    request.addParameter('customer_ids', TYPES.VarChar, (req.body.customer_ids).toString())
  }
  if (req.body.type === 'aml_list_trained_users') {
    request.addParameter('training_ids', TYPES.VarChar, (req.body.training_ids).toString())
  }
  if (req.body.type === 'aml_approve_know_your_customer' || req.body.type === 'approve_customer_document' || req.body.type === 'approve_risk_profiling') {
    request.addParameter('aml_know_your_customer_id', TYPES.Int, req.body.aml_know_your_customer_id)
    request.addParameter('approved', TYPES.VarChar, 'yes')
    request.addParameter('aml_customer_document_id', TYPES.Int, req.body.aml_customer_document_id)
  }
  dbConnector.callProcedure(request)
}

function amlAddDocuments (req, res, document, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'aml_list_documents') {
      products.push(new Aml_cft.aml_list_documents(columns))
    } else if (req.body.type === 'aml_list_risk_rating') {
      products.push(new Aml_cft.aml_list_risk_rating(columns))
    } else if (req.body.type === 'aml_type_of_customer') {
      products.push(new Aml_cft.aml_type_of_customer(columns))
    } else if (req.body.type === 'aml_list_risk_band') {
      products.push(new Aml_cft.aml_list_risk_rating(columns))
    } else {
      products.push(new Aml_cft.aml_save_governance(columns))
    }
  })

  request.addParameter('StatementType', TYPES.VarChar, 'aml_add_documents')
  request.addParameter('name', TYPES.VarChar, document.name)
  request.addParameter('id', TYPES.VarChar, document.id)
  request.addParameter('delete', TYPES.VarChar, document.deleted)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  if (req.body.type === 'aml_list_documents') {
    request.addParameter('document_type', TYPES.VarChar, req.body.document_type)
  }
  if (req.body.type === 'aml_upload_document' || req.body.type === 'aml_upload_local_companies_document' || req.body.type === 'aml_upload_local_companies_identity_card') {
    request.addParameter('customer_id', TYPES.Int, req.body.customer_id)
    request.addParameter('upload_id', TYPES.Int, req.body.upload_id)
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
    if (req.body.review_date != 'undefined' && req.body.review_date != null) {
      request.addParameter('review_date', TYPES.VarChar, req.body.review_date)
    } else {
      request.addParameter('review_date', TYPES.VarChar, null)
    }
  }
  if (req.body.type === 'aml_update_reviewdate') {
    request.addParameter('customer_id', TYPES.Int, req.body.customer_id)
    request.addParameter('upload_id', TYPES.Int, document.upload_id)
    request.addParameter('review_date', TYPES.VarChar, document.review_date)
  }

  if (req.body.type === 'aml_add_risk_band' || req.body.type === 'aml_add_risk_rating') {
    request.addParameter('color_code', TYPES.VarChar, document.font_colorcode)
    request.addParameter('text_colorcode', TYPES.VarChar, document.text_colorcode)
    request.addParameter('range1', TYPES.VarChar, document.range1)
    request.addParameter('range2', TYPES.VarChar, document.range2)
  }
  if (req.body.type === 'aml_documents') {
    console.log('req.body.document_type', req.body.document_type)
    request.addParameter('document_type', TYPES.VarChar, req.body.document_type)
  }
  if (req.body.type === 'aml_save_type_of_customer') {
    request.addParameter('upload_id', TYPES.Int, document.upload_id)
  }
  dbConnector.callProcedure(request)
}
function saveRiskProfilingAnswers (req, res, document, cb) {
  var products = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request('dbo.Aml_cft', function (error1, rowCount) {
    if (error1) {
      console.log(error1)
      res.status(500).json({ error: error1 })
    } else {
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Aml_cft.aml_save_governance(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'save_risk_profiling_answers')
  request.addParameter('customer_risk_questions_id', TYPES.VarChar, document.question_id)
  request.addParameter('aml_customer_risk_answer_id', TYPES.VarChar, document.selected_answer_id)
  request.addParameter('aml_risk_rating_id', TYPES.VarChar, req.body.aml_risk_rating_id)
  request.addParameter('total_weighted_score', TYPES.VarChar, req.body.total_weighted_score)
  request.addParameter('customer_id', TYPES.VarChar, req.body.customer_id)
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('Languageid', TYPES.VarChar, 1)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  dbConnector.callProcedure(request)
}
function amlRiskFactorsSelectmappingelem (req, res) {
  var mappingelem = []
  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      if (mappingelem[0] && mappingelem[0].attrid) {
        amlRiskFactorsList(req, res, mappingelem[0])
      } else {
        res.json([{ standards: [], count: 0, perpage: global.perpage }])
      }
    }
  })
  request.on('row', function (columns) {
    mappingelem.push(new Aml_cft.aml_risk_factors_selectmappingelem(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'aml_risk_factors_selectmappingelem')
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  request.addParameter('language', TYPES.VarChar, req.body.language)
  request.addParameter('organisation_id', TYPES.VarChar, req.body.org_id)
  dbConnector.callProcedure(request)
}
function amlRiskFactorsList (req, res, mappingelem) {
  var products = []
  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      getRecordCountsearch(req, res, mappingelem, function (count) { // calls for getting the row count
        res.json([{ standards: products, count: count, perpage: global.perpage }]) // sending the response
      })
    }
  })
  request.on('row', function (columns) {
    if (req.body.type === 'aml_list_trainig_details') {
      products.push(new Aml_cft.aml_list_trainig_details(columns))
    } else if (req.body.type === 'aml_list_transaction_details') {
      products.push(new Aml_cft.aml_list_transaction_details(columns))
    } else {
      products.push(new Aml_cft.aml_risk_factors_list(columns))
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, 'aml_risk_factors_list')
  request.addParameter('pagenumber', TYPES.VarChar, req.body.page_no)
  request.addParameter('pagesize', TYPES.VarChar, global.perpage)
  request.addParameter('sort', TYPES.VarChar, req.body.sort)
  if (req.body.searchkey !== '') {
    request.addParameter('Searchkey', TYPES.VarChar, req.body.searchkey)
  }
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('list', TYPES.VarChar, mappingelem.attrid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function getRecordCountsearch (req, res, mappingelem, cb) {
  var record = []
  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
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
  request.addParameter('list', TYPES.VarChar, mappingelem.attrid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}
function addAmlRiskFactorFun (req, res, products) {
  if (req.body.type === 'add_aml_training') {
    var dateLogger = new Date()
    var yearLogger = dateLogger.getFullYear()
    var monthLogger = dateLogger.getMonth() + 1
    var dtLogger = dateLogger.getDate()
    if (dtLogger < 10) {
      dtLogger = '0' + dtLogger
    }
    if (monthLogger < 10) {
      monthLogger = '0' + monthLogger
    }
    dateLogger = yearLogger + '_' + monthLogger + '_' + dtLogger
    var logger = require('logger').createLogger()

    logger = require('logger').createLogger('logs/aml_training' + dateLogger + '.log')

    forEach(req.body.userselected, function (user, index, arr) {
      var done = this.async();
      (function addItem (userId) {
        mailtoriskmoderatorAdminMail(req, res, userId, products[0].id, logger, function (count) {
          if (count) {
            done()
          }
        })
      })(user)
    }, function (notAborted, arr) {
      console.log('Email send to all aml users')
    })
  }
  if (req.body.type === 'add_aml_transaction' && req.body.compliance_manager) {
    mailtoComplianceManager(req, res, req.body.compliance_manager.id, req.body.title, 'AML_SUSPICIOUS_TRANSACTION_REPORTING')
  }
}
function addAmlRiskFactors (req, res, product) {
  var products = []

  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      addAmlRiskFactorFun(req, res, products)
      res.json(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Aml_cft.aml_save_governance(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'add_aml_risk_factors')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('simple_score', TYPES.Int, req.body.simple_score)
  request.addParameter('risk_type', TYPES.Int, req.body.risktype)
  request.addParameter('riskfactor', TYPES.Int, req.body.riskfactor)
  request.addParameter('id', TYPES.Int, req.body.id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, req.body.languageid)
  if (req.body.type === 'link_with_erm') {
    request.addParameter('org_risk_id', TYPES.Int, req.body.ermRiskId)
  }
  if (req.body.type === 'add_aml_training' || req.body.type === 'add_aml_transaction') {
    request.addParameter('title', TYPES.VarChar, req.body.title)
    request.addParameter('description', TYPES.VarChar, req.body.description)
    request.addParameter('training_date', TYPES.VarChar, req.body.training_date)
    request.addParameter('user_id', TYPES.Int, req.body.userid)
  } else if (req.body.type === 'aml_training_material' || req.body.type === 'aml_training_audience' || req.body.type === 'aml_suspicious_transaction') {
    request.addParameter('filename', TYPES.VarChar, req.file.filename)
    request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
  } else if (req.body.type === 'confirm_aml_training') {
    request.addParameter('user_id', TYPES.Int, req.body.userid)
  }
  if (req.body.type === 'add_aml_transaction') {
    if (req.body.status) {
      request.addParameter('status', TYPES.VarChar, req.body.status.id)
    }

    request.addParameter('str_type', TYPES.VarChar, req.body.str_type.id)
    request.addParameter('disclosure_form', TYPES.VarChar, req.body.disclosure_form)
    request.addParameter('location', TYPES.VarChar, req.body.location)
    request.addParameter('action', TYPES.VarChar, req.body.action)
    request.addParameter('date_filed', TYPES.VarChar, req.body.date_filed)
    request.addParameter('follow_up', TYPES.VarChar, req.body.follow_up)
    if (req.body.compliance_manager) {
      request.addParameter('compliance_manager', TYPES.Int, req.body.compliance_manager.id)
    }
  }
  dbConnector.callProcedure(request)
}
function mailtoriskmoderatorAdminMail (req, res, userId, amlTrainingId, logger, cb) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var products = []
    var request = new Request('dbo.Aml_cft', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        if (products[0]) {
          amlMailFun(req, products, logger, function (output) {
            return cb(output)
          })
        } else {
          return cb([])
        }
      }
    })
    request.on('row', function (columns) {
      products.push(new Aml_cft.mailto_compliance_manager(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Select_training_identifier')
    request.addParameter('Identifier', TYPES.VarChar, 'AML_TRAINING')
    request.addParameter('id', TYPES.VarChar, userId)
    request.addParameter('type', TYPES.VarChar, req.body.type)
    var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
    request.addParameter('createddate', TYPES.VarChar, isodate)
    request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
    request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
    request.addParameter('languageid', TYPES.Int, req.body.languageid)
    request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
    request.addParameter('aml_training_id', TYPES.Int, amlTrainingId)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function amlMailFun (req, products, logger, cb) {
  var output = []
  var content = products[0].description
  content = content.replace('[name]', products[1].firstname)
  content = content.replace('[title]', req.body.title)
  var transporter = nodemailer.createTransport(config.smtp_setting)
  var subject = products[0].subject
  var mailOptions = {
    from: config.from_email, // sender address
    to: products[1].email, // list of receivers
    subject: subject, // Subject line
    html: content // html body
  }
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log('error')
      logger.info('Email:', products[1].email, 'Time:', new Date(), 'Success:', 'false', 'Details:', products, 'title:', req.body.title)
      return cb(output)
    } else {
      console.log('Message sent: ' + 'success')
      logger.info('Email:', products[1].email, 'Time:', new Date(), 'Success:', 'true', 'Details:', products, 'title:', req.body.title)
      return cb(output)
    }
  })
}
function mailtoComplianceManager (req, res, riskmoderator, title, identifier) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var products = []
    var request = new Request('dbo.Aml_cft', function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description

        content = content.replace('[title]', title)
        content = content.replace('[name]', products[1].firstname)
        console.log('req.body.document_name', req.body.document_name)
        console.log('identifier', identifier)
        if (req.body.document_name) {
          content = content.replace('[document_name]', req.body.document_name)
        }

        // console.log("content",content)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new Aml_cft.mailto_compliance_manager(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, riskmoderator)

    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}
function addLocalCompanies (req, res, director, cb) {
  var output = []
  var request = new Request('dbo.Aml_cft', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      director.local_companies_id = output[0].id
      director.customer_id = req.body.customer_id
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
      var isodate2 = year + '-' + month + '-' + dt
      if (director.file_uploaded === false && director.updated === true && (isodate2 == director.review_date_2)) {
        mailtoComplianceManager(req, res, req.session.user[0].id, req.body.customer_name, 'AML_KNOW_YOUR_CUSTOMER_DOCUMENT_REVIEW')
      }

      if (director.identity_card_file_uploaded === false && director.identity_card_updated === true && (isodate2 == director.identity_card_review_date_2)) {
        req.body.document_name = req.body.document_name2
        mailtoComplianceManager(req, res, req.session.user[0].id, req.body.customer_name, 'AML_KNOW_YOUR_CUSTOMER_DOCUMENT_REVIEW')
      }

      return cb(director)
    }
  })
  request.on('row', function (columns) {
    output.push(new Aml_cft.aml_save_governance(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'add_local_companies')
  request.addParameter('organisation_id', TYPES.Int, req.body.org_id)
  request.addParameter('user_id', TYPES.Int, req.body.userid)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  request.addParameter('id', TYPES.Int, director.id)
  request.addParameter('customer_id', TYPES.VarChar, req.body.customer_id)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('createddate', TYPES.VarChar, isodate)
  request.addParameter('createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('languageid', TYPES.VarChar, 1)
  request.addParameter('name', TYPES.VarChar, director.name)
  request.addParameter('surname', TYPES.VarChar, director.surname)
  request.addParameter('dob', TYPES.VarChar, director.dob)
  request.addParameter('place_of_birth', TYPES.VarChar, director.place_of_birth)
  request.addParameter('address', TYPES.VarChar, director.address)
  request.addParameter('nationality', TYPES.VarChar, director.nationality)
  request.addParameter('sub_type', TYPES.VarChar, director.sub_type)
  request.addParameter('identity_card_review_date', TYPES.VarChar, director.identity_card_review_date)
  request.addParameter('review_date', TYPES.VarChar, director.review_date)
  dbConnector.callProcedure(request)
}
function amlAddDocumentsFun (req, res, documents, funType) {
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
  var isodate = year + '-' + month + '-' + dt
  if (funType == 'compliance_manager') {
    if ((isodate == req.body.review_date_2) && req.body.compliance_manager_id) {
      mailtoComplianceManager(req, res, req.body.compliance_manager_id, req.body.customer_name, 'AML_KNOW_YOUR_CUSTOMER_DOCUMENT_REVIEW')
    }
  } else {
    req.body.document_name = documents.document_name
    if ((isodate == documents.review_date_2) && req.body.compliance_manager_id) {
      mailtoComplianceManager(req, res, req.body.compliance_manager_id, req.body.customer_name, 'AML_KNOW_YOUR_CUSTOMER_DOCUMENT_REVIEW')
    }
  }
}
var controller = {
  aml_save_governance: function (req, res) {
    amlSaveGovernance(req, res)
  },
  aml_know_your_customer: function (req, res) {
    amlKnowYourCustomer(req, res)
  },
  aml_add_documents: function (req, res) {
    if (req.body.documents) {
      for (var j in req.body.documents) {
        amlAddDocuments(req, res, req.body.documents[j], function (output2) {
          // This is intentional
        })

        if (req.body.type === 'aml_update_reviewdate') {
          amlAddDocumentsFun(req, res, req.body.documents[j], 'aml_update')
        }
      }
      res.json([])
    } else {
      amlAddDocuments(req, res, '', function (output2) {
        res.json(output2)
        if (req.body.compliance_manager_id) {
          amlAddDocumentsFun(req, res, '', 'compliance_manager')
        }
      })
    }
  },
  save_risk_profiling_answers: function (req, res) {
    for (var j in req.body.aml_customer_question) {
      saveRiskProfilingAnswers(req, res, req.body.aml_customer_question[j], function (output2) {
        // This is intentional
      })
    }
    res.json([])
  },
  aml_risk_factors_list: function (req, res) {
    if (req.body.type === 'aml_list_trainig_details' || req.body.type === 'aml_list_transaction_details') {
      amlRiskFactorsList(req, res, {})
    } else {
      amlRiskFactorsSelectmappingelem(req, res)
    }
  },
  add_aml_risk_factors: function (req, res) {
    addAmlRiskFactors(req, res)
  },
  add_local_companies: function (req, res) {
    var ids = []
    forEach(req.body.directors, function (data, index, arr) {
      var done = this.async();
      (function addItem (data2) {
        addLocalCompanies(req, res, data2, function (count) {
          if (count) {
            ids.push(count)
            done()
          }
        })
      })(data)
    }, function (notAborted, arr) {
      res.json(ids)
    })
  }
}
module.exports = controller
