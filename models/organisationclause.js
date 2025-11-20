var dateFormat = require('dateformat')
var Model =
{

  orgrisks1: function (data, modelType) {
    if (modelType === 'orgrisks1') {
      this.id = data.id.value
      this.clause_id = data.clause_id.value
      this.clausereferenceno = data.clausereferenceno.value
      var clausedescription = data.clausedescription.value
      if (clausedescription) {
        this.clausedescription = clausedescription.replace(/<[^>]+>/gm, ' ').replace(/[&]nbsp[;]/gi, ' ')
      }
      this.clause_title = data.clause_title.value
      this.approved = data.reviewed.value
      this.archive = data.archive.value
      this.createdby = data.createdby.value
      this.regulatory = data.regulatory.value
      this.best_practice = data.best_practice.value
      this.internal_procedure = data.internal_procedure.value
    } else if (modelType === 'controlassessmentsummary') {
      this.question = data.question.value
      this.title = data.clause_title.value
      this.Assignment = data.Assignment.value
      this.assignedtoname = data.assignedtoname.value
      this.controltype = data.controltype.value
      if (data.identifier.value) {
        if (data.identifier.value === 'minor_fail' || data.identifier.value === 'major_fail' || data.identifier.value === 'fail') {
          this.name = 'Fail'
        } else if (data.identifier.value === 'pass') {
          this.name = 'Pass'
        }
      } else {
        if (data.questioncreateddate.value) {
          this.name = 'Fail'
        }
      }
      this.moderator_review = data.moderator_review.value
      this.org_clause_id = data.org_clause_id.value
      if (data.control_id) {
        this.control_id = data.control_id.value
      }
      this.controlassessmentscheduleanswer_id = data.controlassessmentscheduleanswer_id.value
      if (data.trenddate2) {
        this.trenddate2 = data.trenddate2.value
      }
      this.control_title = data.control_title.value
    } else if (modelType === 'organisationcontrol') {
      this.id = data.id.value
      this.riskreferenceno = data.riskreferenceno.value
      this.description = data.riskdescription.value
      this.risk_id = data.risk_id.value
      this.title = data.title.value
      this.approved = data.reviewed.value
      this.riskowner = data.riskowner.value
      this.configuredid = data.configuredid.value
      this.archive = data.archive.value
      this.riskreviewdate = data.riskreviewdate.value
      this.totalinherent = data.totalinherent.value
      this.totalresidual = data.totalresidual.value
      this.riskowner_id = data.riskowner_id.value
      this.createdby = data.createdby.value
      this.riskmoderator = data.riskmoderator.value
      this.riskmoderator_name = data.riskmoderator_name.value
    } else if (modelType === 'assessment') {
      this.question = data.question.value
      this.title = data.title.value
      this.Assignment = data.Assignment.value
      this.assignedtoname = data.assignedtoname.value
      if (data.identifier.value) {
        if (data.identifier.value === 'minor_fail' || data.identifier.value === 'major_fail' || data.identifier.value === 'fail') {
          this.name = 'Fail'
        } else if (data.identifier.value === 'pass') {
          this.name = 'Pass'
        }
      } else {
        if (data.questioncreateddate.value) {
          this.name = 'Fail'
        }
      }
      this.moderator_review = data.moderator_review.value
      this.riskowner = data.riskowner.value
      this.riskmoderator = data.riskmoderator.value
      this.managerisk_id = data.managerisk_id.value
      this.org_risk_id = data.org_risk_id.value
      this.id = data.id.value
      this.controlassessmentscheduleanswer_id = data.controlassessmentscheduleanswer_id.value
      if (data.trenddate2) {
        this.trenddate2 = data.trenddate2.value
      }
      this.control_title = data.control_title.value
    } else if (modelType === 'mytask' || modelType === 'dashboard') {
      this.id = data.id.value
      this.riskreferenceno = data.riskreferenceno.value
      this.riskdescription = data.description.value
      this.riskowner = data.riskowner.value
      this.createddate = data.createddate.value
      if (modelType === 'mytask') {
        this.trenddate = data.trenddate.value
      }
      if (modelType === 'dashboard') {
        this.riskownername = data.riskowner.value
      }

      this.totalinherent = data.totalinherent.value
      this.totalresidual = data.totalresidual.value
      this.riskmoderator = data.riskmoderator.value
      this.riskmoderatorname = data.riskmoderatorname.value
      this.title = data.title.value
      this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
      this.inherentimpactscore = data.inherentimpactscore.value
      this.resultantimpactscore = data.resultantimpactscore.value
      this.resultantlikelihoodscore = data.resultantlikelihoodscore.value
      this.residualimpactscore = data.residualimpactscore.value
      this.residuallikelihoodscore = data.residuallikelihoodscore.value
      this.totalresultant = data.totalresultant.value
      this.potentialloss = data.potentialloss.value
      this.descript = data.descript.value
      this.riskownerid = data.riskownerid.value
      this.result = data.result.value
      this.riskreviewdate = data.riskreviewdate.value
    }
    if (data.areaofcompliancename) {
      this.areaofcompliancename = data.areaofcompliancename.value
    }
    if (data.assetclassesname) {
      this.assetclassesname = data.assetclassesname.value
    }
    if (data.boardobjectivename) {
      this.boardobjectivename = data.boardobjectivename.value
    }
    if (data.board_riskname) {
      this.board_riskname = data.board_riskname.value
    }
    if (data.strategic_objectivesname) {
      this.strategic_objectivesname = data.strategic_objectivesname.value
    }
    if (data.businessprocessareaname) {
      this.businessprocessareaname = data.businessprocessareaname.value
    }
    if (data.businessunitsname) {
      this.businessunitsname = data.businessunitsname.value
    }
    if (data.controlobjectivename) {
      this.controlobjectivename = data.controlobjectivename.value
    }
    if (data.countryname) {
      this.countryname = data.countryname.value
    }
    if (data.departmentname) {
      this.departmentname = data.departmentname.value
    }
    if (data.frameworkname) {
      this.frameworkname = data.frameworkname.value
    }
    if (data.processobjectivename) {
      this.processobjectivename = data.processobjectivename.value
    }
    if (data.treatmentname) {
      this.treatmentname = data.treatmentname.value
    }
    if (data.suppliername) {
      this.suppliername = data.suppliername.value
    }
    if (data.riskassessmentfrequencyname) {
      this.riskassessmentfrequencyname = data.riskassessmentfrequencyname.value
    }
    if (data.servicesname) {
      this.servicesname = data.servicesname.value
    }
    if (data.standardsname) {
      this.standardsname = data.standardsname.value
    }
    if (data.registername) {
      this.registername = data.registername.value
    }
    if (data.frameworkreferencesname) {
      this.frameworkreferencesname = data.frameworkreferencesname.value
    }
    if (data.productservicesname) {
      this.productservicesname = data.productservicesname.value
    }
    if (data.categoryname) {
      this.categoryname = data.categoryname.value
    }
    if (data.process_objectivesname) {
      this.process_objectivesname = data.process_objectivesname.value
    }
    if (data.priorityname) {
      this.priorityname = data.priorityname.value
    }
    if (data.assertionname) {
      this.assertionname = data.assertionname.value
    }
    if (data.locationname) {
      this.locationname = data.locationname.value
    }
    if (data.sample2name) {
      this.sample2name = data.sample2name.value
    }
  },
  Orgclausedetails: function (data) {
    this.id = data.id.value
    this.clause_id = data.clause_id.value
    this.clausereferenceno = data.clausereferenceno.value
    if (data.policymappinginfo.value === 'true') {
      this.policymappinginfo = true
    }
    if (data.policymappinginfo.value === 'false') {
      this.policymappinginfo = false
    }
    this.clausedescription = data.clausedescription.value
    this.recommendedaction = data.recommendedaction.value
    this.clause_title = data.clause_title.value
    this.approved = data.reviewed.value
    this.clausecategory = { id: data.clause_category.value, name: data.clausecategoryname.value }
    this.best_practice = { id: data.best_practiceid.value, name: data.best_practice.value }
    this.internal_procedure = { id: data.internal_procedureid.value, name: data.internal_procedure.value }
    this.regulatory = { id: data.regulation.value, name: data.regulatory.value }
    this.compliancetype = { id: data.compliancetype.value, name: data.compliancetypename.value }
    this.subprocess = { id: data.subprocess.value, name: data.subprocessname.value }
    this.procedurereference = data.procedurereference.value
    if (data.link_to_erm.value === 'true') {
      this.linktoerm = true
    }
    if (data.notify_moderator.value === 'true') {
      this.notify_moderator = true
    }
    if (data.risk_moderator.value) {
      this.riskmoderator = { id: data.risk_moderator.value, Name: data.risk_moderatorname.value }
    }
  },
  cmmodulecontrols: function (data) {
    this.controls = { id: data.id.value, title: data.title.value, type: data.type.value }

    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.objective.value
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.objective_id = data.objective_id.value
    this.control_rolestatus = data.control_rolestatus.value

    this.type = data.type.value
    var arrayOwners
    if (data.controlowner.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }]
      arrayOwners = [data.controlownername.value]
    } else {
      this.control_owners = [{}]
    }
    if (data.control_owner_2.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value]
    }

    if (data.control_owner_3.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value]
    }

    if (data.control_owner_4.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }, { name: { id: data.control_owner_4.value, Name: data.controlownername_4.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value]
    }
    if (data.control_owner_5.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }, { name: { id: data.control_owner_4.value, Name: data.controlownername_4.value } }, { name: { id: data.control_owner_5.value, Name: data.controlownername_5.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value, data.controlownername_5.value]
    }
    if (arrayOwners) {
      this.array_owners = (arrayOwners).toString()
    }
  },
  cmmappingelem: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.attrid = data.attrid.value
    this.type = data.type.value
    this.managerisk_field = data.managerisk_field.value
  },
  Reportalldetails: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
    this.descript = data.descript.value
  },
  identity: function (data) {
    this.id = data.id.value
  },
  manageclausemappingelmdetails: function (data) {
    this.moreinfo = [{ id: data.category.value, Name: data.riskcategoryname.value, tbname: 'Category' },
      { id: data.department.value, Name: data.departmentname.value, tbname: 'Departments' },
      { id: data.framework.value, Name: data.frameworkname.value, tbname: 'Framework' },
      { id: data.frameworkreferences.value, Name: data.frameworkreferencename.value, tbname: 'Frameworkreferences' },
      { id: data.assertion.value, Name: data.assertionname.value, tbname: 'Assertions' },
      { id: data.areaofcompliance.value, Name: data.compliancename.value, tbname: 'Compliance' },
      { id: data.country.value, Name: data.countryname.value, tbname: 'Country' },
      { id: data.location.value, Name: data.locationname.value, tbname: 'Location' },
      { id: data.likely_source_of_misstatements.value, Name: data.likely_source_of_misstatementname.value, tbname: 'Likely_source_of_misstatements' }
    ]
  },
  clause_controls_details: function (data) {
    this.control_id = data.control_id.value
    this.type = data.type.value
  },

  Product2: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.subject = data.subject.value
    this.identifier = data.identifier.value
    this.description = data.description.value
    this.createdby = data.createdby.value
    this.createddate = data.createddate.value
    this.updateddate = data.updateddate.value
  },
  dashboard_control_failed: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.status = data.status.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    this.control_id = data.control_id.value
  },
  assessmentcontrolfailedstatus: function (data) {
    this.org_clause_id = data.org_clause_id.value
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    if (data.linkwith_control_status.value === 'minor_fail' || data.linkwith_control_status.value === 'major_fail' || data.linkwith_control_status.value === 'fail') {
      this.linkwith_control_status = 'Failed'
    } else if (data.linkwith_control_status.value === 'pass') {
      this.linkwith_control_status = 'Passed'
    }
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
  getclauselibraryfilter: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  },
  clausecategories: function (data) {
    this.id = data.id.value
    this.identifier = data.identifier.value
    if (data.name) {
      this.name = data.name.value
    }
    if (data.description) {
      this.description = data.description.value
    }
  },
  policies_mapping: function (data) {
    this.sectiontitle = data.sectiontitle.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.id = data.id.value
    this.cmrepository_complianceid = data.cmrepository_complianceid.value
    this.followBtnImgUrl = 'fa fa-eye'
    this.theme = data.theme.value
    if (data.overall_result.value === 'pass') {
      this.overall_result = { id: 'pass', name: 'Pass' }
    } else if (data.overall_result.value === 'fail') {
      this.overall_result = { id: 'fail', name: 'Fail' }
    } else {
      this.overall_result = { id: 'null', name: '' }
    }
    if (data.operating_result.value === 'pass') {
      this.operating_result = { id: 'pass', name: 'Pass' }
    } else if (data.operating_result.value === 'fail') {
      this.operating_result = { id: 'fail', name: 'Fail' }
    } else {
      this.operating_result = { id: 'null', name: '' }
    }
    if(data.design_comment){
      this.design_comment = data.design_comment.value
    }
    if(data.operating_comment){
      this.operating_comment = data.operating_comment.value
    }
  },
  clause_policies_mapping: function (data) {
    this.id = data.id.value
    this.description = data.description.value
  },
  controlassessmentsummaryCount: function (data) {
    this.count = data.recordcount.value
  },
  querystatus: function (data) {
    this.id = data.id.value
    this.controlassessmentscheduleanswer_id = data.controlassessmentscheduleanswer_id.value
    this.answered_by = data.answered_by.value
  },
  getthemedetails: function (data) {
    if (data.id) {
      this.id = data.id.value
    }
    if (data.name) {
      this.name = data.name.value
    }
  },
  compliancetype: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
  },
  selectcompliancetype: function (data) {
    this.compliancetype = { id: data.compliancetype.value, name: data.compliancetypename.value }
  },
  selectcompliancedetail: function (data) {
    this.clause_category = { id: data.clause_category.value, name: data.clausecategoryname.value }
    this.compliancetype = { id: data.compliancetype.value, name: data.compliancetypename.value }
    if (data.best_practicename) {
      this.best_practice = { id: data.best_practice.value, name: data.best_practicename.value }
    }
    if (data.internal_procedurename) {
      this.internal_procedure = { id: data.internal_procedure.value, name: data.internal_procedurename.value }
    }
    if (data.regulationname) {
      this.regulatory = { id: data.regulation.value, name: data.regulationname.value }
    }
  },
  getdrfile: function (data) {
    this.clause_id = data.clause_id.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.sectionid = data.sectionid.value
  },
  Emailcm: function (data) {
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
