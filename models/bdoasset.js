
var Model =
{
  Bdoassetlist: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.assetdescription = data.assetdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
    this.count = data.count.value
    this.type = data.type.value
    this.category = data.category.value
    this.owner = data.owner.value
    this.properties = data.properties.value
  },
  Bdoassetlist2: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.title = data.title.value
    this.assetdescription = data.assetdescription.value
    this.type = data.type.value
    this.category = data.category.value
    this.owner = data.owner.value
    this.properties = data.properties.value
    this.Typename = data.Typename.value
    this.Categoryname = data.Categoryname.value
    this.Ownername = data.Ownername.value
  },
  getassettyte: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
  },
  getassetOwner: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.role = data.role.value
  },
  update: function (data) {
    this.id = data.id.value
  }
}

module.exports = Model
