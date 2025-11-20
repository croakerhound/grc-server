
var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.attrid = data.attrid.value
    this.type = data.type.value
    this.managerisk_field = data.managerisk_field.value
  },
  Product2: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
  },
  Product3: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
    this.descript = data.descript.value
  },
  boardobj: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
  },
 
  Userriskevaluation: function (data) {
    this.id = data.id.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.objectivecolorcode = data.objectivecolorcode.value
    this.categorycolorcode = data.categorycolorcode.value
    this.descript = data.descript.value
    this.riskowner = data.riskowner.value

    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
  },
  riskevaluation: function (data) {
    this.id = data.id.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskscorecolor = data.riskscorecolor.value
    this.descript = data.descript.value
    this.riskowner = data.riskowner.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
  },
  controlownersdetails: function (data) {
    this.id = data.id.value
    this.controlownerconsequence = data.controlownerconsequence.value
    this.controlowner = data.controlowner.value
  },
  risktolerance: function (data) {
    this.reference_id = data.reference_id.value
    this.name = data.name.value
    this.appetiteby = data.appetiteby.value
    this.appetitescore = data.appetitescore.value
    this.dialtype = data.dialtype.value
  },
  risktolerancedetails: function (data) {
    this.startValue = Number(data.startvalue.value)
    this.endValue = Number(data.endvalue.value)
    this.color = '#' + data.colorcode.value
    this.key = data.keyvalue.value
    this.balloonText = data.keyvalue.value
    this.innerRadius = '90%'
    this.font_colorcode = '#' + data.font_colorcode.value
  },
  groupriskmap: function (data) {
    this.id = data.id.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.totalresultant = data.totalresultant.value
  },
  organisationusers: function (data) {
    this.department = data.name.value
    this.departmentid = data.department.value
    this.riskownername = data.riskownername.value
  },
  organisationcontrolowners: function (data) {
    this.departmentid = data.department.value
    this.controlowner = data.controlowner.value
    this.controlowner_2 = data.controlowner_2.value
    this.controlowner_3 = data.controlowner_3.value
    this.controlowner_4 = data.controlowner_4.value
    this.controlowner_5 = data.controlowner_5.value
  },
  getfilterentity: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  },
  riskboardobj: function (data) {
    this.title = data.title.value
    this.org_risk_id = data.org_risk_id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskmoderator = data.riskmoderator.value
    this.riskowner = data.riskowner.value
    this.id = data.id.value
    this.department = data.department.value
  },
  getfilterheatmap: function (data) {
    this.value = data.value.value
  },
  getriskrelateddetails: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.riskreferenceno = data.riskreferenceno.value
  }
}

module.exports = Model
