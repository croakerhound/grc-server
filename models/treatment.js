
var Model = {

  treatmentlist: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskowner = data.riskowner.value
    this.totalinherent = data.totalinherent.value
    this.title = data.title.value
    this.descript = data.descript.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskownerid = data.riskownerid.value
  },
  list: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.description.value
    this.riskowner = data.riskowner.value
    this.createddate = data.createddate.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.title = data.title.value
    this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
    this.inherentimpactscore = data.inherentimpactscore.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.residualimpactscore = data.residualimpactscore.value
    this.residuallikelihoodscore = data.residuallikelihoodscore.value
    this.totalresultant = data.totalresultant.value
    this.descript = data.descript.value
    this.riskownerid = data.riskownerid.value
    this.riskreviewdate = data.riskreviewdate.value
    this.reviewstatus = data.reviewstatus.value
    this.trenddate = data.trenddate.value
    this.trenddateq3 = data.trenddateq3.value
    this.reviewer = data.reviewer.value
    this.rolestatus = data.rolestatus.value
    this.proposedriskby = data.proposedriskby.value
    this.riskmoderator = data.riskmoderator.value
    if (data.createdby) {
      this.createdby = data.createdby.value
    }
  },
  trendriskscore: function (data) {
    if (data.recordcount) {
      this.count = data.recordcount.value
    }
    if (data.score) {
      this.id = data.id.value
      this.value = data.value.value
      this.createddate = data.createddate.value
      this.score = data.score.value
    }
    if (data.scoreq3) {
      this.idq3 = data.idq3.value
      this.value3 = data.value3.value
      this.createddateq3 = data.createddateq3.value
      this.scoreq3 = data.scoreq3.value
    }
  },

  treatmentdetails: function (data) {
    this.id = data.id.value
    this.referenceno = data.riskreferenceno.value
    this.description = data.description.value
    this.riskowner = data.riskowner.value
    this.createddate = data.createddate.value
    this.totalinherent = data.totalinherent.value
    this.title = data.title.value
    this.descript = data.descript.value
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = data.assignedto.value
    this.validatedby = data.validatedby.value
    this.cost = data.cost.value
    this.assignedtoname = data.assignedtoname.value
    this.validatedbyname = data.validatedbyname.value
    this.status = data.status.value
    this.remarks = data.remarks.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskownerid = data.riskownerid.value
    this.hourglassstatus = data.hourglassstatus.value
    this.action_id = data.action_id.value
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
    this.treatmentplan_monitor = data.treatmentplan_monitor.value
    this.validateduser_comment = data.validateduser_comment.value
    this.reviewer = data.reviewer.value
  },
  rtphistory: function (data) {
    this.id = data.id.value
    this.managerisk_id = data.managerisk_id.value
    this.treatmentplan = data.treatmentplan.value
    this.action_createddate = data.action_createddate.value
    if (data.status.value === 'done') {
      this.status = 'Done'
    }
    if (data.status.value === 'pending') {
      this.status = 'Pending'
    }
    this.title = data.title.value
    this.riskdescription = data.riskdescription.value
    this.riskreferenceno = data.riskreferenceno.value
  },
  viewplandetails: function (data) {
    this.actionid = data.id.value
    this.treatment = { id: data.treatment.value, name: data.treatmentname.value }
    this.treatmentplan = data.treatmentplan.value
    this.assignedto = { id: data.assignedto.value, Name: data.assignedtoname.value }
    this.validatedby = { id: data.validatedby.value, Name: data.validatedbyname.value }
    this.timeline = data.timeline.value
    this.cost = data.cost.value
    if (data.treatmentname.value === 'Treat') {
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
  riskreviewfrequency: function (data) {
    this.id = data.id.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskreviewfrequency = data.riskreviewfrequency.value
    this.title = data.title.value
  },
  riskreviewfrequencyemail: function (data) {
    this.id = data.id.value
    this.managerisk_id = data.managerisk_id.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskreviewfrequency = data.riskreviewfrequency.value
    this.title = data.title.value
    this.assignedtoname = data.assignedtoname.value
    this.riskreferenceno = data.riskreferenceno.value
    this.email = data.email.value
  },
  frequencyemailcontent: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.subject = data.subject.value
    this.identifier = data.identifier.value
    this.description = data.description.value
    this.createdby = data.createdby.value
    this.createddate = data.createddate.value
    this.updateddate = data.updateddate.value
  },
  mailtoriskreviewer: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  }

}

module.exports = Model
