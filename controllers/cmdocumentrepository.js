var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var async = require('async')
var CMDocumentrepository = require('../models/cmdocumentrepository')
var Identity = require('../models/identity')
var Commonfile = require('../controllers/commontbfields')
function cmcreatetheme (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })

  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('org_id', TYPES.Int, req.body.org_id)
  if (req.body.complianceid) {
    request.addParameter('complianceid', TYPES.Int, req.body.complianceid)
  }
  dbConnector.callProcedure(request)
}

function cmlisttheme (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err2, rowCount) {
    if (err2) {
      console.log(err2)
      res.status(500).json({ error: err2 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new CMDocumentrepository.listtheme(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}

function cmdocumentrepoUpload (req, res, spName, statementName) {
  var theme = []
  var filesize = ((req.file.size) / (1024 * 1024)).toFixed(2)
  var request = new Request(spName, function (err3, rowCount) {
    if (err3) {
      console.log(err3)
      res.status(500).json({ error: err3 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new CMDocumentrepository.documentrepoUpload(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('sectionid', TYPES.Int, req.body.sectionid)
  request.addParameter('filename', TYPES.VarChar, req.file.filename)
  request.addParameter('filesize', TYPES.VarChar, filesize)
  request.addParameter('originalfilename', TYPES.VarChar, req.file.originalname)
  dbConnector.callProcedure(request)
}

function cmsavesectiontitle (req, res, spName, statementName) {
  var theme = []
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var request = new Request(spName, function (err4, rowCount) {
    if (err4) {
      console.log(err4)
      res.status(500).json({ error: err4 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    theme.push(new CMDocumentrepository.savesectiontitle(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('themeid', TYPES.Int, req.body.themeid)
  request.addParameter('sectiontitle', TYPES.VarChar, req.body.sectiontitle)
  if (req.body.sectionid) {
    request.addParameter('sectionid', TYPES.Int, req.body.sectionid)
  }
  if (req.body.complianceid) {
    request.addParameter('complianceid', TYPES.Int, req.body.complianceid)
  }
  request.addParameter('user_id', TYPES.Int, req.session.user[0].id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdip', TYPES.VarChar, req.session.ipaddress)
  request.addParameter('org_id', TYPES.Int, req.session.user[0].organisation_id)
  dbConnector.callProcedure(request)
}

function cmlistingpdf (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err5, rowCount) {
    if (err5) {
      console.log(err5)
      res.status(500).json({ error: err5 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })

  request.on('row', function (columns) {
    theme.push(new CMDocumentrepository.listingpdf(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('themeid', TYPES.Int, req.body.themeid)
  request.addParameter('sectiontitle', TYPES.VarChar, req.body.sectiontitle)
  dbConnector.callProcedure(request)
}

function cmdeleterepobyId (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err6, rowCount) {
    if (err6) {
      console.log(err6)
      res.status(500).json({ error: err6 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.sectionid)
  dbConnector.callProcedure(request)
}

function cmthemeedit (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err7, rowCount) {
    if (err7) {
      console.log(err7)
      res.status(500).json({ error: err7 })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  if ((spName === 'dbo.CMdocumentrepository') && req.body.complianceid) {
    request.addParameter('complianceid', TYPES.Int, req.body.complianceid)
  }
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('name', TYPES.VarChar, req.body.name)
  request.addParameter('type', TYPES.VarChar, req.body.type)
  dbConnector.callProcedure(request)
}

function cmlinkwithcompliance (req, res, controldetails, spName, statementName, cb) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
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

  request.addParameter('reference_id', TYPES.Int, req.body.details.reference_id)
  request.addParameter('themeid', TYPES.Int, req.body.details.sectionid)
  if (controldetails.name) {
    request.addParameter('id', TYPES.Int, controldetails.name.id)
  }
  request.addParameter('CMRepository_compliance_id', TYPES.Int, controldetails.CMRepository_compliance_id)

  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function cmlinkwithapprover (req, res, controldetails, spName, statementName, cb) {
  var products = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      if (controldetails.name) {
        if (controldetails.name.id) {
          mailtoApprovedUser(req, res, controldetails.name.id, req.body.title, spName)
        }
      }
      dbConnector.closeConnection(request.__connection)
      return cb(products)
    }
  })
  request.on('row', function (columns) {
    products.push(new Identity(columns))
  })
  request.addParameter('reference_id', TYPES.Int, req.body.details.reference_id)
  request.addParameter('themeid', TYPES.Int, req.body.details.sectionid)
  if (controldetails.name) {
    request.addParameter('id', TYPES.Int, controldetails.name.id)
  }
  request.addParameter('CMRepository_compliance_id', TYPES.Int, controldetails.CMRepository_approver_id)
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  var ip = req.session.ipaddress
  request.addParameter('Createddate', TYPES.VarChar, isodate)
  request.addParameter('Createdby', TYPES.VarChar, req.session.user[0].id)
  request.addParameter('Createdip', TYPES.VarChar, ip)
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  dbConnector.callProcedure(request)
}

function mailtoApprovedUser (req, res, userid, title, spName) {
  if (req.session.user[0].email_setting !== 'no_email') {
    var identifier
    if (spName === 'dbo.Policymanagement') {
      identifier = 'APPROVE_POLICY_GDPR'
    } else if (spName === 'dbo.Aml_cft') {
      identifier = 'APPROVE_POLICY_AML'
    } else if (spName === 'dbo.Aml_cft2') {
      identifier = 'AML_POLICIES_PROCEDURE'
    } else {
      identifier = 'APPROVE_POLICY'
    }
    if (identifier === 'AML_POLICIES_PROCEDURE') {
      spName = 'dbo.Aml_cft'
    }

    var products = []
    var request = new Request(spName, function (err, rowCount) {
      if (err) {
        console.log(err)
        res.status(500).json({ error: err })
      } else {
        dbConnector.closeConnection(request.__connection)
        var content = products[0].description
        content = content.replace('[name]', products[1].firstname)
        content = content.replace('[title]', title)
        Commonfile.nodeMailerFun(products, content)
      }
    })
    request.on('row', function (columns) {
      products.push(new CMDocumentrepository.Email(columns))
    })
    request.addParameter('StatementType', TYPES.VarChar, 'Selectidentifier6')
    request.addParameter('Identifier', TYPES.VarChar, identifier)
    request.addParameter('id', TYPES.VarChar, userid)
    dbConnector.callProcedure(request)
  } else {
    console.log('email functionalty is disabled')
  }
}

function linkwithcompliancedetails (req, res, spName, statementName) {
  var theme = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      linkwithapproverdetails(req, res, theme, spName, statementName)
    }
  })

  request.on('row', function (columns) {
    theme.push(new CMDocumentrepository.linkwithcompliancedetails(columns))
  })

  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('themeid', TYPES.Int, req.body.themeid)
  request.addParameter('org_id', TYPES.Int, req.body.orgid)

  dbConnector.callProcedure(request)
}
function linkwithapproverdetails (req, res, theme, spName, statementName) {
  var approver = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send([{ theme: theme, approver: approver }])
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.on('row', function (columns) {
    approver.push(new CMDocumentrepository.linkwithapproverdetails(columns))
  })
  if (statementName === 'gdpr_linkwithcompliancedetails') {
    request.addParameter('StatementType', TYPES.VarChar, 'gdpr_linkwithapproverdetails')
  } else if (statementName === 'isolinkwithcompliancedetails') {
    request.addParameter('StatementType', TYPES.VarChar, 'isolinkwithapproverdetails')
  } else if (statementName === 'aml_linkwithcompliancedetails') {
    request.addParameter('StatementType', TYPES.VarChar, 'linkwithapproverdetails')
  } else {
    request.addParameter('StatementType', TYPES.VarChar, 'linkwithapproverdetails')
  }

  request.addParameter('themeid', TYPES.Int, req.body.themeid)
  request.addParameter('org_id', TYPES.Int, req.body.orgid)
  dbConnector.callProcedure(request)
}

function addcmapprovedby (req, res, spName, statementName) {
  var approver = []
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(approver)
      dbConnector.closeConnection(request.__connection)
    }
  })
  var isodate = new Date().toISOString().slice(0, 19).replace('T', ' ')
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  if (req.body.modType === 'aml_cft_next_review') {
    request.addParameter('date_of_next_review', TYPES.VarChar, req.body.date_of_next_review)
  } else {
    request.addParameter('approvedby', TYPES.VarChar, req.body.approvedby.id)
  }

  request.addParameter('id', TYPES.Int, req.body.id)
  request.addParameter('Createddate', TYPES.VarChar, isodate)

  dbConnector.callProcedure(request)
}

var controller = {
  cmcreatetheme: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmcreatetheme(req, res, 'dbo.Policymanagement', 'insert')
    } else if (req.body.modType === 'aml_cft') {
      cmcreatetheme(req, res, 'dbo.Aml_cft', 'insert')
    } else {
      cmcreatetheme(req, res, 'dbo.CMdocumentrepository', 'insert')
    }
  },
  isocreatetheme: function (req, res) {
    cmcreatetheme(req, res, 'dbo.CMdocumentrepository', 'isoinsert')
  },
  cmlisttheme: function (req, res) {
    console.log('req.body.modType', req.body.modType)
    if (req.body.modType === 'gdpr') {
      cmlisttheme(req, res, 'dbo.Policymanagement', 'gdpr_listtheme')
    } else if (req.body.modType === 'aml_cft') {
      cmlisttheme(req, res, 'dbo.Aml_cft', 'listtheme')
    } else {
      cmlisttheme(req, res, 'dbo.CMdocumentrepository', 'listtheme')
    }
  },
  isolisttheme: function (req, res) {
    cmlisttheme(req, res, 'dbo.CMdocumentrepository', 'isolisttheme')
  },
  cmdocumentrepoUpload: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmdocumentrepoUpload(req, res, 'dbo.Policymanagement', 'gdpr_policyUpload')
    } else if (req.body.modType === 'aml_cft') {
      cmdocumentrepoUpload(req, res, 'dbo.Aml_cft', 'documentrepoUpload')
    } else {
      cmdocumentrepoUpload(req, res, 'dbo.CMdocumentrepository', 'documentrepoUpload')
    }
  },
  isodocumentrepoUpload: function (req, res) {
    cmdocumentrepoUpload(req, res, 'dbo.CMdocumentrepository', 'isodocumentrepoUpload')
  },
  cmsavesectiontitle: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmsavesectiontitle(req, res, 'dbo.Policymanagement', 'gdpr_savesectiontitle')
    } else if (req.body.modType === 'aml_cft') {
      cmsavesectiontitle(req, res, 'dbo.Aml_cft', 'savesectiontitle')
    } else {
      cmsavesectiontitle(req, res, 'dbo.CMdocumentrepository', 'savesectiontitle')
    }
  },
  isosavesectiontitle: function (req, res) {
    cmsavesectiontitle(req, res, 'dbo.CMdocumentrepository', 'isosavesectiontitle')
  },
  cmlistingpdf: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmlistingpdf(req, res, 'dbo.Policymanagement', 'gdpr_listingpdf')
    } else if (req.body.modType === 'aml_cft') {
      cmlistingpdf(req, res, 'dbo.Aml_cft', 'listingpdf')
    } else {
      cmlistingpdf(req, res, 'dbo.CMdocumentrepository', 'listingpdf')
    }
  },
  isolistingpdf: function (req, res) {
    cmlistingpdf(req, res, 'dbo.CMdocumentrepository', 'isolistingpdf')
  },
  cmdeleterepobyId: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmdeleterepobyId(req, res, 'dbo.Policymanagement', 'gdpr_deleterepobyId')
    } else if (req.body.modType === 'aml_cft') {
      cmdeleterepobyId(req, res, 'dbo.Aml_cft', 'deleterepobyId')
    } else {
      cmdeleterepobyId(req, res, 'dbo.CMdocumentrepository', 'deleterepobyId')
    }
  },
  isodeleterepobyId: function (req, res) {
    cmdeleterepobyId(req, res, 'dbo.CMdocumentrepository', 'isodeleterepobyId')
  },
  cmthemeedit: function (req, res) {
    if (req.body.modType === 'gdpr') {
      cmthemeedit(req, res, 'dbo.Policymanagement', 'gdpr_themeedit')
    } else if (req.body.modType === 'aml_cft') {
      cmthemeedit(req, res, 'dbo.Aml_cft', 'themeedit')
    } else {
      cmthemeedit(req, res, 'dbo.CMdocumentrepository', 'themeedit')
    }
  },
  isothemeedit: function (req, res) {
    cmthemeedit(req, res, 'dbo.CMdocumentrepository', 'isothemeedit')
  },
  cmlinkwithcompliance: function (req, res) {
    var spName
    var statementName
    if (req.body.modType === 'gdpr') {
      spName = 'dbo.Policymanagement'
      statementName = 'gdpr_linkwithcompliance'
    } else if (req.body.modType === 'aml_cft') {
      spName = 'dbo.Aml_cft'
      statementName = 'cmlinkwithcompliance'
    } else {
      spName = 'dbo.CMdocumentrepository'
      statementName = 'cmlinkwithcompliance'
    }
    async.each(req.body.details.categories, function (details, callback) {
      cmlinkwithcompliance(req, res, details, spName, statementName, function (count) {
        var CMRepositoryComplianceId
        if (count[0]) {
          CMRepositoryComplianceId = count[0].id
        } else {
          CMRepositoryComplianceId = ''
        }
        details.CMRepository_compliance_id = CMRepositoryComplianceId
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.details.categories)
      }
    })
  },
  isolinkwithcompliance: function (req, res) {
    async.each(req.body.details.categories, function (details, callback) {
      cmlinkwithcompliance(req, res, details, 'dbo.CMdocumentrepository', 'isolinkwithcompliance', function (count2) {
        var CMRepositoryComplianceId
        if (count2[0]) {
          CMRepositoryComplianceId = count2[0].id
        } else {
          CMRepositoryComplianceId = ''
        }
        details.CMRepository_compliance_id = CMRepositoryComplianceId
        callback()
      })
    }, function (err2) {
      if (err2) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.details.categories)
      }
    })
  },
  cmlinkwithapprover: function (req, res) {
    var spName
    var statementName
    if (req.body.modType === 'gdpr') {
      spName = 'dbo.Policymanagement'
      statementName = 'gdpr_linkwithapprover'
    } else if (req.body.modType === 'aml_cft') {
      spName = 'dbo.Aml_cft'
      statementName = 'cmlinkwithapprover'
    } else {
      spName = 'dbo.CMdocumentrepository'
      statementName = 'cmlinkwithapprover'
    }
    async.each(req.body.details.approver, function (details, callback) {
      cmlinkwithapprover(req, res, details, spName, statementName, function (count) {
        var CMRepositoryComplianceId
        if (count[0]) {
          CMRepositoryComplianceId = count[0].id
        } else {
          CMRepositoryComplianceId = ''
        }
        details.CMRepository_approver_id = CMRepositoryComplianceId
        details.id = CMRepositoryComplianceId
        callback()
      })
    }, function (err) {
      if (err) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.details.approver)
      }
    })
  },
  isolinkwithapprover: function (req, res) {
    async.each(req.body.details.approver, function (details, callback) {
      cmlinkwithapprover(req, res, details, 'dbo.CMdocumentrepository', 'isolinkwithapprover', function (count) {
        var CMRepositoryComplianceId
        if (count[0]) {
          CMRepositoryComplianceId = count[0].id
        } else {
          CMRepositoryComplianceId = ''
        }
        details.CMRepository_approver_id = CMRepositoryComplianceId
        callback()
      })
    }, function (error2) {
      if (error2) {
        console.log('A file failed to process')
      } else {
        res.json(req.body.details.approver)
      }
    })
  },
  linkwithcompliancedetails: function (req, res) {
    if (req.body.modType === 'gdpr') {
      linkwithcompliancedetails(req, res, 'dbo.Policymanagement', 'gdpr_linkwithcompliancedetails')
    } else if (req.body.modType === 'aml_cft') {
      linkwithcompliancedetails(req, res, 'dbo.Aml_cft', 'aml_linkwithcompliancedetails')
    } else {
      linkwithcompliancedetails(req, res, 'dbo.CMdocumentrepository', 'linkwithcompliancedetails')
    }
  },
  linkwithisodetails: function (req, res) {
    linkwithcompliancedetails(req, res, 'dbo.CMdocumentrepository', 'isolinkwithcompliancedetails')
  },
  addcmapprovedby: function (req, res) {
    if (req.body.modType === 'gdpr') {
      addcmapprovedby(req, res, 'dbo.Policymanagement', 'gdpr_approvedby')
    } else if (req.body.modType === 'aml_cft') {
      addcmapprovedby(req, res, 'dbo.Aml_cft', 'addcmapprovedby')
    } else if (req.body.modType === 'aml_cft_next_review') {
      addcmapprovedby(req, res, 'dbo.Aml_cft', 'addaml_cft_next_review')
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

      if (isodate == req.body.date_of_next_review2) {
        var spName = 'dbo.Aml_cft2'
        for (var i in req.body.approver) {
          mailtoApprovedUser(req, res, req.body.approver[i].name.id, req.body.sectiontitle, spName)
        }
      }
    } else {
      addcmapprovedby(req, res, 'dbo.CMdocumentrepository', 'addcmapprovedby')
    }
  },
  addisoapprovedby: function (req, res) {
    addcmapprovedby(req, res, 'dbo.CMdocumentrepository', 'addisoapprovedby')
  }
}
module.exports = controller
