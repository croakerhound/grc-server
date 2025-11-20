
var Model =
{
  Product: function (data) {
    this.name = data.name.value
  },
  Product2: function (data) {
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.title = data.title.value
    this.org_risk_id = data.org_risk_id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskowner = data.riskowner.value
    this.riskid = data.riskid.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
    if (data.department) {
      this.department = data.department.value
    }
  },
  getfilterheatmap: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  },
  getriskcontrols: function (data) {
    this.id = data.id.value
    this.title = data.title.value
  },
  getriskbycontrol: function (data) {
    this.title = data.title.value
    this.riskowner = data.riskowner.value
    this.department = data.department.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskid = data.riskid.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
    if (data.org_risk_id) {
      this.org_risk_id = data.org_risk_id.value
    }
  },
  Updateriskmaptable: function (data) {
    this.id = data.id.value
    this.row1 = data.row1.value
    this.row2 = data.row2.value
    this.row3 = data.row3.value
    this.row4 = data.row4.value
    this.row5 = data.row5.value
  },
  checkingmorerisk: function (data) {
    this.title = data.title.value
  }
}

module.exports = Model
