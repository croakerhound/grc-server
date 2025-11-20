
var Model =
{
  getallsurvey: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.type = data.type.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.rolename = data.rolename.value
    this.module_id = data.type.value + '_' + data.id.value
  },
  getregulatorydetails_byid: function (data) {
    this.details = { id: data.id.value, name: data.name.value }
    this.type = data.type.value
  },
  getregulatoryquestions_byid: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.username = data.rolename.value
  }
}

module.exports = Model
