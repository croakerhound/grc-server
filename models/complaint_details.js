var dateFormat = require('dateformat')
var Model =
{
  complaintmappingelem: function (data) {
    if (data.id) {
      this.id = data.id.value
      this.name = data.name.value
    }
    if (data.sourceofcompliantid) {
      this.sourceofcompliantid = data.sourceofcompliantid.value
      this.sourceofcompliantname = data.name.value
    }
    if (data.linkedtoid) {
      this.linkedtoid = data.linkedtoid.value
      this.linkedtoname = data.name.value
    }
    if (data.lodgedbyid) {
      this.lodgedbyid = data.lodgedbyid.value
      this.lodgedbyname = data.name.value
    }
    if (data.locationid) {
      this.locationid = data.locationid.value
      this.locationname = data.name.value
    }
  },
  /*  savecomplaintdetails: function (data) {
    this.id = data.id.value
    if (data.createddate) {
      this.createddateformated = dateFormat(new Date(data.createddate.value), 'dd/mm/yyyy')
    }
    if (data.referencenumber) {
      this.referencenumber = data.referencenumber.value
    }
  }, */
  modifycomplaint_detail: function (data) {
    this.id = data.complaintid.value
    this.referenceno = data.referenceno.value
    this.title = data.complianttitle.value
    this.details = data.details.value

    this.daterecorded = data.daterecorded.value
    this.datereceived = data.datereceived.value
    this.dateresolved = data.dateresolved.value
    if (data.daterecorded) {
      this.daterecordedformated = dateFormat(new Date(data.daterecorded.value), 'dd/mm/yyyy')
    }
    if (data.datereceived) {
      this.datereceivedformated = dateFormat(new Date(data.datereceived.value), 'dd/mm/yyyy')
    }
    if (data.dateresolved) {
      this.dateresolvedformated = dateFormat(new Date(data.dateresolved.value), 'dd/mm/yyyy')
    }
    this.recordedby = { id: data.recordedby.value, Name: data.recordedbyname.value }
    if (data.complaint_category.value) {
      this.complaint_category = { id: data.complaint_category.value, Name: data.complaint_categoryname.value }
    }

    this.risk = { id: data.risk.value, title: data.risktitle.value }
    this.control = { control_id: data.control.value, title: data.controltitle.value }
    this.createdby = data.createdby.value
    if (data.createddate.value) {
      this.createddateformated = dateFormat(new Date(data.createddate.value), 'dd/mm/yyyy')
    }

    this.complaintid = data.complaint_id.value
    this.complaint_classified = data.complaint_classified.value
    this.dateclosed = data.date_closed.value
    if (data.date_closed.value) {
      this.dateclosedformated = dateFormat(new Date(data.date_closed.value), 'dd/mm/yyyy')
    }
    this.actiontracking = data.action_tracking.value
    this.status = data.status.value
    this.closedby = { id: data.closed_by.value, Name: data.closed_byname.value }
    this.remedialactionplan = data.remedial_action_plan.value
    this.track = data.track.value
    this.followup = data.follow_up.value

    this.complaintmanagementid = data.complaintmanagementid.value

    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.managementfilename = data.managementfilename.value
    this.managementoriginalfilename = data.managementoriginalfilename.value

    if (data.managementfile_mobile) {
      this.managementfile_mobile = data.managementfile_mobile.value
    }
    if (data.remarksfile_mobile) {
      this.remarksfile_mobile = data.remarksfile_mobile.value
    }
    if (data.filename_mobile) {
      this.filename_mobile = data.filename_mobile.value
    }

    this.Location = data.location.value
    this.Sourceofcompliant = data.sourceofcompliant.value
    this.Lodgedby = data.lodgeby.value
    this.Linkedto = data.linkedto.value
    this.Departments = data.department.value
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

    this.update_date1_org = data.update_date1.value
    this.update_date2_org = data.update_date2.value
    this.update_date3_org = data.update_date3.value

    this.consequences = data.consequences.value
    this.rootcause = data.rootcause.value
    this.action = data.action.value
    this.financial = data.financial.value
    this.financialinput = data.financialinput.value
    this.regulatory = data.regulatory.value
    this.regulatoryinput = data.regulatoryinput.value
    this.reports_filed = { id: data.reports_filed.value, name: data.reports_filed.value }
    this.other = data.otherimpacts.value
    this.otherimpactsinput = data.otherimpactsinput.value

    this.moreinfo = [{ id: data.location.value, Name: data.locationname.value, tbname: 'Location' },
      { id: data.sourceofcompliant.value, Name: data.sourceofcompliantname.value, tbname: 'Sourceofcompliant' },
      { id: data.lodgeby.value, Name: data.lodgebyname.value, tbname: 'Lodgedby' },
      { id: data.linkedto.value, Name: data.linkedtoname.value, tbname: 'Linkedto' },
      { id: data.department.value, Name: data.departmentname.value, tbname: 'Departments' }]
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
  },
  savecomplaintmanagementdetails: function (data) {
    this.id = data.id.value
  },
  language: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  },
  complaint_ageing: function (data) {
    this.id = data.id.value
    if (data.daterecorded.value) {
      this.daterecorded = data.daterecorded.value
    }
    if (data.dateresolved.value) {
      this.dateresolved = data.dateresolved.value
    }

    if (data.daterecorded.value && data.dateresolved.value) {
      var now = new Date(data.dateresolved.value)
      var now2 = new Date(data.daterecorded.value)
      this.count = 0
      for (var d = now2; d <= now; d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)) {
      
        this.count = this.count + 1
      }
      
      if (this.count > 31) {
        this.morethanamonth = true
      } else if (this.count > 7) {
        this.morethan1week = true
      } else if ((this.count <= 7) && (this.count > 2)) {
        this.lessthan1week = true
      } else if (this.count <= 2) {
        this.days = true
      }
    }
  }
}
module.exports = Model
