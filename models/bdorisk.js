
var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
    if (data.category) {
      this.category = data.category.value
    }
    if (data.categoryname) {
      this.categoryname = data.categoryname.value
    }
  },
  Product2: function (data) {
    this.name = data.name.value
  },
  Product3: function (data) {
    this.id = data.id.value
    this.name = data.name.value
  },
  Riskdetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.exist = data.exist.value
    if (data.department) {
      this.department_function = { id: data.department.value, name: data.department_name.value }
    }
    if (data.owner) {
      this.owner = { id: data.owner.value, Name: data.owner_name.value }
    }
    if (data.impact) {
      this.impact = data.impact.value
    }
    if (data.caused_by) {
      this.caused_by = data.caused_by.value
    }
  },
  Product4: function (data) {
    this.id = data.id.value
    this.prefix = data.prefix.value
    this.filename = data.filename.value
    this.appetiteby = data.appetiteby.value
    this.emailnotification = data.emailnotification.value
    this.no_of_license = data.no_of_license.value
    this.no_of_users_added = data.no_of_users_added.value
    if (data.managedby) {
      this.managedby = data.managedby.value
    }
    if (data.license_erm) {
      this.license_erm = data.license_erm.value
    }
    if (data.license_rt) {
      this.license_rt = data.license_rt.value
    }
    if (data.license_cm) {
      this.license_cm = data.license_cm.value
    }
    if (data.license_bcm) {
      this.license_bcm = data.license_bcm.value
    }
    if (data.license_gdpr) {
      this.license_gdpr = data.license_gdpr.value
    }
    this.email_setting = data.email_setting.value
    this.logo = data.logo.value
    this.boardreporting = data.boardreporting.value
    this.clusterreporting = data.clusterreporting.value
    this.organisationsettings = data.settings.value
  },
  Product5: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
    this.count = data.count.value
  },
  Bdoriskdetails: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
    this.category = data.category.value
    this.industry = data.industry.value
    if (data.categoryname) {
      this.categoryname = data.categoryname.value
    }
  },
  Bdorisklist: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskdescription = data.riskdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value
    this.count = data.count.value
    this.category = data.category.value
    this.industry = data.industry.value
    if (data.categoryname) {
      this.categoryname = data.categoryname.value
    }
  },
  openforcontrolstatus: function (data) {
    this.id = data.id.value
    this.control_id = data.control_id.value

    this.question = data.question.value
    this.controltype = data.controltype.value
    this.startson = data.startson.value
    this.endson = data.endson.value
    this.repeatsnum = data.repeatsnum.value
    this.repeatfrequency = data.repeatfrequency.value
    this.openfor = data.openfor.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  openforcontrolstatusanswered: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.identifier = data.identifier.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  assessmentcontrolfailedstatus: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    if (data.linkwith_control_status.value === 'minor_fail' || data.linkwith_control_status.value === 'major_fail' || data.linkwith_control_status.value === 'fail') {
      this.linkwith_control_status = 'Failed'
    } else if (data.linkwith_control_status.value === 'pass') {
      this.linkwith_control_status = 'Passed'
    }
    if (data.type) {
      this.type = data.type.value
    }
    if (data.controlowner) {
      this.controlowner = { id: data.controlowner.value, name: data.controlownername.value }
    }
    if (data.actionid) {
      this.actionid = data.actionid.value
    }
    if (data.clausetitle) {
      this.clausetitle = data.clausetitle.value
    }
    if (data.clause_id) {
      this.clause_id = data.clause_id.value
    }
    if (data.controltypeitem) {
      this.controltypeitem = data.controltypeitem.value
    }
  },
  dashboard_control_failed: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.status = data.status.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    this.control_id = data.control_id.value
    if (data.clause_title) {
      this.clause_title = data.clause_title.value
    }
    if (data.clause_id) {
      this.clause_id = data.clause_id.value
    }
    if (data.type) {
      this.type = data.type.value
    }
    if (data.assignedto) {
      this.performedby = { id: data.assignedto.value, name: data.assignedtoname.value }
    }
    if (data.identifier) {
      this.identifier = data.identifier.value
    }
    if (data.identifiername) {
      this.identifiername = data.identifiername.value
    }
  },
  action_status: function (data) {
    this.validate = data.validate.value
    this.managerisk_id = data.managerisk_id.value
    this.status = data.status.value
  },
  assettoorganisation: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.assetdescription = data.assetdescription.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.title = data.title.value

    this.type = data.type.value
    this.category = data.category.value
    this.owner = data.owner.value
    this.properties = data.properties.value
  },
  link_with_erm_status: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.createddate = data.createddate.value
  },
  insertclausetoorganisation: function (data) {
    this.clausesreferenceno = data.clausesreferenceno.value
    this.clause_title = data.clause_title.value

    this.clausedescription = data.clausedescription.value
    this.recommendedaction = data.recommendedaction.value

    this.regulation = data.regulation.value
    this.best_practice = data.best_practice.value
    this.internal_procedure = data.internal_procedure.value
  }

}

module.exports = Model
