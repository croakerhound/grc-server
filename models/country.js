var Product = function (data) {
  this.id = data.id.value
  this.name = data.name.value
  this.iso_code = data.iso_code.value
  this.dialing_code = data.dialing_code.value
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
}

module.exports = Product
