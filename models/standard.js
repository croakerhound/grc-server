var Product = function (data) {
  this.id = data.id.value
  this.name = data.name.value
  this.descript = data.description.value
  if (data.weighting) {
    this.weighting = data.weighting.value
  }
  if (data.createdby.value) {
    this.createdby = data.createdby.value
    this.lastname = data.lastname.value
  } else {
    this.createdby = data.deletedfirstname.value
    this.lastname = data.deletedlastname.value
    this.deleted = 'Deleted'
  }
  this.date = data.createddate.value
  this.updateddate = data.updateddate.value
  if (data.activestatus) {
    this.status = data.activestatus.value
  }
  if (data.identifier) {
    this.identifier = data.identifier.value
  }
  if (data.colorcode) {
    this.colorcode = data.colorcode.value
  }
}

module.exports = Product
