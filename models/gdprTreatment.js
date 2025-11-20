
var Model =
{
  gdprlisttreatment: function (data) {
    this.id = data.id.value
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = data.assignedto.value
    this.assignedtoname = data.assignedtoname.value
    this.validatedby = data.validatedby.value
    this.riskreviewdate = data.riskreviewdate.value
  },
  gdprtreatmentdetails: function (data) {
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
  }

}

module.exports = Model
