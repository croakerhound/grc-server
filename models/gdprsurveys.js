
var Model =
{
  getgdpr_questions: function (data) {
    this.id = data.id.value
    this.assignedto = data.assignedto.value
    this.questioncreateddate = data.questioncreateddate.value
    this.question = data.question.value
    this.data = data.data.value
  },
  selectresponse: function (data) {
    this.id = data.id.value
    this.response = data.response.value
    this.rating = data.rating.value
    this.identifier = data.identifier.value
  },
  gdprassessmentall_results: function (data) {
    this.id = data.id.value
    this.identifier = data.identifier.value
    this.user_id = data.user_id.value
    this.username = data.username.value
    this.count = data.count.value
  }
}

module.exports = Model
