
var Model =
{
  phonedirectorylist: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.contacts = data.contacts.value
    this.company = data.company.value
    this.email = data.email.value
  },
  phonedetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.contact = data.contacts.value
    this.company = data.company.value
    if (data.type.value === 'internal') {
      this.type = { id: data.type.value, name: 'Internal' }
    }
    if (data.type.value === 'external') {
      this.type = { id: data.type.value, name: 'External' }
    }
    this.category = data.category.value
    this.email = data.email.value
  },
  nofitydetails: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
  },
  nofityalldetails: function (data) {
    if (data.email) {
      this.email = data.email.value
      this.name = data.name.value
    }
  }
}

module.exports = Model
