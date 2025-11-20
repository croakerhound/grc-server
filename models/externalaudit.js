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
  saveexternalaudit: function (data) {
    this.id = data.id.value
  },
  modifyexternalaudit: function (data) {
    this.id = data.id.value
    this.title = data.observation_title.value
    this.riskrating = { id: data.risk_rating.value, Name: data.riskratingname.value }
    this.departmenthead = { id: data.department_head.value, Name: data.departmentheadname.value }
    this.impact = data.impact.value
    this.detailedobservation = data.detailed_observation.value
    this.Assertions = data.assertion.value
    this.Frameworkreferences = data.frameworkreference.value
    this.Framework = data.framework.value
    this.Category = data.risk_category.value
    this.Departments = data.department.value
    this.Location = data.location.value
    this.createdby = data.createdby.value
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
    } else {
      this.linktoerm = false
    }
    this.risk_moderator = data.risk_moderator.value
    if (data.notify_moderator.value === 'true') {
      this.notifymoderator = true
    } else {
      this.notifymoderator = false
    }
  },
  risktrackercalendardetails: function (data) {
    this.id = data.id.value
    this.observation_title = data.observation_title.value
    this.timeline_agreed = data.timeline_agreed.value
    this.timeline_agreedformated = data.timeline_agreedformated.value
    this.update_date1 = data.update_date1.value
    this.update_date2 = data.update_date2.value
    this.update_date3 = data.update_date3.value
    this.update_date1formated = data.update_date1formated.value
    this.update_date2formated = data.update_date2formated.value
    this.update_date3formated = data.update_date3formated.value
    this.today = new Date()
  }
}
module.exports = Model
