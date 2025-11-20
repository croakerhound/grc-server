
var Model = {
  treatmentlist: function (data) {
    this.id = data.id.value
    this.clausereferenceno = data.clausereferenceno.value
    this.title = data.clause_title.value
    this.descript = data.descript.value
    this.clausedescription = data.clausedescription.value
  },
  treatmentdetails: function (data) {
    this.id = data.id.value
    this.clausereferenceno = data.clausereferenceno.value
    this.description = data.description.value
    this.createddate = data.createddate.value
    this.title = data.clause_title.value
    this.descript = data.descript.value
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = data.assignedto.value
    this.validatedby = data.validatedby.value
    this.cost = data.cost.value
    this.assignedtoname = data.assignedtoname.value
    this.validatedbyname = data.validatedbyname.value
    this.status = data.status.value
    this.remarks = data.remarks.value
    this.riskreviewdate = data.riskreviewdate.value
    this.hourglassstatus = data.hourglassstatus.value
    this.action_id = data.action_id.value
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
    this.treatmentplan_monitor = data.treatmentplan_monitor.value
    this.actiontype = data.actiontype.value
    this.archive = data.archive.value
  },
  getcontroldetails: function (data) {
    this.id = data.control_id.value
    this.type = data.type.value
  }
}

module.exports = Model
