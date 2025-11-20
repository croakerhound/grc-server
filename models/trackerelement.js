const lookup = require('country-code-lookup')
const Latlong = require('./latlong')
var Model =
{
  linkrisksorg: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.managerisk_id = data.managerisk_id.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
  },
  trackerelements: function (data) {
    this.id = data.id.value
    this.observation_title = data.observation_title.value
    this.type = data.type.value
    this.identifier = data.identifier.value
    this.risk_moderator = data.risk_moderator.value

    if (data.action_owner) {
      this.action_owner = data.action_owner.value
    }
    if (data.createdby) {
      this.createdby = data.createdby.value
    }
    if (data.validated_by) {
      this.validated_by = data.validated_by.value
    }
    if (data.archive) {
      this.archive = data.archive.value
    }
  },
  risktrackerelements: function (data, modelType) {
    if (modelType === 'aml') {
      this.title = data.title.value
      this.id = data.id.value
      this.managerisk_id = data.managerisk_id.value
      this.riskowner = data.riskowner.value
      this.riskmoderator = data.riskmoderator.value
      this.riskreferenceno = data.riskreferenceno.value
    } else if (modelType === 'risks_by_location') {
      this.value = data.count.value
      this.name = data.name.value
      this.location = data.location.value

      var name1 = (data.name.value).charAt(0).toUpperCase() + (data.name.value).slice(1)
      var countryCode = lookup.byCountry(name1)
      if (countryCode) {
        this.code = Latlong[countryCode.iso2]
      }
      this.color = '#2daea3'
    } else if (modelType === 'risks_by_location_popup') {
      this.id = data.id.value
      this.title = data.title.value
      this.org_risk_id = data.org_risk_id.value
      this.riskreferenceno = data.riskreferenceno.value
      this.riskowner = data.riskowner.value
      this.riskmoderator = data.riskmoderator.value
    } else {
      this.tracker_element_id = data.tracker_element_id.value
      this.tracker_type = data.tracker_type.value
      this.risks = {
        id: data.org_risk_id.value,
        title: data.title.value,
        riskreferenceno: data.riskreferenceno.value,
        riskowner: data.riskowner.value,
        riskmoderator: data.riskmoderator.value,
        managerisk_id: data.managerisk_id.value
      }

      this.tracker_table_id = data.id.value
      this.riskreview_fromtrackerelement = data.riskreview_fromtrackerelement.value
    }
  },
  controltrackerelements: function (data) {
    this.tracker_element_id = data.tracker_element_id.value
    this.tracker_type = data.tracker_type.value
    this.controls = {
      id: data.control_id.value,
      title: data.title.value,
      referenceno: data.referenceno.value
    }
    this.tracker_table_id = data.id.value
    this.linkwith_control_status = data.linkwith_control_status.value
  },
  link_with_erm_control: function (data) {
    this.id = data.control_id.value
  },
  gettrackerelementFilter: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  }

}

module.exports = Model
