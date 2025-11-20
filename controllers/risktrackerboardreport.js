var dbConnector = require('../repository/tediousconnector')
var Request = require('tedious').Request
var TYPES = require('tedious').TYPES

var fs = require('fs')
var config = require('../config')
function testingRt (req, res) {
  var dir
  var dir3
  var dir2
  var orgId
  var pdf = require('html-pdf')
  var date = Date.now()
  if (req.body.value === 'endreport') {
    orgId = req.body.org_id
    dir2 = config.fileuploadpath + 'rt_boardreport/' + orgId
    if (!fs.existsSync(dir2)) {
      fs.mkdirSync(dir2)
    }
    dir3 = dir2 + '/' + req.body.userid
    if (!fs.existsSync(dir3)) {
      fs.mkdirSync(dir3)
    }
    var dir4 = dir3 + '/' + req.body.report_no
    if (!fs.existsSync(dir4)) {
      fs.mkdirSync(dir4)
    }
    dir = dir4 + '/' + date + 'report.pdf'
    req.body.filename = date + 'report.pdf'
    req.body.file = req.body.reporttitle + '.pdf'

    savepdfRt(req, res, 'dbo.BoardreportRt', 'savepdf_rt')
  } else {
    orgId = req.body.org_id
    dir2 = config.fileuploadpath + 'rt_boardreport/' + orgId
    if (!fs.existsSync(dir2)) {
      fs.mkdirSync(dir2)
    }
    dir3 = dir2 + '/' + req.body.userid
    if (!fs.existsSync(dir3)) {
      fs.mkdirSync(dir3)
    }
    dir = dir3 + '/generatedpdf.pdf'
  }
  fs.readFile('boardreportpdftemplate.html', 'utf8', function (err, data) {
    var result = data.replace('boardreportpdftemplatehtml', req.body.docDefinition)
    var options = {
      border: {
        top: '.1in',
        right: '.1in',
        left: '.1in'
      }
    }
    pdf.create(result, options).toFile(dir, function (err2, res2) {
      if (err2) return console.log(err2)
      console.log(res2)
      res.json([])
    })
  })
}

function savepdfRt (req, res, spName, statementName) {
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err)
      res.status(500).json({ error: err })
    } else {
      dbConnector.closeConnection(request.__connection)
    }
  })
  request.addParameter('StatementType', TYPES.VarChar, statementName)
  request.addParameter('filename', TYPES.VarChar, req.body.filename)
  request.addParameter('File', TYPES.VarChar, req.body.file)
  request.addParameter('userid', TYPES.Int, req.body.userid)
  request.addParameter('report_no', TYPES.Int, req.body.report_no)
  dbConnector.callProcedure(request)
}

function readpdfRt (req, res) {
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
  date = dt + '/' + month + '/' + year
  var pdfpath = config.fileuploadpath + 'rt_boardreport/' + req.params.org_id + '/' + req.params.userid + '/generatedpdf.pdf'
  var file = fs.createReadStream(pdfpath)
  var stat = fs.statSync(pdfpath)
  res.setHeader('Content-Length', stat.size)
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', 'attachment; filename=' + date + '-' + 'report.pdf')
  file.pipe(res)
}
function cmtesting (req, res) {
  var fonts = {
    Roboto: {
      normal: 'fonts/Roboto-Regular.ttf',
      bold: 'fonts/Roboto-Medium.ttf',
      italics: 'fonts/Roboto-Italic.ttf',
      bolditalics: 'fonts/Roboto-MediumItalic.ttf'
    }
  }
  var dir
  var PdfPrinter = require('pdfmake')
  var printer = new PdfPrinter(fonts)
  var docDefinition = req.body.docDefinition
  var date = Date.now()
  var pdfDoc = printer.createPdfKitDocument(docDefinition)
  if (req.body.value === 'endreport') {
    var orgId = req.body.org_id
    var dir2 = config.fileuploadpath + 'cmboardreport/' + orgId
    if (!fs.existsSync(dir2)) {
      fs.mkdirSync(dir2)
    }
    var dir3 = dir2 + '/' + req.body.userid
    if (!fs.existsSync(dir3)) {
      fs.mkdirSync(dir3)
    }
    var dir4 = dir3 + '/' + req.body.report_no
    if (!fs.existsSync(dir4)) {
      fs.mkdirSync(dir4)
    }
    dir = dir4 + '/' + date + 'report.pdf'
    req.body.filename = date + 'report.pdf'
    req.body.file = req.body.reporttitle + '.pdf'

    savepdfRt(req, res, 'dbo.CM_Boardreports', 'cmsavepdf')
  } else {
    dir = 'fonts/absolute.pdf'
  }
  pdfDoc.pipe(fs.createWriteStream(dir)).on('finish', function () {
    res.json([])
  })
  pdfDoc.end()
}
var controller = {
  testing_rt: function (req, res) {
    testingRt(req, res)
  },
  readpdf_rt: function (req, res) {
    readpdfRt(req, res)
  },
  cmtesting: function (req, res) {
    cmtesting(req, res)
  }
}
module.exports = controller
