var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES
var getSize = require('get-folder-size')
var config = require('../config')
var Organisation = require('../models/organisation')
var fs = require('fs')
var async = require('async')
var forEach = require('async-foreach').forEach
function folderSize (req, res) {
  var products = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var array = []
      async.eachSeries(products, function (org, callback) {
        if (org.id) {
          orgfunction(req, res, org, array, function (array4) {
            callback()
          })
        } else {
          callback()
        }
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          assessmentDetails(req, res, array, products)
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.folder_size(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'folder_size')
  dbConnector.callProcedure(request)
}

function orgfunction (req, res, org, array, cb) {
  var id1 = org.id
  var dir1 = { id: config.fileuploadpath + id1, filename: 'Establish Context' }
  var id2 = 'profilepicture/' + org.id
  var dir2 = { id: config.fileuploadpath + id2, filename: 'Profile Picture' }
  var id3 = 'org_logo/' + org.id
  var dir3 = { id: config.fileuploadpath + id3, filename: 'Organisation Logo' }
  var id4 = 'org_bcm/' + org.id
  var dir4 = { id: config.fileuploadpath + id4, filename: 'Bcm Framework' }
  var id5 = 'internalaudit/' + org.id
  var dir5 = { id: config.fileuploadpath + id5, filename: 'Internal Audit' }
  var id6 = 'incidentdetails/' + org.id
  var dir6 = { id: config.fileuploadpath + id6, filename: 'Incident Details' }
  var id7 = 'complaintdetails/' + org.id
  var dir7 = { id: config.fileuploadpath + id7, filename: 'Complaint Details' }
  var id8 = 'compliance_non_conformities/' + org.id
  var dir8 = { id: config.fileuploadpath + id8, filename: 'Compliance non-conformities' }
  var id9 = 'externalaudit/' + org.id
  var dir9 = { id: config.fileuploadpath + id9, filename: 'External Audit' }
  var id10 = 'documentrepository/' + org.id
  var dir10 = { id: config.fileuploadpath + id10, filename: 'Document Repository ERM' }
  var id11 = 'cmdocumentrepository/' + org.id
  var dir11 = { id: config.fileuploadpath + id11, filename: 'Document Repository CM' }
  var id12 = 'treatment/' + org.id
  var dir12 = { id: config.fileuploadpath + id12, filename: 'Treatment Details' }
  var id13 = 'clauselibraryaction/' + org.id
  var dir13 = { id: config.fileuploadpath + id13, filename: 'Clause Library Action' }
  var id14 = 'implementation/' + org.id
  var dir14 = { id: config.fileuploadpath + id14, filename: 'Implementation' }
  var id15 = 'boardreport/' + org.id
  var dir15 = { id: config.fileuploadpath + id15, filename: 'Board Report ERM' }
  var id16 = 'cmboardreport/' + org.id
  var dir16 = { id: config.fileuploadpath + id16, filename: 'Board Report CM' }
  var dirArray = [dir1, dir2, dir3, dir4, dir5, dir6, dir7, dir8, dir9, dir10, dir11, dir12, dir13, dir14, dir15, dir16]
  forEach(dirArray, function (dirArray3, index, arr) {
    var done = this.async();
    (function addItem (dirarray2) {
      folderFun(dirarray2, array, org, function (count) {
        if (count) {
          done()
        }
      })
    })(dirArray3)
  }, function (notAborted, arr2) {
    return cb(array)
  })
}
function folderFun (dirarray2, array, org, cb) {
  if (fs.existsSync(dirarray2.id)) {
    getSize(dirarray2.id, (err, size) => {
      if (err) {
        // throw err;
        return cb(array)
      } else {
        array.push({ orgdetails: org, filename: dirarray2.filename, bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
        return cb(array)
      }
    })
  } else {
    return cb(array)
  }
}
function assessmentDetails (req, res, filedetails, orgid) {
  var first = (req.body.page_no - 1) * req.session.perpage
  var products = []
  var request = new Request('dbo.Standardsp', function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
      var array2 = []
      async.eachSeries(orgid, function (org, callback) {
        if (org.id) {
          orgfunction2(req, res, org, products, array2, function (array) {
            callback()
          })
        } else {
          callback()
        }
      }, function (err2) {
        if (err2) {
          console.log('A file failed to process')
        } else {
          var allfiles = filedetails.concat(array2)
          var count = allfiles.length
          var result = allfiles.splice(first, req.session.perpage)
          res.json([{ filedetails: result, perpage: req.session.perpage, count: count }])
        }
      })
    }
  })
  request.on('row', function (columns) {
    products.push(new Organisation.assessment_details(columns))
  })
  request.addParameter('StatementType', TYPES.VarChar, 'assessment_details')
  dbConnector.callProcedure(request)
}

function orgfunction2 (req, res, org, assessment, array2, cb) {
  var dir
  var id
  var i
  for (i in assessment) {
    if (assessment[i].organisation_id == org.id) {
      if (assessment[i].type === 'ermcontrol') {
        id = 'assessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Assessments ERM', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'cccontrol') {
        id = 'cmassessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Assessments CM', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'tests') {
        id = 'testassessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Test Assessments', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'ppquestion') {
        id = 'policyassessment/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Policy and Procedure Assessments', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'pptests') {
        id = 'pptestassessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Policy and Procedure Test Assessments', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'clausequestion') {
        id = 'clauseassessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Clause Assessments', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }

      if (assessment[i].type === 'clausetests') {
        id = 'clausetestassessments/' + assessment[i].id
        dir = config.fileuploadpath + id
        if (fs.existsSync(dir)) {
          getSize(dir, (err, size) => {
            if (err) {
              throw err
            } else {
              array2.push({ orgdetails: org, filename: 'Clause Test assessments', bytes: (size + ' bytes'), MB: ((size / 1024 / 1024).toFixed(2) + ' MB'), GB: ((size / 1024 / 1024 / 1024).toFixed(2) + ' GB') })
            }
          })
        }
      }
    }
  }

  setTimeout(function () {
    return cb(array2)
  }, 10)
}
var controller = {
  folder_size: function (req, res) {
    folderSize(req, res)
  }
}
module.exports = controller
