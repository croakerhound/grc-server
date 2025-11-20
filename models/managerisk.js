var dateFormat = require('dateformat')
var Model = {

  Product: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.referenceno.value
    this.riskdescription = data.description.value
  },

  autofill: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.title = data.title.value
  },
  assetautofill: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.assetdescription = data.assetdescription.value
    this.title = data.title.value
  },

  managerisk: function (data) {
    this.riskreferenceno = data.referenceno.value
    this.riskdescription = data.description.value
    this.priority = data.priority.value
    this.category = data.category.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
  },

  selectbox: function (data) {
    this.id = data.id.value
    this.role = data.role.value
    this.Name = data.firstname.value
    if (data.lastname.value) {
      this.Name = data.firstname.value + ' ' + data.lastname.value
    }
    if (data.settings.value) {
      this.settings = data.settings.value
    }
  },
  controls: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.controltype = data.controltype.value
  },
  updatecontrols: function (data) {
    this.id1 = data.id.value
    this.keyriskindicator = data.keyriskindicator.value
    this.businesscontinuityrisk = data.businesscontinuityrisk.value
    this.potentialloss = data.potentialloss.value
    this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
    this.inherentimpactscore = data.inherentimpactscore.value
    this.totalinherent = data.totalinherent.value
    this.residuallikelihoodscore = data.residuallikelihoodscore.value
    this.residualimpactscore = data.residualimpactscore.value
    this.totalresidual = data.totalresidual.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.totalresultant = data.totalresultant.value
    this.targetlikelihoodscore = data.targetlikelihoodscore.value
    this.targetimpactscore = data.targetimpactscore.value
    this.totaltarget = data.totaltarget.value
    this.riskdescription = data.riskdescription.value
    this.riskowner = data.riskownerfirstname.value
    this.moderator = data.moderator.value
    this.riskownerid = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.Reviewdt = data.riskreviewdate.value
    this.Frequency = data.riskreviewfrequency.value
    this.Assigned = data.assignedto.value
    this.Assignedname = data.assignetoname.value
    this.monetary1 = data.monetary1.value
    this.monetary2 = data.monetary2.value

    this.assertion = { id: data.assertion.value, Name: data.assertionname.value }

    this.areaofcompliance = { id: data.areaofcompliance.value, Name: data.compliance.value }
    this.country = { id: data.country.value, Name: data.countryname.value }
    this.businessunits = { id: data.businessunits.value, Name: data.business.value }
    this.assetclasses = { id: data.assetclasses.value, Name: data.assetclass.value }
    this.department = { id: data.department.value, Name: data.departmentname.value }
    this.objective = { id: data.boardobjective.value, Name: data.objective.value }
    this.category = { id: data.category.value, Name: data.categoryname.value }
    this.businessprocessarea = { id: data.businessprocessarea.value, Name: data.businessprocess.value }
    this.process = { id: data.processobjective.value, Name: data.processname.value }
    this.product = { id: data.productservices.value, Name: data.productname.value }
    this.framework = { id: data.framework.value, Name: data.frameworkname.value }
    this.frameworkreferences = { id: data.frameworkreferences.value, Name: data.frameworkrefname.value }
    this.standard = { id: data.standards.value, Name: data.standardname.value }

    this.register = { id: data.register.value, Name: data.registername.value }
    this.services = { id: data.services.value, Name: data.servicesname.value }
    this.priority = { id: data.priority.value, Name: data.priorityname.value }
    this.riskassessmentfrequency = {
      id: data.riskassessmentfrequency.value,
      Name: data.riskassessmentfrequencyname.value
    }

    this.businessobjectives = { id: data.strategic_objectives.value, Name: data.business_objectivesname.value }
    this.controlobjectives = { id: data.control_objectives.value, Name: data.control_objectivesname.value }
    this.processobjectives = { id: data.process_objectives.value, Name: data.process_objectivesname.value }
    this.boardrisk = { id: data.board_risk.value, Name: data.board_riskname.value }
    this.risktreatment = { id: data.risk_treatment.value, Name: data.risk_treatmentname.value }
    this.supplier = { id: data.supplier.value, Name: data.suppliername.value }

    this.location = { id: data.location.value, Name: data.locationname.value }
    if(data.missionname){
      this.mission = { id: data.mission.value, Name: data.missionname.value }
    }
    
    
  },
  updatecontrolsdetails: function (data) {
    this.id1 = data.id.value
    this.keyriskindicator = data.keyriskindicator.value
    this.businesscontinuityrisk = data.businesscontinuityrisk.value
    this.potentialloss = data.potentialloss.value
    this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
    this.inherentimpactscore = data.inherentimpactscore.value
    this.totalinherent = data.totalinherent.value
    this.residuallikelihoodscore = data.residuallikelihoodscore.value
    this.residualimpactscore = data.residualimpactscore.value
    this.totalresidual = data.totalresidual.value
    this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
    this.resultantimpactscore = data.resultantimpactscore.value
    this.totalresultant = data.totalresultant.value
    this.targetlikelihoodscore = data.targetlikelihoodscore.value
    this.targetimpactscore = data.targetimpactscore.value
    this.totaltarget = data.totaltarget.value
    this.riskdescription = data.riskdescription.value
    this.riskowner = data.username.value
    this.moderator = data.moderator.value
    this.riskownerid = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.Reviewdt = data.riskreviewdate.value
    this.Frequency = data.riskreviewfrequency.value
    this.Assigned = data.assignedto.value

    this.monetary1 = data.monetary1.value
    this.monetary2 = data.monetary2.value

    this.assertion = { id: data.assertion.value, Name: data.assertionname.value }
    this.areaofcompliance = { id: data.areaofcompliance.value, Name: data.compliance.value }
    this.country = { id: data.country.value, Name: data.countryname.value }
    this.businessunits = { id: data.businessunits.value, Name: data.business.value }
    this.assetclasses = { id: data.assetclasses.value, Name: data.assetclass.value }
    this.department = { id: data.department.value, Name: data.departmentname.value }
    this.objective = { id: data.boardobjective.value, Name: data.objective.value }
    this.category = { id: data.category.value, Name: data.categoryname.value }
    this.businessprocessarea = { id: data.businessprocessarea.value, Name: data.businessprocess.value }
    this.process = { id: data.processobjective.value, Name: data.processname.value }
    this.product = { id: data.productservices.value, Name: data.productname.value }
    this.framework = { id: data.framework.value, Name: data.frameworkname.value }
    this.frameworkreferences = { id: data.frameworkreferences.value, Name: data.frameworkrefname.value }
    this.standard = { id: data.standards.value, Name: data.standardname.value }
    this.priority = { id: data.priority.value, Name: data.priorityname.value }
    this.register = { id: data.register.value, Name: data.registername.value }
    this.services = { id: data.services.value, Name: data.servicesname.value }
    this.riskassessmentfrequency = {
      id: data.riskassessmentfrequency.value,
      Name: data.riskassessmentfrequencyname.value
    }
    this.assignedtoname = data.assignedtoname.value
    this.businessobjectives = { id: data.strategic_objectives.value, Name: data.business_objectivesname.value }
    this.controlobjectives = { id: data.control_objectives.value, Name: data.control_objectivesname.value }
    this.processobjectives = { id: data.process_objectives.value, Name: data.process_objectivesname.value }
    this.boardrisk = { id: data.board_risk.value, Name: data.board_riskname.value }
    this.risktreatment = { id: data.risk_treatment.value, Name: data.risk_treatmentname.value }
    this.supplier = { id: data.supplier.value, Name: data.suppliername.value }
    this.location = { id: data.location.value, Name: data.locationname.value }
    if(data.missionname){
      this.mission = { id: data.mission.value, Name: data.missionname.value }
    }
    
  },
  managecontroldetails: function (data) {
    this.id = data.id.value
    this.controlid = data.controlid.value
    this.description = data.description.value
    this.title = data.title.value
    this.owner = data.combinedname.value
    this.controltype = data.type.value
    this.controlownerid = data.controlowner.value
    this.frequency = data.frequency.value
    this.type = data.controltype.value
    this.controlfrequencyname = data.controlfrequencyname.value
    this.controltypename = data.controltypename.value
    this.controlassessmentfrequencyname = data.controlassessmentfrequencyname.value
    this.controlassessmentfrequency = data.controlassessmentfrequency.value
  },
  updateproposed: function (data) {
    if (data.comments) {
      this.id = data.id.value
      this.organisationid = data.organisationid.value
      this.org_risk_id = data.org_risk_id.value
      this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
      this.inherentimpactscore = data.inherentimpactscore.value
      this.totalinherent = data.totalinherent.value
      this.comments = data.comments.value
      this.rejectcomment = data.rejectcomment.value
      this.assignedto = data.assignedto.value
      this.assignedname = data.username.value
      this.createddate = data.createddate.value
      this.updateddate = data.updateddate.value
      this.createdby = data.createdby.value
      this.updatedby = data.updatedby.value
      this.createdip = data.createdip.value
      this.updatedip = data.updatedip.value

      this.residuallikelihoodscore = data.residuallikelihoodscore.value
      this.residualimpactscore = data.residualimpactscore.value
      this.totalresidual = data.totalresidual.value
    }
    if (data.action) {
      this.control = {
        id: data.id.value,
        managerisk_id: data.managerisk_id.value,
        organisationid: data.organisationid.value,
        controlid: data.controlid.value,
        weightage: data.weightage.value,
        action: data.action.value,
        type: data.type.value
      }
    }
  },
  Controlrating: function (data) {
    this.control_id = data.control_id.value
    this.name = data.name.value
    this.controltype = data.controltype.value
    this.startson = data.startson.value
    this.endson = data.endson.value
    this.repeatsnum = data.repeatsnum.value
    this.repeatfrequency = data.repeatfrequency.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    this.questioncreateddateformated = dateFormat((new Date(data.questioncreateddate.value)), 'isoDate')
    this.createddateformated = dateFormat(new Date(), 'isoDate')
    this.rating = data.rating.value
  },
  Listcontrolrating: function (data) {
    this.id = data.reference_id.value
    this.name = data.name.value
    this.identifier_id = data.identifier.value
  },
  trendriskscore: function (data) {
    this.count = data.recordcount.value
  },
  identity: function (data) {
    this.id = data.id.value
    this.statementtype = data.statementtype.value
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
    if (data.title) {
      this.title = data.title.value
    }
    if (data.riskreferenceno) {
      this.riskreferenceno = data.riskreferenceno.value
    }
  },
  Selectriskreviewdetails: function (data) {
    this.id1 = data.id.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
    this.inherentimpactscore = data.inherentimpactscore.value
    this.totalinherent = data.totalinherent.value
    this.residuallikelihoodscore = data.residuallikelihoodscore.value
    this.residualimpactscore = data.residualimpactscore.value
    this.totalresidual = data.totalresidual.value
    this.riskowner = data.username.value
    this.riskownerid = data.riskowner.value
    this.assignedtoname = data.assignedtoname.value
    this.assignedto = data.assignedto.value
    this.moderator = data.moderator.value
    this.riskmoderator = data.riskmoderator.value
    this.actiondetails_id = data.actiondetails_id.value
    this.reviewstatustreatment = data.reviewstatustreatment.value
    this.reviewstatus = data.reviewstatus.value
    this.riskreview_fromtrackerelement = data.riskreview_fromtrackerelement.value
    this.reviewstatustracker = data.reviewstatustracker.value
  },
  departments: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
  },
  clauseautofill: function (data) {
    this.id = data.id.value
    this.clausesreferenceno = data.clausesreferenceno.value
    this.clausedescription = data.clausedescription.value
    this.clause_reference = data.clause_title.value
  },
  adminconsequence: function (data) {
    this.name = data.name.value
    this.impact = data.impact.value
  },
  admindriver: function (data) {
    this.name = data.name.value
    this.caused_by = data.caused_by.value
  }

}

module.exports = Model
