
var Model =
{
  healthandsafetyclauses: function (data) {
    this.id = data.org_clause_id.value
    this.clausereferenceno = data.clausereferenceno.value
    this.clause_title = data.clause_title.value
    this.clausedescription = data.clausedescription.value
    this.compliancetype = { id: data.compliancetype.value, name: data.compliancetypename.value }
    if (data.policymappinginfo.value === 'true') {
      this.policymappinginfo = true
    } else {
      this.policymappinginfo = false
    }
  },
  healthandsafetypolicies: function (data, modelType) {
    this.id = data.org_clause_id.value
    this.policyid = data.policyid.value
    this.sectiontitle = data.sectiontitle.value
    if (data.overall_result.value === 'fail' || data.operating_result.value === 'fail') {
      this.overall_result = 'fail'
    } else if ((data.overall_result.value === 'pass' || data.operating_result.value === '') || (data.overall_result.value === '' || data.operating_result.value === 'pass') || (data.overall_result.value === 'pass' || data.operating_result.value === 'pass')) {
      this.overall_result = 'pass'
    }
    if (modelType === 'actiondetails') {
      this.name = data.name.value
      this.approvername = data.approvername.value
      this.approved_date = data.approved_date.value
      if (data.approvedby.value === 'approve') {
        this.approvedby = 'Approved'
      } else {
        this.approvedby = 'Not approved'
      }

      if (data.overall_result.value === 'pass') {
        this.overall_result2 = 'Pass'
      } else if (data.overall_result.value === 'fail') {
        this.overall_result2 = 'Fail'
      }
      if (data.operating_result.value === 'pass') {
        this.operating_result = 'Pass'
      } else if (data.operating_result.value === 'fail') {
        this.operating_result = 'Fail'
      }
    }
  },
  healthandsafeclause_controls: function (data) {
    this.control_id = data.control_id.value
    this.type = data.type.value
    this.org_clause_id = data.org_clause_id.value
  },
  healthandsafetytask: function (data) {
    this.question = data.question.value
    this.id = data.id.value
    this.model = data.model.value
  },
  healthandsafetyactiondetails: function (data, modelType) {
    this.treatmentplan = data.treatmentplan.value
    this.id = data.org_clause_id.value
    this.hourglassstatus = data.hourglassstatus.value
    if (modelType === 'actiondetails') {
      this.assignedtoname = data.assignedtoname.value
      this.validatedbyname = data.validatedbyname.value
      this.hourglassstatus = data.hourglassstatus.value
      this.treatmentplan_monitor = data.treatmentplan_monitor.value
      this.timeline_formated = data.timeline_formated.value
      this.comment = data.comment.value
      this.cost = data.cost.value
    }
  },
  cmdashboard_control_failed: function (data) {
    this.id = data.id.value
    this.status = data.status.value
    this.model = data.model.value
  }
}

module.exports = Model
