var dateFormat = require('dateformat')

var Model =
{
  organisationusers: function (data) {
    this.id = data.id.value
    this.department = data.department.value
    this.title = data.title.value
  },
  organisationcontrolowners: function (data) {
    this.department = data.department.value
    this.title = data.title.value
    this.control_id = data.control_id.value
  },
  saveinternalaudit: function (data) {
    this.id = data.id.value
  },
  trackerlisting: function (data) {
    this.id = data.id.value
    this.observation_title = data.observation_title.value
    this.action_owner = data.action_owner.value
    this.validated_by = data.validated_by.value
    this.actionownername = data.actionownername.value
    this.validatedbyname = data.validatedbyname.value
    this.type = data.type.value
    if (data.referenceno.value) {
      this.referenceno = data.referenceno.value
    }

    if (data.validate.value === 'true') {
      this.validate = 'Validated'
    }
    this.createdby = data.createdby.value

    this.archive = data.archive.value
    this.status = data.status.value
    this.identifier = data.identifier.value
    this.classified = data.classified.value
    this.timeline_agreed1 = dateFormat((new Date(data.timeline_agreed.value)), 'isoDate')
    this.timeline_agreed = new Date(this.timeline_agreed1).getTime()
  },
  modifyaudit: function (data, page) {
    this.id = data.id.value
    if (page === 'compliancenonconformities') {
      this.linkwith = data.linkwith.value
      this.non_conformity = data.non_conformity.value
      this.title = data.title.value
    } else {
      this.reporttitle = data.reporttitle.value
      this.detailedobservation = data.detailed_observation.value
      this.title = data.observation_title.value
    }
    this.riskrating = { id: data.risk_rating.value, Name: data.riskratingname.value }

    this.departmenthead = { id: data.department_head.value, Name: data.departmentheadname.value }
    this.rootcause = data.root_cause.value
    this.createdby = data.createdby.value

    if (data.designdeficiency.value === 'true' || data.designdeficiency.value === 'TRUE') {
      this.designdeficiency = true
    } else {
      this.designdeficiency = false
    }

    if (data.operationdeficiency.value === 'true' || data.operationdeficiency.value === 'TRUE') {
      this.operationdeficiency = true
    } else {
      this.operationdeficiency = false
    }

    if (data.externals.value === 'true' || data.externals.value === 'TRUE') {
      this.externals = true
    } else {
      this.externals = false
    }
    this.implications = data.implications.value

    if (data.operational.value === 'true' || data.operational.value === 'TRUE') {
      this.operational = true
    } else {
      this.operational = false
    }

    if (data.financial.value === 'true' || data.financial.value === 'TRUE') {
      this.financial = true
    } else {
      this.financial = false
    }

    if (data.strategic.value === 'true' || data.strategic.value === 'TRUE') {
      this.strategic = true
    } else {
      this.strategic = false
    }

    if (data.compliance.value === 'true' || data.compliance.value === 'TRUE') {
      this.compliance = true
    } else {
      this.compliance = false
    }

    this.Assertions = data.assertion.value
    this.Frameworkreferences = data.frameworkreference.value
    this.Framework = data.framework.value
    this.Category = data.risk_category.value
    this.Departments = data.department.value
    this.Location = data.location.value
    this.moreinfo = [{ id: data.risk_category.value, Name: data.riskcategoryname.value, tbname: 'Category' },
      { id: data.department.value, Name: data.departmentname.value, tbname: 'Departments' },
      { id: data.framework.value, Name: data.frameworkname.value, tbname: 'Framework' },
      { id: data.frameworkreference.value, Name: data.frameworkreferencename.value, tbname: 'Frameworkreferences' },
      { id: data.assertion.value, Name: data.assertionname.value, tbname: 'Assertions' },
      { id: data.location.value, Name: data.locationname.value, tbname: 'Location' }]

    this.recommendations = data.recommendations.value

    this.remedialactionplan = data.remedial_action_plan.value
    this.actionowner = { id: data.action_owner.value, Name: data.actionownername.value }
    this.validatedby = { id: data.validated_by.value, Name: data.validatedbyname.value }
    this.risk = { id: data.risk.value, title: data.risktitle.value }
    this.control = { control_id: data.control.value, title: data.controltitle.value }
    this.timelineagreedformated = data.timeline_agreedformated.value
    this.timelineagreed = data.timeline_agreed.value
    this.timeline_agreed32 = dateFormat((new Date(data.timeline_agreed.value)), 'isoDate')
    this.timeline_agreed12 = new Date(this.timeline_agreed32).getTime()
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.recommendationfilename = data.recommendationfilename.value
    this.recommendationoriginalfilename = data.recommendationoriginalfilename.value
    this.cost = data.cost.value
    this.validate = data.validate.value
    this.colorcode = data.colorcode.value
    this.statusupdate = data.status_update.value
    this.update_date1 = data.update_date1formated.value
    this.update_date2 = data.update_date2formated.value
    this.update_date3 = data.update_date3formated.value
    this.createddate = data.createddateformat.value
    this.referenceno = data.referenceno.value

    if (data.link_to_erm.value === 'true') {
      this.linktoerm = true
    }
    this.riskmoderator = { id: data.risk_moderator.value, Name: data.riskmoderator_name.value }
    if (data.notify_moderator.value === 'true') {
      this.notifymoderator = true
    }
  },
  remedialactiondetails: function (data) {
    this.id = data.id.value
    this.status = data.status.value
    this.track = data.track.value
    this.remarks = data.remarks.value
    if (data.remarksfilename) {
      this.remarksfilename = data.remarksfilename.value
    }
    if (data.remarksoriginalfilename) {
      this.remarksoriginalfilename = data.remarksoriginalfilename.value
    }
  },
  followupdetails: function (data) {
    if (data.followupstatus.value === 'open') {
      this.followupstatus = { id: data.followupstatus.value, Name: 'Open' }
    }
    if (data.followupstatus.value === 'close') {
      this.followupstatus = { id: data.followupstatus.value, Name: 'Close' }
    }
    if (data.followupstatus.value === 'partially_close') {
      this.followupstatus = { id: data.followupstatus.value, Name: 'Partially close' }
    }
    this.comments = data.comments.value
    this.followupdate = data.followupdate.value
    this.followupby = { id: data.followupby.value, Name: data.followupbyname.value }
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
  },
  previousremarks: function (data) {
    this.previous_remarks = data.remarks.value
    if (data.status.value) {
      this.status = data.status.value + '%'
    }
    if (data.track) {
      if (data.track.value === 'yes') {
        this.track = 'Yes'
      } else {
        this.track = 'No'
      }
    }
    this.createddate = data.createddatenew.value
    this.createdby = data.createduser.value
    if (data.remarksfilename) {
      this.remarksfilename = data.remarksfilename.value
    }
    if (data.remarksoriginalfilename) {
      this.remarksoriginalfilename = data.remarksoriginalfilename.value
    }
    if (data.remarksfilename_mobile) {
      this.remarksfilename_mobile = data.remarksfilename_mobile.value
    }
    if (data.remarksfile_mobile) {
      this.remarksfile_mobile = data.remarksfile_mobile.value
    }
  },
  previousstatuses: function (data) {
    if (data.followupstatus.value === 'open') {
      this.followupstatus = 'Open'
    }
    if (data.followupstatus.value === 'close') {
      this.followupstatus = 'Close'
    }
    if (data.followupstatus.value === 'partially_close') {
      this.followupstatus = 'Partially close'
    }
    this.comments = data.comments.value
    this.followupdate = data.followupdatenew.value

    this.createddate = data.createddatenew.value
    this.createdby = data.createduser.value
    if (data.filename) {
      this.filename = data.filename.value
    }
    if (data.originalfilename) {
      this.originalfilename = data.originalfilename.value
    }
  },
  risktrackercalendardetails: function (data) {
    this.id = data.id.value
    this.observation_title = data.observation_title.value
    this.timeline_agreed = data.timeline_agreed.value
    this.timeline_agreedformated = data.timeline_agreedformated.value
    if (data.update_date1 && data.update_date1.value != '1900-01-01T00:00:00.000Z' && data.update_date1.value != null) {
      this.update_date1 = data.update_date1.value
      this.update_date1formated = data.update_date1formated.value
    } else {
      this.update_date1 = ''
      this.update_date1formated = ''
    }
    if (data.update_date2 && data.update_date2.value != '1900-01-01T00:00:00.000Z' && data.update_date2.value != null) {
      this.update_date2 = data.update_date2.value
      this.update_date2formated = data.update_date2formated.value
    } else {
      this.update_date2 = ''
      this.update_date2formated = ''
    }
    if (data.update_date3 && data.update_date3.value != '1900-01-01T00:00:00.000Z' && data.update_date3.value != null) {
      this.update_date3 = data.update_date3.value
      this.update_date3formated = data.update_date3formated.value
    } else {
      this.update_date3 = ''
      this.update_date3formated = ''
    }
    this.update_now_date = data.update_now_date.value
    this.update_now_dateformated = data.update_now_dateformated.value
    if (data.type) {
      this.type = data.type.value
    }
    if (data.trackertype) {
      this.trackertype = data.trackertype.value
    }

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

    this.today = date
    this.today1 = new Date()
    if(data.query_comment){
      this.query_comment = data.query_comment.value
    }
  },
  risktracker_notification: function (data) {
    this.row_count = data.row_count.value
  },
  getreporttitle_ia: function (data) {
    if (data.reporttitle) {
      this.reporttitle = data.reporttitle.value
    }
  },
  testing: function (data) {
    this.docDefinition = data.docDefinition.value
  },
  aml_mytask_details: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.originalfilename = data.originalfilename.value
    this.review_date = data.review_date.value
    this.review_dateformated = data.review_dateformated.value
    this.type = data.type.value
  },
  aml_training_details: function (data) {
    this.id = data.reference_id.value
    this.title = data.title.value
    this.createddate = data.createddate.value
    this.createddateformated = data.createddateformated.value
  }

}
module.exports = Model
