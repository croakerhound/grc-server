var dateFormat = require('dateformat')
var Model =
{
  listtheme: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  },
  savesectiontitle: function (data) {
    this.sectionid = data.id.value
  },
  documentrepoUpload: function (data) {
    this.filename = data.filename.value
  },
  listingpdf: function (data) {
    this.sectionid = data.id.value
    this.sectiontitle = data.sectiontitle.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.org_id = data.org_id.value
    this.user_id = data.user_id.value
    this.filesize = data.filesize.value
    this.createddate = dateFormat((new Date(data.createddate.value)), 'isoDate')
    this.username = data.username.value
    this.reference_id = data.reference_id.value
    this.publishedpdfname = data.publishedpdfname.value
    this.savedhtmlfilename = data.savedhtmlfilename.value
    if (data.date_of_next_review_formated) {
      this.date_of_next_review = data.date_of_next_review_formated.value
    }
  },
  getdocrepobyId: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  },
  linkwithcompliancedetails: function (data) {
    this.repository_files_id = data.repository_files_id.value
    this.clausecategory_id = data.clausecategory_id.value
    this.clausecategory = { name: { id: data.clausecategory_id.value, name: data.name.value, description: data.description.value }, CMRepository_compliance_id: data.id.value }
  },
  linkwithapproverdetails: function (data) {
    var approvedDate
    var approvedby
    this.repository_files_id = data.repository_files_id.value
    this.approver_id = data.approver_id.value
    if (data.approvedby.value === 'sign_off') {
      approvedby = { id: data.approvedby.value, name: 'Sign off' }
    }
    if (data.approvedby.value === 'approve') {
      approvedby = { id: data.approvedby.value, name: 'Approve' }
    }
    if (data.approved_date.value) {
      approvedDate = dateFormat((new Date(data.approved_date.value)), 'isoDate')
    } else {
      approvedDate = null
    }
    this.approver = { name: { id: data.approver_id.value, Name: data.name.value }, id: data.id.value, approvedby: approvedby, approved_date: approvedDate, CMRepository_approver_id: data.id.value }
  },
  Email: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  }
}

module.exports = Model
