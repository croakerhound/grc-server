var dateFormat = require('dateformat')
var Model =
{
  Questions: function (data) {
    this.id = data.id.value
    this.organisation_id = data.organisation_id.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.importance = data.importance.value
    this.username = data.username.value
    if (data.assessmentcreate.value != '01/01/1900') {
      this.assessmentcreateddate = data.assessmentcreate.value
    } else {
      this.assessmentcreateddate = ''
    }
    this.assessmentcreatedby = data.assessmentcreatedbyname.value
    if(data.test_filename){
      
      this.test_filename = data.test_filename.value
    }
    if(data.test_originalfilename){
      this.test_originalfilename = data.test_originalfilename.value
    }
    if(data.existing){
      this.existing = data.existing.value
    }
    if(data.entity_id){
      this.entity_id = data.entity_id.value
    }
  },
  SocTestComment: function (data) {
    if(data.comment_filename){
      
      this.comment_filename = data.comment_filename.value
    }
    if(data.comment_originalfilename){
      this.comment_originalfilename = data.comment_originalfilename.value
    }
  },
  schedule: function (data) {
    this.startondate = data.startson.value
    this.ipnumber = data.repeatsnum.value
    this.endson = data.endson.value
    this.ends = data.ends.value
    this.datenum = data.occurances.value
    this.openfor = data.openfor.value
    this.Repeatsby = data.repeatsby.value
    this.Frequency = data.repeatfrequency.value
    this.type = data.type.value
    this.controlassessmentschedule_id = data.id.value
  },
  Response: function (data) {
    this.id = data.id.value
    this.response = data.response.value
    this.responserating = data.rating.value
    this.responseratingname = data.name.value
  },
  Result: function (data) {
    this.id = data.id.value
    this.managecontrol_id = data.managecontrol_id.value
    this.organisation_id = data.organisation_id.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.importance = data.importance.value
  },
  Result2: function (data) {
    this.id = data.id.value
    this.managecontrol_id = data.managecontrol_id.value
    this.controlassessmentid = data.controlassessmentid.value
    this.organisation_id = data.organisation_id.value
    this.comment = data.comment.value
    this.createddate = data.createddate.value
    this.updateddate = data.updateddate.value
    this.createdby = data.createdby.value
    this.updatedby = data.updatedby.value
    this.createdip = data.createdip.value
    this.updatedip = data.updatedip.value
    this.responseid = data.responseid.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.importance = data.importance.value
    this.idcontrolassessment = data.idcontrolassessment.value
    if (data.responseid.value) {
      this.response = data.response.value
      this.rating = data.rating.value
      this.username = data.username.value
      this.responseratingname = data.name.value
    }
  },
  Risktreat: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
  },
  report_actiondetails: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
    this.description = data.description.value
  },
  Getactiondetails: function (data) {
    this.actionid = data.id.value
    this.treatment = { id: data.treatment.value, name: data.treatmentname.value }
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = { id: data.assignedto.value, Name: data.assignedtoname.value }
    this.validatedby = { id: data.validatedby.value, Name: data.validatedbyname.value }
    this.timeline = data.timeline.value
    this.cost = data.cost.value
    if (data.treatmentname.value == 'Treat') {
      this.treatselected = true
    } else {
      this.treatselected2 = true
    }
    this.validated = data.validatestatus.value
    this.action_createdby = data.action_createdby.value
    this.comment = data.comment.value
    this.treatmentplan_monitor = data.treatmentplan_monitor.value
    this.treatment_comment = data.treatment_comment.value
  },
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
    this.repeatfrequency = data.repeatfrequency.value
    this.endson = data.endson1.value
    this.repeatsnum = data.repeatsnum.value
    this.type = data.type.value
    this.createddateformated = data.createddateformated.value
    if (data.assessmenttype) {
      this.assessmenttype = data.assessmenttype.value
    }
    if(data.entity_id){
      this.entity_id = data.entity_id.value
    }
  },
  Scheduledanswers: function (data) {
    this.id = data.id.value
    this.controlassessmentid = data.controlassessment_id.value
    this.rating = data.name.value
    this.questioncreateddate = data.questioncreateddate1.value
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
    if (data.moderator_deleted) {
      this.moderator_deleted = data.moderator_deleted.value
    }
    if (data.assessmenttype) {
      this.assessmenttype = data.assessmenttype.value
    }
  },
  Evaluationdetails: function (data) {
    this.id = data.id.value
    this.value = data.startvalue.value
    this.value2 = data.endvalue.value
    this.colorcode = data.colorcode.value
    this.key = data.keyvalue.value
    this.appetitescore = data.appetitescore.value
    this.totalresultant = data.totalresultant.value
    this.dialtype = data.dialtype.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.font_colorcode = data.font_colorcode.value
    this.previous_resultantlikelihoodscore = data.previous_resultantlikelihoodscore.value
    this.previous_resultantimpactscore = data.previous_resultantimpactscore.value
  },
  controldata: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.control_id = data.control_id.value
    this.type = data.type.value
  },
  Identity: function (data) {
    if (data.id) {
      this.id = data.id.value
    }
    if (data.type) {
      this.type = data.type.value
    }
    if (data.name) {
      this.name = data.name.value
    }
    if (data.riskowner) {
      this.riskowner = data.riskowner.value
      this.title = data.title.value
      this.id = data.id.value
      this.org_risk_id = data.org_risk_id.value
    }
  },
  getmoderatordetails: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  },
  changestartdate: function (data) {
    var i
    this.startsondatenew = ''
    if (data.type) {
      if (data.repeatfrequency.value == 'Daily') {
        i = 1
        if (data.repeatsnum.value) {
          i = 1 * (data.repeatsnum.value)
        }
      }
      if (data.repeatfrequency.value == 'Weekly') {
        i = 7
        if (data.repeatsnum.value) {
          i = 7 * (data.repeatsnum.value)
        }
      }
      if (data.repeatfrequency.value == 'Monthly') {
        i = 30
        if (data.repeatsnum.value) {
          i = 30 * (data.repeatsnum.value)
        }
      }
      if (data.repeatfrequency.value == 'Yearly') {
        i = 365
        if (data.repeatsnum.value) {
          i = 365 * (data.repeatsnum.value)
        }
      }
      var startsondate = new Date(data.startson.value)
      this.oldstartsondate = dateFormat(new Date(data.startson.value), 'isoDate')
      var endson = new Date(data.endson.value)
      startsondate.setDate(startsondate.getDate() + i)
      this.controlassessmentscheduleid = data.id.value
      if (startsondate <= endson) {
        this.startsondatenew = dateFormat(new Date(startsondate), 'isoDate')
      } else {
        this.startsondatenew = 'delete'
      }
      this.controlassessmentid = data.controlassessmentid.value
    }
  },
  startdate_revision: function (data) {
    this.createddate = data.createddate.value
    this.old_start__date = data.old_start__date.value
    this.issued_by = data.issued_by.value
  },
  add_review_answer: function (data) {
    if (data.identifier) {
      this.identifier = data.identifier.value
    }
    if (data.controlassessment_id) {
      this.controlassessment_id = data.controlassessment_id.value
      this.datenew = data.datenew.value
      this.questioncreateddate = dateFormat(new Date(data.questioncreateddate.value), 'isoDate')
    }
  },
  controlassessmentsummaryCount: function (data) {
    this.count = data.recordcount.value
  },
  list_query: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.createdby = data.createdby.value
    this.createdby_name		= data.createdby_name.value
    this.answer = data.answer.value
    this.filename = data.filename.value
    this.originalfilename	= data.originalfilename.value
    this.answered_by = data.answered_by.value
    this.answeredby_name	= data.answeredby_name.value
    this.createdon = dateFormat(new Date(data.createddate.value), 'dd/mm/yyyy')
  },
  querystatus: function (data) {
    this.id = data.id.value
    this.controlassessmentscheduleanswer_id = data.controlassessmentscheduleanswer_id.value
    this.answered_by = data.answered_by.value
  },
  Answeredornot: function (data) {
    this.id = data.id.value
  },
  scoreflipbacktors: function (data) {
    this.id = data.id.value
    this.org_risk_id = data.org_risk_id.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  deleteddetails: function (data) {
    this.datenew = data.datenew.value
    this.questioncreateddate = dateFormat(new Date(data.questioncreateddate.value), 'isoDate')
  },
  scheduledanswerspending: function (data) {
    this.controlassessmentid = data.controlassessment_id.value
    this.questioncreateddate = data.questioncreateddate1.value
    this.assessmenttype = data.assessmenttype.value
  },
  emailtoriskowneritems: function (data) {
    if (data.riskowner) {
      this.riskowner = data.riskowner.value
      this.org_risk_id = data.org_risk_id.value
      this.control_id = data.control_id.value
      this.email_setting = data.email_setting.value
      this.firstname = data.firstname.value
      this.autofailemail = data.autofailemail.value
      this.email = data.email.value
      this.type = data.type.value
      this.referenceno = data.referenceno.value
      this.title = data.title.value
    }
  },
  Selectautofailed: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
  }
}

module.exports = Model
