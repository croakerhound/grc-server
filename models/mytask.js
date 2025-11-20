
var Model =
{

  Scheduleresult: function (data) {
    this.id = data.id.value
    this.controlassessmentid = data.controlassessmentid.value
    this.organisation_id = data.organisation_id.value
    this.question = data.question.value
    this.assignedname = data.assignedname.value
    this.assignedto = data.assignedto.value
    this.importance = data.importance.value
    this.createddate = data.createddate1.value
    this.startson = data.startson.value
    if (data.openfor) {
      this.openfor = data.openfor.value
    }
    this.repeatfrequency = data.repeatfrequency.value
    this.endson = data.endson1.value
    this.repeatsnum = data.repeatsnum.value
    this.type = data.type.value
    this.createddateformated = data.createddateformated.value
    this.questiontype = data.questiontype.value
    if (data.control_id) {
      this.policy_id = data.control_id.value
    }
  },
  Scheduledanswers: function (data) {
    this.id = data.id.value
    this.controlassessmentid = data.controlassessment_id.value
    this.rating = data.name.value
    this.questioncreateddate = data.questioncreateddate1.value
    this.questiondate = data.questiondate.value
    this.response = data.response.value
    if (data.identifier) {
      this.identifier = data.identifier.value
    }
    this.username = data.username.value
    this.comment = data.comment.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.answercreateddate = data.answercreateddate.value
    this.question = data.question.value
    this.filelink = data.filelink.value
    this.secondlink = data.secondlink.value
    this.thirdlink = data.thirdlink.value
    this.commentanswer = data.commentanswer.value
    this.commentaddedby = data.commentaddedbyname.value
    this.moderator_review_comment = data.moderator_review.value
    this.assignedto = data.assignedto.value
    this.query = data.query.value
    this.updateddate = data.updateddate_formated.value
    this.updated_moderator = data.updated_moderator.value
    this.previous_res = data.previous_res.value
    this.question_added = data.question_added.value
    this.questiontype = data.questiontype.value
    if (data.control_id) {
      this.policy_id = data.control_id.value
    }
  }
}

module.exports = Model
