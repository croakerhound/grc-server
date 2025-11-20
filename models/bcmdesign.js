
var Model =
{

  Reportmappingelem: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.attrid = data.attrid.value
    this.type = data.type.value
  },
  Reportalldetails: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
    this.descript = data.descript.value
    if (data.colorcode) {
      this.colorcode = data.colorcode.value
    }
  },
  list: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.title = data.title.value
    this.design_id = data.design_id.value

    this.department_ids = data.department_ids.value

    this.process_ids = data.process_ids.value
    this.business_continuity_strategies = data.business_continuity_strategies.value
    this.maximum = { id: data.maximum_tolerable_time.value, item: data.maximumname.value }
    this.recovery = { id: data.recovery_time_objective.value, item: data.recoveryname.value }
    this.user_checking = { id: data.user_id.value, Name: data.username.value }

    this.recovery_time_objective = data.recovery_time_objective.value
    this.maximum_tolerable_time = data.maximum_tolerable_time.value
    this.manage_risk_id = data.manage_risk_id.value

    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
    this.people_field = data.people.value
    this.immediately_field = data.immediately.value
    this.departmentname = data.name.value
  },
  trendriskscore: function (data) {
    this.count = data.recordcount.value
  },
  design_details: function (data) {
    this.design_id = data.design_id.value
    this.department_ids = data.department_ids.value
    this.process_ids = data.process_ids.value
    this.business_continuity_strategies = data.business_continuity_strategies.value
    this.maximum = { id: data.maximum_tolerable_time.value, item: data.maximumname.value }
    this.recovery = { id: data.recovery_time_objective.value, item: data.recoveryname.value }
    this.user = { id: data.user_id.value, Name: data.username.value }
    this.recovery_time_objective = data.recovery_time_objective.value
    this.maximum_tolerable_time = data.maximum_tolerable_time.value
    this.people = data.people.value
    this.premises = data.premises.value
    this.resources = data.resources.value
    this.suppliers = data.suppliers.value
    this.interdependencies = data.interdependencies.value
    this.immediately = data.immediately.value
    this.after_1_hour = data.after_1_hour.value
    this.after_4_hours = data.after_4_hours.value
    this.after_1_day = data.after_1_day.value
    this.after_2_days = data.after_2_days.value
    this.after_1_week = data.after_1_week.value
  },
  emailnotification: function (data) {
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
