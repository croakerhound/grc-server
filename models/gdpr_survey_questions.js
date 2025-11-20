
var Model =
{

  Bdorisklist: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.rolename = data.rolename.value
    this.data = data.data.value
    if (data.data.value == 'processor') {
      this.data2 = 'Data processor'
    }
    if (data.data.value == 'controller') {
      this.data2 = 'Data controller'
    }
    this.assignedto = data.assignedto.value
  },
  gdpr_survey_questionsresponsedetails: function (data) {
    this.id = data.id.value
    this.response = data.response.value
    this.responserating = data.rating.value
    this.responseratingname = data.name.value
    this.identifier = data.identifier.value
  }
}

module.exports = Model
