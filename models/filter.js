
var Model =
{
  Filters: function (data) {
    this.areaofCompliance = data.areaofCompliance.value
    this.areaofCompliance = data.areaofCompliance.value
    this.BusinessProcessArea = data.BusinessProcessArea.value
    this.BoardRisk = data.BoardRisk.value
    this.Category = data.Category.value
    this.BoardObjectives = data.BoardObjectives.value
    this.RiskTreatment = data.RiskTreatment.value
    this.ControlObjectives = data.ControlObjectives.value
    this.Services = data.Services.value
    this.Processes = data.Processes.value
    this.BusinessObjectives = data.BusinessObjectives.value
    this.ProcessObjectives = data.ProcessObjectives.value
  },
  boardreporting: function (data) {
    this.id = data.id.value
    this.boardrisk = data.boardrisk.value
    this.title = data.title.value
    this.department = data.department.value
    this.objectivecolorcode = data.objectivecolorcode.value
    this.categorycolorcode = data.categorycolorcode.value
    this.org_risk_id = data.org_risk_id.value
    this.manage_risk_id = data.manage_risk_id.value
    this.categorykey = data.categorykey.value
    this.objectivekey = data.objectivekey.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskownerid = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
  },
  boardriskdetails: function (data) {
    this.id = data.id.value
    this.boardrisk = data.boardrisk.value
    this.board_risk_category_id = data.board_risk_category_id.value
    if (data.colorcode) {
      this.colorcode = data.colorcode.value
    }
    if (data.colorcode_key) {
      this.colorcode_key = data.colorcode_key.value
    }
    this.boardobjectivename = data.boardobjectivename.value
  },
  trackerelements: function (data) {
    this.id = data.id.value
    this.observation_title = data.observation_title.value
    this.org_risk_id = data.org_risk_id.value
    this.title = data.title.value
    this.type = data.type.value
    this.trackerelementid = data.trackerelementid.value
    this.identifier = data.identifier.value
  },
  Updateriskmaptable: function (data) {
    this.id = data.id.value
    this.row1 = data.row1.value
    this.row2 = data.row2.value
    this.row3 = data.row3.value
    this.row4 = data.row4.value
    this.row5 = data.row5.value
  },
  Organisationcolorcodekey: function (data) {
    this.color_code = data.color_code.value
    this.keyvalue = data.keyvalue.value
    this.Name = data.keyvalue.value
  },
  risk_status_tolerance: function (data) {
    this.Name = data.keyvalue.value
  },
  updatetabledetails: function (data) {
    this.id = data.id.value
    this.level = data.level.value
    this.descriptor = data.descriptor.value
    this.description = data.description.value
  }
}

module.exports = Model
