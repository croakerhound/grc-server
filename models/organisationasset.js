
var Model =
{
  allassetsoforg: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.assetdescription = data.assetdescription.value
    this.assetcategory = data.assetcategory.value
    this.title = data.title.value
    this.assettype = data.assettype.value
    this.asset_owner = data.asset_owner.value
    this.approved = data.reviewed.value
  },
  getorgassetdetails: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.assetdescription = data.assetdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
  },

  selectvulnerability: function (data) {
    this.id = data.id.value
    this.name = data.vulnerability.value
    this.threat_id = data.threat_id.value
    if (data.department) {
      this.department_function = { id: data.department.value, name: data.department_name.value }
    }
    if (data.owner) {
      this.owner = { id: data.owner.value, Name: data.owner_name.value }
    }
    if (data.impact) {
      this.impact = data.impact.value
    }
  }
}

module.exports = Model
