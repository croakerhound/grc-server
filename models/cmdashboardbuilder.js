
var Model =
{
  cmbuilderdetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.reference_id = data.reference_id.value
    this.module_id = data.module_id.value
    if (data.url) {
      this.url = data.url.value
    }
    if (data.type) {
      this.type = data.type.value
    }
  },
  cmuserdashboarddetails: function (data) {
    if (data.id.value) {
      this.id = data.id.value
      this.name = data.name.value
      this.reference_id = data.reference_id.value
      this.module_id = data.module_id.value
      this.url = data.url.value
    }
  },
  cmoverallactiochart: function (data) {
    this.id = data.id.value
    this.action_id = data.id.value
    this.validate = data.validate.value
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
    this.timeline_formated = data.timeline_formated.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.createdby = data.createdby.value
    this.timeline = data.timeline.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  dashboardcmassessmentcontrolfailedstatus: function (data) {
    this.control_id = data.id.value
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    if (data.linkwith_control_status.value === 'minor_fail' || data.linkwith_control_status.value === 'major_fail' || data.linkwith_control_status.value === 'fail') {
      this.linkwith_control_status = 'Failed'
    } else if (data.linkwith_control_status.value === 'pass') {
      this.linkwith_control_status = 'Passed'
    }
    if (data.type) {
      this.type = data.type.value
    }
    this.title = data.title.value
    if (data.clausetitle) {
      this.clausetitle = data.clausetitle.value
    }
    if (data.clause_id) {
      this.clause_id = data.clause_id.value
    }
  }
}

module.exports = Model
