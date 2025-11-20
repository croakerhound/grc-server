var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
    this.objtype = data.objtype.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.appetitescore = data.appetitescore.value
  },
  Product2: function (data) {
    this.control = {
      value: data.startvalue.value,
      value2: data.endvalue.value,
      colorcode: data.colorcode.value,
      key: data.keyvalue.value,
      font_colorcode: data.font_colorcode.value
    }
  },
  Product3: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
    this.objtype = data.objtype.value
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
    this.dialtype = data.dialtype.value
    this.appetitescore = data.appetitescore.value
    if (data.orga_id.value) {
      this.organisation = { id: data.orga_id.value, name: data.organisationname.value }
    }
  },
  Categories: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.description.value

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
    this.dialtype = data.dialtype.value
    this.appetitescore = data.appetitescore.value
    if (data.orga_id.value) {
      this.organisation = { id: data.orga_id.value, name: data.organisationname.value }
    }
  },
  controlobjectived: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
  }
}

module.exports = Model
