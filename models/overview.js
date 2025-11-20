
var Model =
{

  getactiondetails: function (data) {
    this.action_id = data.id.value
    this.validated = data.validate.value
    this.org_clause_id = data.org_clause_id.value
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = { id: data.assignedto.value, Name: data.assignedtoname.value }
    this.validatedby = { id: data.validatedby.value, Name: data.validatedbyname.value }
    this.startondate = data.timeline.value
    this.cost = data.cost.value
    this.treatmentplan_monitor = data.treatmentplan_monitor.value
    this.comment = data.comment.value
    this.assignedtoname = data.assignedtoname.value
    this.validatedbyname = data.validatedbyname.value
    this.remarks = data.remarks.value
    this.hourglassstatus = data.hourglassstatus.value
    this.remarks = data.remarks.value
    this.timeline_formated = data.timeline_formated.value
    if (data.clausetitle) {
      this.clausetitle = data.clausetitle.value
    }
    if (data.clause_id) {
      this.clause_id = data.clause_id.value
    }
  },
  dashboard_control_failed: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.status = data.status.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    this.control_id = data.control_id.value

    if (data.type) {
      this.type = data.type.value
    }
    if (data.assignedto) {
      this.performedby = { id: data.assignedto.value, name: data.assignedtoname.value }
    }
    if (data.identifier) {
      this.identifier = data.identifier.value
    }
    if (data.identifiername) {
      this.identifiername = data.identifiername.value
    }
  },
  assessment_link_with_risk: function (data) {
    this.managerisk_id = data.managerisk_id.value
    this.org_risk_id = data.org_risk_id.value
    this.id = data.id.value
    this.type = data.type.value
    this.title = data.title.value
  },
  assessment_link_with_clause: function (data) {
    this.id = data.id.value
    this.clause_id = data.clause_id.value
    this.type = data.type.value
    this.clause_title = data.clause_title.value
  },
  control_status_link_with_risk: function (data) {
    this.managerisk_id = data.managerisk_id.value
    this.org_risk_id = data.org_risk_id.value
    this.type = data.type.value
    this.title = data.title.value
    this.id = data.control_id.value
  },
  cmcontrolfailedstatus: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    if (data.linkwith_control_status.value === 'minor_fail' || data.linkwith_control_status.value === 'major_fail' || data.linkwith_control_status.value === 'fail') {
      this.linkwith_control_status = 'Failed'
    } else if (data.linkwith_control_status.value === 'pass') {
      this.linkwith_control_status = 'Passed'
    }
    if (data.type) {
      this.type = data.type.value
    }
    if (data.controlowner) {
      this.controlowner = { id: data.controlowner.value, name: data.controlownername.value }
    }
  },
  control_status_link_with_clause: function (data) {
    this.id = data.id.value
    this.type = data.type.value
    this.clause_title = data.clause_title.value
    this.clause_id = data.org_clause_id.value
  },
  assessment_link_with_tracker: function (data) {
    this.id = data.id.value
    this.type = data.type.value
    if (data.tracker_type.value === 'incident') {
      this.title = data.title.value
    }
    if (data.tracker_type.value === 'external_audit') {
      this.title = data.externalobservation_title.value
    }
    if (data.tracker_type.value === 'customer_complants') {
      this.title = data.complianttitle.value
    }
    if (data.tracker_type.value === 'internal_audit_observations') {
      this.title = data.observation_title.value
    }
    this.tracker_element_id = data.tracker_element_id.value
  },
  allorgclauseids: function (data) {
    this.id = data.id.value
  }
}

module.exports = Model
