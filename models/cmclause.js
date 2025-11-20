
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
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    if (data.actiontype) {
      this.actiontype = data.actiontype.value
    }
  },
  getrisklibraryfilter: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  },
  getmanageriskiddetails: function (data) {
    this.managerisk_id = data.id.value
  },
  getriskdetails: function (data) {
    this.org_risk_id = data.org_risk_id.value
  }
}

module.exports = Model
