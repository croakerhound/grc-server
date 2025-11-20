
var Model =
{
  documentrepoUpload: function (data) {
    this.filename = data.filename.value
  },

  getdocrepobyId: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  }
}

module.exports = Model
