var dateFormat = require('dateformat')
var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.mandatory = data.mandatory.value
  },
  Product2: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.description.value
  },
  Autofillcontrol: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.title = data.title.value
  },
  urldetails: function (data) {
    this.filename = data.filename.value
    this.bcm = data.bcm.value
  },
  gdprpolicyuploadfile: function (data) {
    this.gdpr = data.gdpr.value
    this.originalgdprname = data.originalgdprname.value
  },
  footerdetails: function (data) {
    this.address = data.address.value
    this.email_address = data.email_address.value
    this.web_address = data.web_address.value
    this.contactnum = data.contactnum.value
    this.name = data.name.value
    this.currency = data.currency.value
    this.potentialloss = data.potentialloss.value
    this.monetaryimpact = data.monetaryimpact.value
    this.appetiteby = data.appetiteby.value
    if (data.flip) {
      this.flip = data.flip.value
    }
  },
  organisationdetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
    this.type = data.type.value
    this.category = data.category.value
    this.contactnum = data.contactnum.value
    this.country = data.country.value
    this.no_of_records = data.no_of_records.value
    this.prefix = data.prefix.value
    this.managedby = data.managedby.value
    this.originalfilename = data.originalfilename.value
    this.originallogoname = data.originallogoname.value
    this.address = data.address.value
    this.email_address = data.email_address.value
    this.web_address = data.web_address.value
    this.appetiteby = data.appetiteby.value
    this.filename = data.filename.value
    this.logoname = data.logo.value
    this.currency = data.currency.value
    this.potentialloss = data.potentialloss.value
    this.monetaryimpact = data.monetaryimpact.value
    this.emailnotification = data.emailnotification.value
    this.settings = data.settings.value
    this.flip = data.flip.value
    this.email_setting = data.email_setting.value
    this.boardreporting = data.boardreporting.value
    this.clusterreporting = data.clusterreporting.value

    this.rangeselect = data.rangeselect.value

    this.bcmname = data.bcm.value
    this.originalbcmname = data.originalbcmname.value

    this.gdprname = data.gdpr.value
    this.originalgdprname = data.originalgdprname.value

    this.autofailemail = data.autofailemail.value
    if (data.mtpdcount) {
      this.mtpdcount = data.mtpdcount.value
    }
  },
  updatetabledetails: function (data) {
    this.id = data.id.value
    this.level = data.level.value
    this.descriptor = data.descriptor.value
    this.description = data.description.value
  },
  getorg: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.descript = data.descript.value
    this.type = data.type.value
    this.category = data.category.value
    this.contactnum = data.contactnum.value
    this.country = data.country.value
    this.no_of_records = data.no_of_records.value
    this.prefix = data.prefix.value
    this.managedby = data.managedby.value
  },
  Updateriskmaptable: function (data) {
    this.id = data.id.value
    this.row1 = data.row1.value
    this.row2 = data.row2.value
    this.row3 = data.row3.value
    this.row4 = data.row4.value
    this.row5 = data.row5.value
  },
  Updatecolorcodekey: function (data) {
    this.id = data.id.value
    this.color_code = data.color_code.value
    this.key = data.keyvalue.value
  },
  settings: function (data) {
    this.id = data.id.value
    this.module_id = data.module_id.value
    this.name = data.name.value
  },
  getrolecount: function (data) {
    this.number_of_users = data.number_of_users.value
    this.no_of_users_added = data.no_of_users_added.value
  },
  risktrackeroption: function (data) {
    this.id = data.id.value
    this.reference_id = data.reference_id.value
    this.name = data.name.value
  },
  listtrackerriskratings: function (data) {
    this.reference_id = data.reference_id.value
    this.name = data.name.value
    this.colorcode = data.colorcode.value
  },
  Getmaptracker: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.mandatory = data.mandatory.value
    this.type = data.type.value
  },
 
  Getoptions: function (data) {
    this.reference_id = data.reference_id.value
    this.identifier = data.identifier.value
    this.name = data.name.value
  },
  organisationuserdata: function (data) {
    var i
    if (data.Name.value) {
      this.Name = data.Name.value.replace(/\w\S*/g, function (x) {
        return x.charAt(0).toUpperCase() +
				x.substr(1).toLowerCase()
      })
    }

    if (data.Role.value) {
      this.Role = data.Role.value.replace(/\w\S*/g, function (x) {
        return x.charAt(0).toUpperCase() +
				x.substr(1).toLowerCase()
      })
    }
    this.Username = data.Username.value
    this['Email Address'] = data.Email.value
    if (data.active.value == 'true') {
      this.Active = 'Yes'
    } else {
      this.Active = 'No'
    }
    var Modules = []

    if (data.settings && data.settings.value) {
      data.settings.value = (data.settings.value).split(',')

      for (i in data.settings.value) {
        if (data.settings.value[i] == 'risk_tracker') {
          Modules.push('Risk Tracker')
        }
        if (data.settings.value[i] == 'enterprise_risk') {
          Modules.push('Enterprise Risk Management')
        }
        if (data.settings.value[i] == 'iso_27001') {
          Modules.push('ISO 27001')
        }
        if (data.settings.value[i] == 'compliance_management') {
          Modules.push('Compliance Management')
        }
        if (data.settings.value[i] == 'business_continuity_management') {
          Modules.push('Business Continuity Management')
        }
        if (data.settings.value[i] == 'gdpr') {
          Modules.push('General Data Protection Regulations')
        }
      }
      Modules = Modules.toString()
    }
    this.Modules = Modules
  },
  boardriskitems: function (data) {
    if (data.id && data.organisation_id) {
      if (data.organisation_id.value) {
        (global.idwithorg).push(data.id.value)
      }
    }
  },
  orgboardrisk: function (data) {
    this.boardrisk = data.boardrisk.value
  },
  riskrating: function (data) {
    this.rating_id = data.rating_id.value
    this.name = data.name.value
    this.description = ''
  },
  orgriskrating: function (data,modelType) {
    if(modelType==='complaint_category' || modelType==='complaint_category_reviewers'){
      this.complaint_category_reviewer_id = data.id.value
      this.complaintcategoryid = data.complaintcategoryid.value
      this.reviewer = {id:data.reviewer.value,Name:data.reviewername.value}
    }
    else if(modelType==='incident_category' || modelType==='incident_category_reviewers'){
      this.complaint_category_reviewer_id = data.id.value
      this.complaintcategoryid = data.incidentcategoryid.value
      this.reviewer = {id:data.reviewer.value,Name:data.reviewername.value}
    }
    else if(modelType==='internal_audit_observations' || modelType==='customer_complants' || modelType==='incident' || modelType==='external_audit' || modelType==='compliance_non_conformities'){
      
      this.id = data.id.value
      this.title = data.title.value
    }
    else{
      this.id = data.id.value
      this.description = data.description.value
      this.rating_id = data.rating_id.value
      this.name = data.name.value
    }
    
  },
  roleandusers: function (data) {
    this.orglicid = data.orglicid.value
    this.noofusers = data.number_of_users.value
    if (data.no_of_users_added.value == null) {
      this.no_of_users_added = 0
      this.no_of_users_remaining = data.number_of_users.value
    } else {
      if (data.role_identifier.value == 'risk_moderator') {
        this.no_of_users_remaining = (data.number_of_users.value - data.no_of_users_added.value) + 1
        this.no_of_users_added = data.no_of_users_added.value - 1
      } else {
        this.no_of_users_remaining = data.number_of_users.value - data.no_of_users_added.value
        this.no_of_users_added = data.no_of_users_added.value
      }
    }
    this.module = data.module.value
    this.roles = { name: data.rolename.value, roleid: data.roledefid.value, role_identifier: data.role_identifier.value }
    if (data.module.value == 'enterprise_risk') {
      this.modulename = 'Enterprise Risk Management'
    }
    if (data.module.value == 'risk_tracker') {
      this.modulename = 'Risk Tracker'
    }
    if (data.module.value == 'compliance_management') {
      this.modulename = 'Compliance Management'
    }
    if (data.module.value == 'business_continuity_management') {
      this.modulename = 'Business Continuity Management'
    }
    if (data.module.value == 'gdpr') {
      this.modulename = 'General Data Protection Regulations'
    }
  },
  getadduserdetails: function (data) {
    this.User_id = data.User_id.value
    this.username = data.username.value
    this.name = data.Name.value
    this.firstname = data.firstname.value
    this.lastname = data.lastname.value
    this.email = data.email.value
    this.role = data.role.value
    this.active = data.active.value
    if (data.active.value == 'true') {
      this.activedetails = 'Yes'
    } else {
      this.activedetails = 'No'
    }
    this.organisation_id = data.organisation_id.value
    this.rolename = data.rolename.value
    this.roleid = data.roleid.value
    this.Modulename = data.Modulename.value
    this.settings = data.settings.value
  },
  documenthistory: function (data) {
    this.id = data.id.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
  },
  filedetails: function (data) {
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    if (data.aml_risk_assessment_filename) {
      this.aml_risk_assessment_filename = data.aml_risk_assessment_filename.value
      this.aml_risk_assessment_originalfilename = data.aml_risk_assessment_originalfilename.value
    }
    if (data.aml_framework_filename) {
      this.aml_framework_filename = data.aml_framework_filename.value
      this.aml_framework_originalfilename = data.aml_framework_originalfilename.value
    }
    if (data.impact_table_description_filename) {
      this.impact_table_description_filename = data.impact_table_description_filename.value
      this.impact_table_description_originalfilename = data.impact_table_description_originalfilename.value
    }
    if (data.impact_table_description) {
      this.impact_table_description = data.impact_table_description.value
    }
    if (data.likelihood_table_description_filename) {
      this.likelihood_table_description_filename = data.likelihood_table_description_filename.value
      this.likelihood_table_description_originalfilename = data.likelihood_table_description_originalfilename.value
    }
    if (data.likelihood_table_description) {
      this.likelihood_table_description = data.likelihood_table_description.value
    }
  },
  getregulatorydetails: function (data) {
    this.details = { id: data.id.value, name: data.name.value }
    this.type = data.type.value
  },
  aml_getregulatorydetails: function (data) {
    this.details = { id: data.id.value, name: data.name.value, weighting: data.weighting.value }
    this.type = data.type.value
    if (data.score) {
      this.score = data.score.value
    }
  },

  getpolicydetails: function (data) {
    this.details = { id: data.id.value, name: data.name.value }
  },
  getfiledetails: function (data) {
    this.sectionid = data.id.value
    this.sectiontitle = data.sectiontitle.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.org_id = data.org_id.value
    this.user_id = data.user_id.value
    this.filesize = data.filesize.value
    this.createddate = dateFormat((new Date(data.createddate.value)), 'isoDate')
    this.username = data.username.value
    this.reference_id = data.reference_id.value
  },
  updateappetite_rangelist: function (data) {
    this.control = {
      id: data.id.value,
      value: data.startvalue.value,
      value2: data.endvalue.value,
      colorcode: data.colorcode.value,
      key: data.keyvalue.value,
      font_colorcode: data.font_colorcode.value
    }
  },
  compliance_trend_line: function (data) {
    this.formateddate = dateFormat((new Date(data.date.value)), 'isoDate')
    this.totalresultant = data.compliance_status.value
    this.title = data.name.value
    this.id = data.id.value
    this.org_risk_id = data.item_id.value
    this.type = data.type.value
  },
  organisation_bcm_implementation_files: function (data) {
    this.id = data.id.value
    this.title = data.title.value
  },
  bcm_implementation_pdfname: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
  },
  folder_size: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  },
  assessment_details: function (data) {
    this.controlassessment_id = data.controlassessment_id.value
    this.organisation_id = data.organisation_id.value
    this.type = data.type.value
    if (data.id) {
      this.id = data.id.value
    }
  },
  surveyresponsedetails: function (data) {
    this.id = data.id.value
    this.response = data.response.value
    this.responserating = data.rating.value
    this.responseratingname = data.name.value
    this.identifier = data.identifier.value
    if (data.aml_customer_risk_questions_id) {
      this.aml_customer_risk_questions_id = data.aml_customer_risk_questions_id.value
    }
    if (data.score) {
      this.score = data.score.value
    }
  },
  aml_customer_answers: function (data) {
    this.aml_customer_risk_questions_id = data.aml_customer_risk_questions_id.value
    this.aml_customer_risk_answer = { id: data.aml_customer_risk_answer_id.value, response: data.title.value, score: data.score.value }
  },
  getregulatoryquestions: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.assignedto = data.assignedto.value
    this.username = data.rolename.value
  },
  surveyall_results: function (data) {
    this.id = data.id.value
    this.identifier = data.identifier.value
    this.user_id = data.user_id.value
    this.username = data.username.value
    this.count = data.count.value
    this.type = data.type.value
    this.legal_regulatory_id = data.legal_regulatory_id.value
  },
  getimplementationfiles: function (data) {
    this.details = { id: data.id.value, title: data.title.value }
  },
  getbcmfiledetails: function (data) {
    this.fileid = data.id.value
    this.name = data.title.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.orgid = data.orgid.value
    this.org_bcm_implementation_id = data.org_bcm_implementation_id.value
  },
  orgrangeselect: function (data) {
    this.rangeselect = data.rangeselect.value
    this.license_erm_no = data.license_erm_no.value
    this.license_rt_no = data.license_rt_no.value
    this.license_cm_no = data.license_cm_no.value
    this.license_bcm_no = data.license_bcm_no.value
    this.license_gdpr_no = data.license_gdpr_no.value
    this.managedby = data.managedby.value
    this.license = data.license.value

    if (data.license_rt.value == 'true') {
      this.license_rt = true
    }
    if (data.license_erm.value == 'true') {
      this.license_erm = true
    }
    if (data.license_cm.value == 'true') {
      this.license_cm = true
    }
    if (data.license_bcm.value == 'true') {
      this.license_bcm = true
    }
    if (data.license_gdpr.value == 'true') {
      this.license_gdpr = true
    }
    this.logo = data.logo.value
    this.originallogoname = data.originallogoname.value
    this.bcm = data.bcm.value
    this.originalbcmname = data.originalbcmname.value
  },
  mtpddetails: function (data) {
    this.id = data.id.value
    this.item = data.name.value
  }
}
global.idwithorg = []
module.exports = Model
