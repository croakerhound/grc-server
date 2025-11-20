
var Model =
{
  status: function (data) {
    this.id = data.id.value
    this.organisationsettings = data.settings.value
  }
}

module.exports = Model
