
var Model =
{
  battleboxlist: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.location = data.location.value
    this.link = data.link.value
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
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
  },
  addbattleboxdetails: function (data) {
    this.id = data.id.value
  },
  battledetails: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.location = data.location.value
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
    this.filelink = data.link.value
    this.fileuploaded_mobile = data.fileuploaded_mobile.value
  }

}

module.exports = Model
