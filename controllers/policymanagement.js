var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var CMDocumentrepository = require('../controllers/cmdocumentrepository')
function gdpr_deletepublished (req, res, statementName) {
  var theme = []
  var request = new Request('dbo.Policymanagement', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      res.send(theme)
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('id', TYPES.Int, req.body.sectionid)
  dbConnector.callProcedure(request)
}
var controller = {
  gdpr_createtheme: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmcreatetheme(req, res)
  },
  gdpr_listtheme: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmlisttheme(req, res)
  },
  gdpr_themeedit: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmthemeedit(req, res)
  },
  gdpr_listingpdf: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmlistingpdf(req, res)
  },
  gdpr_savesectiontitle: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmsavesectiontitle(req, res)
  },
  gdpr_policyUpload: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmdocumentrepoUpload(req, res)
  },
  gdpr_deleterepobyId: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmdeleterepobyId(req, res)
  },
  gdpr_deletepublished: function (req, res) {
    gdpr_deletepublished(req, res, 'gdpr_deletepublished')
  },
  cmdr_deletepublished: function (req, res) {
    gdpr_deletepublished(req, res, 'cmdr_deletepublished')
  },
  isodr_deletepublished: function (req, res) {
    gdpr_deletepublished(req, res, 'isodr_deletepublished')
  },
  gdpr_linkwithcompliancedetails: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.linkwithcompliancedetails(req, res)
  },
  gdpr_linkwithcompliance: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmlinkwithcompliance(req, res)
  },
  gdpr_linkwithapprover: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.cmlinkwithapprover(req, res)
  },
  gdpr_approvedby: function (req, res) {
    req.body.modType = 'gdpr'
    CMDocumentrepository.addcmapprovedby(req, res)
  }
}
module.exports = controller
