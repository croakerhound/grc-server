var dateFormat = require('dateformat')
var Model =
{
  Product: function (data) {
    this.message = data.messge.value
  },
  Profile: function (data) {
    this.message = data.messge.value
    this.id = data.id.value
  },
  Orgdetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.prefix = data.prefix.value
  },
  listdetails: function (data) {
    this.id = data.id.value
    this.riskreviewdate = data.riskreviewdate1.value
    this.assignedto = data.assignedto.value
    this.riskdescription = data.riskdescription.value
    this.title = data.title.value
    this.descript = data.descript.value
    this.riskreviewdateformat = data.riskreviewdate.value
    this.riskreviewdateformated = data.riskreviewdateformated.value
  },
  listtratmentdetails: function (data) {
    this.id = data.id.value
    this.treatmentplan = data.treatmentplan.value
    this.title = data.title.value
    this.timeline1 = data.timeline1.value
    this.timeline = data.timeline.value
    this.timelineformated = data.timelineformated.value
    if (data.rtp) {
      this.rtp = data.rtp.value

      if (data.rtp.value === 'notvalidatedrtp') {
        this.urlpath = '#/risk.html'
      } else {
        this.urlpath = '#/treatment.html'
      }
    }
  },
  listcalenderriskdetails: function (data) {
    this.id = data.id.value
    this.descript = data.org_risk_id.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.riskreferenceno = data.riskreferenceno.value
  },
  listcalendercontrolesdetails: function (data, modelType) {
    if (modelType === 'ermcalender' || modelType === 'cmpolicies') {
      this.control_id = data.control_id.value
    }
    if (modelType === 'taskcalender' || modelType === 'cmpolicies') {
      this.clause_id = data.clause_id.value
    }

    this.title = data.title.value
    this.question = data.question.value
    this.endson = data.ControlendDate.value
    this.startson = data.ControlstrDate.value

    this.endsondate = data.endson.value
    this.startsondate = data.startson.value
    this.controlassessmentid = data.controlassessmentid.value

    this.type = data.type.value
    this.repeatfrequency = data.repeatfrequency.value
    this.repeatsnum = data.repeatsnum.value
    this.startonformated = data.startonformated.value

    this.ends = data.ends.value
    this.openfor = data.openfor.value
    if (data.controltype) {
      this.controltype = data.controltype.value
    }
  },
  Answeredquestions: function (data) {
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.controlassessmentid = data.controlassessmentid.value
    this.question = data.question.value
    this.endsondate = data.endson.value
    this.startsondate = data.startson.value
    this.type = data.type.value
    this.repeatfrequency = data.repeatfrequency.value

    this.questioncreateddate = data.questioncreateddate.value
    if (data.controltype) {
      this.controltype = data.controltype.value
    }
  },
  Userlist: function (data) {
    this.id = data.id.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.lastname = data.lastname.value
    this.email = data.email.value
    this.role = data.role.value
    this.active = data.active.value
    this.admin = data.admin.value
    this.adminlibraryaccess = data.adminlibraryaccess.value
    this.superuser = data.superuser.value
    this.organisation_id = data.organisation_id.value
    this.description = data.description.value
    this.organisationname = data.organisationname.value
    this.settings = data.settings.value

    this.roledefinition = { name: data.rolename.value, roleid: data.roleid.value, role_identifier: data.role.value }
    this.organ = { id: data.organisation_id.value, name: data.organisationname.value }
    this.usercreatedby = data.usercreatedby.value
  },
  Accessattempts: function (data) {
    this.id = data.id.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.lastname = data.lastname.value
    this.email = data.email.value
    this.role = data.role.value
    this.active = data.active.value
    this.admin = data.admin.value
    this.superuser = data.superuser.value
    this.organisation_id = data.organisation_id.value
    this.description = data.description.value
    this.failedlogin = data.failedlogin.value
    this.currentfailedlogin = data.currentfailedlogin.value
    this.lastlogintime = data.lastlogintime.value
    this.loginip = data.loginip.value
    this.useragent = data.useragent.value
    this.lastattempttime = data.lastattempttime.value
  },
  Productg: function (data) {
    this.message = data.messge.value
    this.messge2 = data.messge2.value
  },
  Controlassessmentschedular: function (data) {
    if (data.email) {
      this.id = data.id.value
      this.email = data.email.value
      this.username = data.username.value
      this.firstname = data.firstname.value
      this.question = data.question.value
      this.repeatfrequency = data.repeatfrequency.value
      this.startson = data.startson.value
      this.endson = data.endson.value
      this.repeatsnum = data.repeatsnum.value
      this.openfor = data.openfor.value
      this.ends = data.ends.value
      this.email_setting = data.email_setting.value

      this.control_id = data.control_id.value
      if (data.referenceno) {
        this.referenceno = data.referenceno.value
      }
      if (data.entity_id) {
        this.entity_id = data.entity_id.value
      }
    } else {
      this.createddate = data.createddate.value
      this.startson = data.startson.value
      this.endson = data.endson.value
      this.questioncreateddate = dateFormat((new Date(data.questioncreateddate.value)), 'isoDate')
      this.question = data.question.value
      this.id = data.id.value
    }
  },
  test_controlassessmentschedular: function (data) {
    if (data.email) {
      this.id = data.id.value
      this.email = data.email.value
      this.username = data.username.value
      this.firstname = data.firstname.value
      this.question = data.question.value
      this.repeatfrequency = data.repeatfrequency.value
      this.startson = data.startson.value
      this.endson = data.endson.value
      this.repeatsnum = data.repeatsnum.value
      this.openfor = data.openfor.value
      this.ends = data.ends.value
      this.email_setting = data.email_setting.value

      this.control_id = data.control_id.value
      this.control_type = data.control_type.value
    } else {
      this.createddate = data.createddate.value
      this.startson = data.startson.value
      this.endson = data.endson.value
      this.questioncreateddate = dateFormat((new Date(data.questioncreateddate.value)), 'isoDate')
      this.question = data.question.value
      this.id = data.id.value
      this.control_type = data.control_type.value
    }
  },
  Actiontimelinemail: function (data) {
    this.id = data.id.value
    this.email = data.email.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.question = data.treatmentplan.value
    this.email_setting = data.email_setting.value
  },
  Maintenance: function (data) {
    this.status = data.status.value
  },
  roledefinition: function (data) {
    this.roleid = data.id.value
    this.name = data.name.value
    this.role_identifier = data.role_identifier.value
    this.description = data.description.value
    this.module = data.module.value
  },
  userrolesbyorg: function (data) {
    this.roleid = data.roleid.value
    this.number_of_users = data.number_of_users.value
    this.rolename = data.rolename.value
  },
  internalaudittimelinemail: function (data) {
    this.id = data.id.value
    this.email = data.email.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.email_setting = data.email_setting.value
  },
  Issuemailtouser: function (data) {
    this.id = data.id.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.lastname = data.lastname.value
    this.email = data.email.value
    this.role = data.role.value
    this.active = data.active.value
    this.admin = data.admin.value
    this.superuser = data.superuser.value
    this.organisation_id = data.organisation_id.value
    this.description = data.description.value

    this.settings = data.settings.value
  },
  openforcontrolstatus: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.controltype = data.controltype.value
    this.startson = data.startson.value
    this.endson = data.endson.value
    this.repeatsnum = data.repeatsnum.value
    this.repeatfrequency = data.repeatfrequency.value
    this.openfor = data.openfor.value

    this.organisation_id = data.organisation_id.value
    this.control_id = data.control_id.value
    if (data.control_type) {
      this.control_type = data.control_type.value
    }
  },
  issuenow_controlstatus: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.controltype = data.controltype.value
    this.startson = data.startson.value
    this.endson = data.endson.value
    this.repeatsnum = data.repeatsnum.value
    this.repeatfrequency = data.repeatfrequency.value
    this.openfor = data.openfor.value
    this.organisation_id = data.organisation_id.value
    this.answerid = data.answerid.value
    this.control_id = data.control_id.value
    if (data.control_type) {
      this.control_type = data.control_type.value
    }
  },
  openforcontrolstatusanswered: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.name = data.name.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
  },
  testopenforcontrolstatusanswered: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.name = data.name.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value
    this.control_type = data.control_type.value
  },
  profile_pic: function (data) {
    this.profile_pic = data.profile_pic.value
  },
  listcalenderquery: function (data) {
    this.question = data.question.value
    this.question_createdby = data.question_createdby.value
    this.control_id = data.control_id.value
    this.assessment_question = data.assessment_question.value
    if (data.createddate1) {
      this.createddate1 = data.createddate1.value
      this.createddateformated = data.createddateformated.value
      this.createddate = data.createddate.value
    }
  },
  notification_count: function (data) {
    if (data.query_count) {
      this.query_count = data.query_count.value
    }

    if (data.treatment_plan_count) {
      this.treatment_plan_count = data.treatment_plan_count.value
    }
    if (data.controls_proposed) {
      this.controls_proposed = data.controls_proposed.value
    }
    if (data.linkwithrisk) {
      this.linkwithrisk = data.linkwithrisk.value
    }
    if (data.newriskadded) {
      this.newriskadded = data.newriskadded.value
    }
  },
  controls_proposed: function (data) {
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.org_risk_id = data.org_risk_id.value
    this.id = data.id.value
    if (data.createddate1) {
      this.createddate1 = data.createddate1.value
      this.createddateformated = data.createddateformated.value
      this.createddate = data.createddate.value
    }
  },
  linktoerm_details: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    this.tracker_type = data.type.value
    if (data.createddate1) {
      this.createddate1 = data.createddate1.value
      this.createddateformated = data.createddateformated.value
      this.createddate = data.link_to_erm_createddate.value
    }
  },
  Selectorguser: function (data) {
    if (data.username) {
      this.username = data.username.value
    }
    if (data.firstname) {
      this.firstname = data.firstname.value
    }
    if (data.lastname) {
      this.lastname = data.lastname.value
    }
    if (data.email) {
      this.email = data.email.value
    }
    if (data.role) {
      this.role = data.role.value
    }
    if (data.active) {
      this.active = data.active.value
    }
    if (data.organisation_id) {
      this.organisation_id = data.organisation_id.value
    }
    if (data.NoofLicensebought) {
      this.NoofLicensebought = data.NoofLicensebought.value
    }
    if (data.NoofLicenseused) {
      this.NoofLicenseused = data.NoofLicenseused.value
    }
    if (data.NoofLicenseremaing) {
      this.NoofLicenseremaing = data.NoofLicenseremaing.value
    }
    if (data.rolename) {
      this.rolename = data.rolename.value
    }
    if (data.Modulename) {
      this.Modulename = data.Modulename.value
    }
    if (data.User_id) {
      this.User_id = data.User_id.value
    }
  },
  loggindetails: function (data) {
    this.username = data.username.value

    this.firstname = data.firstname.value
    this.lastname = data.lastname.value

    this.email = data.email.value
    this.organisation = data.name.value
    this.time = data.time.value
    this.time2 = data.time2.value

    this.time3 = (data.time2.value).toISOString().slice(0, 19).replace('T', ' ')
  },
  archivedriskornot: function (data) {
    this.riskcount = data.riskcount.value
  },
  cmarchivedriskornot: function (data) {
    this.id = data.id.value
    this.emailtype = data.emailtype.value
  },
  adminlibraryaccessusers: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.role = data.role.value
    this.email = data.email.value
  },
  get_orgdetailsbyuser: function (data) {
    this.organisation_id = data.organisation_id.value
    this.userid = data.userid.value
  },
  omnicane_reissue: function (data) {
    this.email = data.email.value
    this.firstname = data.firstname.value
    this.questiondatelink = dateFormat((new Date(data.questioncreateddate.value)), 'isoDate')
    this.question = data.question.value
    this.control_id = data.control_id.value
  },
  deleteriskassociatedwithuser: function (data) {
    if (data.org_risk_id) {
      this.org_risk_id = data.org_risk_id.value
      this.title = data.title.value
      this.riskreferenceno = data.riskreferenceno.value
    }
    if (data.alreadyusingrisks) {
      this.alreadyusingrisks = data.alreadyusingrisks.value
    }
  },
  deletecontrolchecking: function (data) {
    this.org_risk_id = data.org_risk_id.value
  },
  deletequestionuser2: function (data) {
    if (data.control_id) {
      this.control_id = data.control_id.value
      this.title = data.title.value
      this.referenceno = data.referenceno.value
      this.ctype = data.ctype.value
    }
    if (data.filteredcontrolid) {
      this.filteredcontrolid = data.filteredcontrolid.value
    }
    if (data.id) {
      this.id = data.id.value
      this.question = data.question.value
      this.type = data.type.value
    }
  },
  calendarriskreview: function (data) {
    this.id = data.id.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskreviewfrequency = data.riskreviewfrequency.value
    this.title = data.title.value
    this.riskreviewdate1 = data.riskreviewdate1.value
    this.riskreviewdateformated = data.riskreviewdateformated.value
    this.riskdescription = data.riskdescription.value
    this.assignedto = data.assignedto.value
    this.descript = data.descript.value
  },
  proposedriskdetails: function (data) {
    this.id = data.id.value
    this.riskreviewdate = data.riskreviewdate.value
    this.riskmoderator = data.riskmoderator.value
    this.title = data.title.value
    this.riskreviewdate1 = data.riskreviewdate1.value
    this.riskreviewdateformated = data.riskreviewdateformated.value
    this.riskdescription = data.riskdescription.value
    this.rolestatus = data.rolestatus.value
    this.descript = data.descript.value
    this.riskreferenceno = data.riskreferenceno.value
    this.type = data.type.value
  },
  roleofuser: function (data) {
    this.name = data.name.value
  },
  newriskadded_details: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value

    if (data.createddate1) {
      this.createddate1 = data.createddate1.value
      this.createddateformated = data.createddateformated.value
      this.createddate = data.createddate.value
    }
  },
  approved_controls_details: function (data) {
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    if (data.createddate1) {
      this.createddate1 = data.createddate1.value
      this.createddateformated = data.createddateformated.value
      this.createddate = data.createddate.value
    }
    this.controltype = data.type.value
    this.control_id = data.id.value
    this.approved_controls = true
  },
  assessmentaddedornot: function (data) {
    this.id = data.id.value
    this.control_id = data.control_id.value
    this.type = data.type.value
  },
  cm_notificationcount: function (data) {
    this.row_count = data.row_count.value
  }
}

module.exports = Model
