var dateFormat = require('dateformat')
var Model =
{

  incidentmanagementmappingelm: function (data) {
    if (data.id) {
      this.id = data.id.value
      this.name = data.name.value
    }
    if (data.incidenttypeid) {
      this.incidenttypeid = data.incidenttypeid.value
      this.name = data.name.value
    }
    if (data.departmentid) {
      this.departmentid = data.departmentid.value
      this.name = data.name.value
    }
  },
  saveincidentdetails: function (data) {
    this.id = data.id.value
    if (data.createddate) {
      this.createddateformated = dateFormat(new Date(data.createddate.value), 'dd/mm/yyyy')
    }
    if (data.referencenumber) {
      this.referencenumber = data.referencenumber.value
    }
  },

  modifyincident_detail: function (data) {
    this.id = data.incidentid.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value

    this.summary = data.summary.value
    this.risk = { id: data.risk.value, title: data.risktitle.value }
    this.control = { control_id: data.control.value, title: data.controltitle.value }
    this.consequences = data.consequences.value
    this.rootcause = data.rootcause.value
    this.financial = data.financial.value
    this.financialinput = data.financialinput.value
    this.regulatory = data.regulatory.value
    this.regulatoryinput = data.regulatoryinput.value
    this.reports_filed = { id: data.reports_filed.value, name: data.reports_filed.value }
    this.other = data.otherimpacts.value
    this.otherimpactsinput = data.otherimpactsinput.value
    this.action = data.action.value
    this.dateoccured = data.dateoccured.value
    this.dateresolved = data.dateresolved.value
    this.daterecorded = data.daterecorded.value

    this.dateoccuredformated = dateFormat(new Date(data.dateoccured.value), 'dd/mm/yyyy')
    this.dateresolvedformated = dateFormat(new Date(data.dateresolved.value), 'dd/mm/yyyy')
    this.daterecordedformated = dateFormat(new Date(data.daterecorded.value), 'dd/mm/yyyy')
    this.createdby = data.createdby.value
    this.createddateformated = dateFormat(new Date(data.createddate.value), 'dd/mm/yyyy')
    this.incidentid = data.incidentid.value
    this.incident_classified = data.incident_classified.value
    this.dateclosed = data.date_closed.value
    if (data.date_closed.value) {
      this.dateclosedformated = dateFormat(new Date(data.date_closed.value), 'dd/mm/yyyy')
    }
    this.actiontracking = data.action_tracking.value
    this.status = data.status.value
    this.closedby = { id: data.closed_by.value, Name: data.closed_byname.value }
    this.remedialactionplan = data.remedial_action_plan.value

    this.deadline = data.deadline.value
    this.track = data.track.value
    this.followup = data.follow_up.value
    this.incidentmanagementid = data.incidentmanagementid.value

    this.managementfilename = data.managementfilename.value
    this.managementoriginalfilename = data.managementoriginalfilename.value
    if (data.managementfilename_mobile) {
      this.managementfilename_mobile = data.managementfilename_mobile.value
    }

    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    if (data.reports_filed_im) {
      this.reports_filed_im = data.reports_filed_im.value
    }

    if (data.filenameuploaded) {
      this.filenameuploaded = data.filenameuploaded.value
    }
    if (data.originalfilenameuploaded) {
      this.originalfilenameuploaded = data.originalfilenameuploaded.value
    }

    if (data.fileuploaded_mobile) {
      this.fileuploaded_mobile = data.fileuploaded_mobile.value
    }

    this.locations = { id: data.location.value, name: data.locationname.value }
    this.incidenttype = { incidenttypeid: data.incidenttype.value, name: data.incidenttypename.value }
    this.department = { departmentid: data.department.value, name: data.departmentname.value }

    this.Departments = data.department.value
    this.Location = data.location.value
    this.Incidenttype = data.incidenttype.value
    if (data.action_owner.value) {
      this.actionowner = { id: data.action_owner.value, Name: data.actionownername.value }
    }
    if (data.validated_by.value) {
      this.validatedby = { id: data.validated_by.value, Name: data.validatedbyname.value }
    }
    this.timelineagreedformated = data.timeline_agreedformated.value
    this.timelineagreed = data.timeline_agreed.value
    this.validate = data.validate.value
    this.statusupdate = data.status_update.value
    this.update_date1 = data.update_date1formated.value
    this.update_date2 = data.update_date2formated.value
    this.update_date3 = data.update_date3formated.value

    this.update_date1_added = data.update_date1.value
    this.update_date2_added = data.update_date2.value
    this.update_date3_added = data.update_date3.value

    this.moreinfo = []

    if (data.departmentname) {
      this.moreinfo.push({ id: data.department.value, Name: data.departmentname.value, tbname: 'Departments' })
    }
    if (data.locationname) {
      this.moreinfo.push({ id: data.location.value, Name: data.locationname.value, tbname: 'Location' })
    }
    if (data.incidenttypename) {
      this.moreinfo.push({ id: data.incidenttype.value, Name: data.incidenttypename.value, tbname: 'Incidenttype' })
    }
    if (data.assertionsname) {
      this.moreinfo.push({ id: data.assertions.value, Name: data.assertionsname.value, tbname: 'Assertions' })
    }
    if (data.frameworkreferencesname) {
      this.moreinfo.push({ id: data.frameworkreferences.value, Name: data.frameworkreferencesname.value, tbname: 'Frameworkreferences' })
    }

    if (data.categoryname) {
      this.moreinfo.push({ id: data.category.value, Name: data.categoryname.value, tbname: 'Category' })
    }
    if (data.trackerriskratingname) {
      this.moreinfo.push({ id: data.trackerriskrating.value, Name: data.trackerriskratingname.value, tbname: 'Trackerriskrating' })
    }
    if (data.frameworkname) {
      this.moreinfo.push({ id: data.framework.value, Name: data.frameworkname.value, tbname: 'Framework' })
    }
    if (data.sourceofcompliantname) {
      this.moreinfo.push({ id: data.sourceofcompliant.value, Name: data.sourceofcompliantname.value, tbname: 'Sourceofcompliant' })
    }
    if (data.lodgedbyname) {
      this.moreinfo.push({ id: data.lodgedby.value, Name: data.lodgedbyname.value, tbname: 'Lodgedby' })
    }
    if (data.linkedtoname) {
      this.moreinfo.push({ id: data.linkedto.value, Name: data.linkedtoname.value, tbname: 'Linkedto' })
    }

    if (data.assertions) {
      this.Assertions = data.assertions.value
    }
    if (data.trackerriskrating) {
      this.Trackerriskrating = data.trackerriskrating.value
    }
    if (data.framework) {
      this.Framework = data.framework.value
    }
    if (data.linkedto) {
      this.Linkedto = data.linkedto.value
    }
    if (data.frameworkreferences) {
      this.Frameworkreferences = data.frameworkreferences.value
    }
    if (data.lodgedby) {
      this.Lodgedby = data.lodgedby.value
    }
    if (data.category) {
      this.Category = data.category.value
    }
    if (data.sourceofcompliant) {
      this.Sourceofcompliant = data.sourceofcompliant.value
    }

    if (data.link_to_erm.value === 'true') {
      this.linktoerm = true
    } else {
      this.linktoerm = false
    }
    this.risk_moderator = data.risk_moderator.value
    if (data.notify_moderator.value === 'true') {
      this.notifymoderator = true
    } else {
      this.notifymoderator = false
    }

    if (data.remarksfilename) {
      this.remarksfilename = data.remarksfilename.value
    }
    if (data.remarksoriginalfilename) {
      this.remarksoriginalfilename = data.remarksoriginalfilename.value
    }
    if (data.remarksfilename_mobile) {
      this.remarksfilename_mobile = data.remarksfilename_mobile.value
    }
    if (data.incident_category.value) {
      this.complaint_category = { id: data.incident_category.value, Name: data.complaint_categoryname.value }
    }
    if (data.linktotracker.value === 'true') {
      this.linktotracker = true
    }
    if (data.tracker_option.value) {
      this.tracker_option = { reference_id: data.tracker_option.value, name: data.tracker_optionname.value, identifier: data.tracker_identifier.value }
    }
    if (data.tracker_element.value) {
      this.tracker_element_id = data.tracker_element.value
    }
    if (data.query.value === 'true') {
      this.query = true
    }
    this.query_comment = data.query_comment.value
    if (data.queryuser.value) {
      this.queryuser = { id: data.queryuser.value, Name: data.queryusername.value }
    }

    this.query_notify_moderator = data.query_notify_moderator.value
    if (data.query_risk_moderator.value) {
      this.query_risk_moderator = { id: data.query_risk_moderator.value, Name: data.query_risk_moderatorname.value }
    }
    this.query_answer = data.query_answer.value
    
  }
}
module.exports = Model
