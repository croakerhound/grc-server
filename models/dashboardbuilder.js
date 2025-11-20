
var dateFormat = require('dateformat')

var Model =
{
  builderdetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.reference_id = data.reference_id.value
    this.module_id = data.module_id.value
    if (data.url) {
      this.url = data.url.value
    }
    if (data.type) {
      this.type = data.type.value
    }
  },
  userdashboarddetails: function (data) {
    if (data.id.value) {
      this.id = data.id.value
      this.name = data.name.value
      this.reference_id = data.reference_id.value
      this.module_id = data.module_id.value
      this.url = data.url.value
    }
  },
  reporttitle: function (data) {
    this.id = data.id.value
    this.userid = data.userid.value
    this.report_no = data.report_no.value
    this.report_title = data.report_title.value
    this.end_report = data.end_report.value
  },
  getrescentreport: function (data) {
    if (data.report_no) {
      this.report_no = data.report_no.value
    }
  },
  getrescentreportdetails: function (data) {
    this.report_no = data.report_no.value
    this.report_title = data.report_title.value
    this.end_report = data.end_report.value
  },
  Userriskevaluation: function (data) {
    this.id = data.id.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskscorecolor = data.riskscorecolor.value
    this.descript = data.descript.value
    this.riskowner = data.riskowner.value
  },
  Top10risks: function (data) {
    this.id = data.id.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.objectivecolorcode = data.objectivecolorcode.value
    this.categorycolorcode = data.categorycolorcode.value
    this.categoryname = data.categoryname.value
    this.boardobjectivename = data.boardobjectivename.value
    this.descript = data.descript.value
    this.riskowner = data.riskowner.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
  },
  Buildercolorcodekey: function (data) {
    this.id = data.id.value
    this.value = data.startvalue.value
    this.value2 = data.endvalue.value
    this.colorcode = data.colorcode.value
    this.key = data.keyvalue.value
  },
  Controlpiechart: function (data) {
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
    this.type = data.type.value
    if (data.controlownerid_5.value) {
      this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }, { name: { id: data.controlownerid_2.value, Name: data.controlowner_2.value } }, { name: { id: data.controlownerid_3.value, Name: data.controlowner_3.value } }, { name: { id: data.controlownerid_4.value, Name: data.controlowner_4.value } }, { name: { id: data.controlownerid_5.value, Name: data.controlowner_5.value } }]
    } else if (data.controlownerid_4.value) {
      this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }, { name: { id: data.controlownerid_2.value, Name: data.controlowner_2.value } }, { name: { id: data.controlownerid_3.value, Name: data.controlowner_3.value } }, { name: { id: data.controlownerid_4.value, Name: data.controlowner_4.value } }]
    } else if (data.controlownerid_3.value) {
      this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }, { name: { id: data.controlownerid_2.value, Name: data.controlowner_2.value } }, { name: { id: data.controlownerid_3.value, Name: data.controlowner_3.value } }]
    } else if (data.controlownerid_2.value) {
      this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }, { name: { id: data.controlownerid_2.value, Name: data.controlowner_2.value } }]
    } else if (data.controlowner.value) {
      this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }]
    }
    if (data.overall_result) {
      this.overall_result = data.overall_result.value
      if (data.overall_result.value == 'pass') {
        this.overall_result_formated = 'Pass'
      }
      if (data.overall_result.value == 'fail') {
        this.overall_result_formated = 'Fail'
      }
      if (data.overall_result.value == 'in_progress') {
        this.overall_result_formated = 'In progress'
      }
    }
    if (data.operating_result) {
      this.operating_result = data.operating_result.value
      if (data.operating_result.value == 'pass') {
        this.operating_result_formated = 'Pass'
      }
      if (data.operating_result.value == 'fail') {
        this.operating_result_formated = 'Fail'
      }
      if (data.operating_result.value == 'in_progress') {
        this.operating_result_formated = 'In progress'
      }
    }
    if (data.title) {
      this.title = data.title.value
    }
    if (data.referenceno) {
      this.referenceno = data.referenceno.value
    }
  },
  Getanswersstatus: function (data) {
    this.control_id = data.control_id.value
    this.name = data.name.value
    this.createddate = data.createddate.value
    this.controltype = data.controltype.value
    this.startson = data.startson.value
    this.endson = data.endson.value
    this.repeatsnum = data.repeatsnum.value
    this.repeatfrequency = data.repeatfrequency.value
    this.questioncreateddate = data.questioncreateddate.value
    this.questioncreateddateformated = dateFormat((new Date(data.questioncreateddate.value)), 'isoDate')
    this.createddateformated = dateFormat(new Date(), 'isoDate')
    this.rating = data.rating.value
  },
  Controlassessmentnotissued: function (data) {
    this.id = data.id.value
    this.org_risk_id = data.org_risk_id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.controltitle = data.controltitle.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
  },
  Getissuedcontrols: function (data) {
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.controltitle = data.controltitle.value
  },
  Riskreviewstatus: function (data) {
    this.riskreferenceno = data.riskreferenceno.value
    this.reviewstatus = data.reviewstatus.value
    this.reviewer = data.reviewer.value
    this.title = data.title.value
    this.id = data.id.value
    this.org_risk_id = data.org_risk_id.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
  },
  Riskreviewstatus2: function (data) {
    this.reviewstatus = data.reviewstatus.value
    this.id = data.id.value
    if (data.riskreferenceno) {
      this.riskreferenceno = data.riskreferenceno.value
    }
    if (data.title) {
      this.title = data.title.value
    }
  },
  Risktreatmentplanstatus: function (data) {
    this.id = data.id.value
    this.descript = data.descript.value
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    if (!data.action_id.value) {
      this.reviewstatus = 'Not Applicable'
      this.validate = 'N'
      this.risktreatmentowner = 'Not Applicable'
    } else if (data.validate.value != 'true') {
      this.reviewstatus = 'Not Validated'
      this.validate = 'Y'
      this.risktreatmentowner = data.risktreatmentowner.value
    } else if (data.validate.value == 'true' && data.status.value != 'done') {
      this.reviewstatus = 'Ongoing'
      this.validate = 'Y'
      this.risktreatmentowner = data.risktreatmentowner.value
    } else if (data.status.value == 'done') {
      this.reviewstatus = 'Completed'
      this.validate = 'Y'
      this.risktreatmentowner = data.risktreatmentowner.value
    }
    this.objectivecolorcode = data.objectivecolorcode.value
    this.categorycolorcode = data.categorycolorcode.value
  },
  rtp_status_piechart_array: function (data, modelType) {
    this.id = data.id.value
    this.descript = data.descript.value
    if (modelType == 'array') {
      this.riskreferenceno = data.riskreferenceno.value
      this.title = data.title.value
      this.treatmentplan = data.treatmentplan.value
      this.riskowner = data.riskowner.value
      this.riskmoderator = data.riskmoderator.value
    }

    if (!data.action_id.value) {
      this.reviewstatus = 'Not Applicable'
      this.validate = 'N'
    } else if (data.validate.value != 'true') {
      this.reviewstatus = 'Not Validated'
    } else if (data.validate.value == 'true' && data.status.value != 'done') {
      this.reviewstatus = 'Ongoing'
    } else if (data.status.value == 'done') {
      this.reviewstatus = 'Completed'
    }
    this.action_id = data.action_id.value
  },
  Riskflippedbacktoinherent: function (data) {
    this.id = data.id.value
    this.org_risk_id = data.descript.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.riskdescription = data.riskdescription.value
    this.riskownerid = data.riskownerid.value
    this.riskmoderator = data.riskmoderator.value
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
  },
  Failedcontrols: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
  },

  usercontrolslisting: function (data) {
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.controlowner = data.controlowner.value
    this.controlownerid = data.controlownerid.value
    this.referenceno = data.referenceno.value
    this.risktitle = data.risktitle.value
    this.id = data.id.value
    this.descript = data.org_risk_id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskownerid = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.managerisk_id = data.managerisk_id.value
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
  },
  openforcontrolstatusanswered: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.identifier = data.identifier.value
    this.createddate = data.createddate.value
    this.questioncreateddate = data.questioncreateddate.value

    if (data.control_id) {
      this.control_id = data.control_id.value
    }

    if (data.type) {
      this.type = data.type.value
    }
  },
  openforcontrolstatusanswered2: function (data) {
    this.identifier = data.identifier.value
    this.questioncreateddate = data.questioncreateddate.value
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
    if (data.type) {
      this.type = data.type.value
    }
  },
  board_risk: function (data) {
    if (data.id.value) {
      this.boardrisk = data.boardrisk.value
      this.colorcode = data.colorcode.value
      this.id = data.id.value
      this.datecreated = data.datecreated.value
      this.trenddate = data.trenddate.value
      this.trenddate2 = data.trenddate2.value
    }
    if (data.manage_risk_id) {
      this.manage_risk_id = data.manage_risk_id.value
    }
  },
  getboardtrend: function (data) {
    this.id = data.id.value
    this.value = data.value.value
    this.createddate = data.createddate.value
    this.score = data.score.value
  },
  userboardreport: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.reference_id = data.reference_id.value
    this.module_id = data.module_id.value
    this.url = data.url.value
    this.userboardreport_id = data.userboardreport_id.value
    this.comment = data.comment.value
    this.type = data.type.value
  },
  getid: function (data) {
    this.lastid = data.lastid.value
  },

  getfilterdetails: function (data) {
    this.id = data.id.value
    this.userid = data.userid.value
    this.report_no = data.report_no.value
    this.boardreportid = data.boardreportid.value
    this.field = data.field.value
    this.value = data.value.value
    if (data.Name.value) {
      this.Name = data.Name.value
    }
    if (data.categoryname.value) {
      this.categoryname = data.categoryname.value
    }
    if (data.boardobjectivename.value) {
      this.boardobjectivename = data.boardobjectivename.value
    }
  },
  boardhistory: function (data) {
    this.id = data.id.value
    this.report_no = data.report_no.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.userid = data.userid.value
    if (data.selectedreport.value == 'true') {
      this.selectedreport = true
    } else {
      this.selectedreport = false
    }
    this.users = data.users.value
  },
  getreportstatus: function (data) {
    if (data.report_no) {
      this.report_no = data.report_no.value
    }
    if (data.report_title) {
      this.report_title = data.report_title.value
    }
  },
  control_assessment_piechart_status: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.identifier = data.identifier.value
    this.responseid = data.responseid.value
    if (data.referenceno) {
      this.referenceno = data.referenceno.value
    }
    if (data.title) {
      this.title = data.title.value
    }
  },
  failedcontrolassessmentsperdepartment: function (data) {
    this.id = data.id.value
    this.question = data.question.value
    this.identifier = data.identifier.value
    this.responseid = data.responseid.value
    this.assignedto = data.assignedto.value
    this.assignedtoname = data.assignedtoname.value
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
    if (data.title) {
      this.title = data.title.value
    }
    if (data.title) {
      this.referenceno = data.referenceno.value
    }
  },
  failedcontrolassessmentsperdepartment1: function (data) {
    this.assignedto = data.assignedto.value
    this.assignedtoname = data.assignedtoname.value
  },
  controlfailuredetails: function (data) {
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.org_risk_id = data.org_risk_id.value
    this.riskid = data.riskid.value
    this.riskreferenceno = data.riskreferenceno.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.risktitle = data.risktitle.value
    this.type = data.type.value
  },
  control_id_array: function (data) {
    this.riskid = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.control_title = data.control_title.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    this.org_risk_id = data.org_risk_id.value
    this.control_id = data.control_id.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  risktrend: function (data) {
    this.org_risk_id = data.org_risk_id.value
  },
  risktrends: function (data) {
    this.org_risk_id = data.org_risk_id.value
    this.totalresultant = data.totalresultant.value
    this.date = data.createddate.value
    this.formateddate = dateFormat((new Date(data.createddate.value)), 'isoDate')
    this.title = data.title.value
  },
  riskdetailsbytrend: function (data) {
    this.managerisk_id = data.managerisk_id.value
    this.org_risk_id = data.org_risk_id.value
    this.riskowner = data.riskowner.value
    this.riskmoderator = data.riskmoderator.value
    if (data.riskreferenceno) {
      this.riskreferenceno = data.riskreferenceno.value
    }
  },
  control_assessment_breakdown_per_department: function (data) {
    this.id = data.id.value
    this.ques = data.question.value
    this.name = data.name.value
    this.department = data.department.value

    if (data.riskid) {
      this.riskid = data.riskid.value
    }
    if (data.org_risk_id) {
      this.org_risk_id = data.org_risk_id.value
    }
    if (data.riskreferenceno) {
      this.riskreferenceno = data.riskreferenceno.value
    }
    if (data.risktitle) {
      this.title = data.risktitle.value
    }
    if (data.controlreferenceno) {
      this.referenceno = data.controlreferenceno.value
    }
    if (data.controltitle) {
      this.control_title = data.controltitle.value
    }
    if (data.control_id) {
      this.control_id = data.control_id.value
    }
  },
  organisation_user_statistics_riskowners: function (data) {
    this.riskowner = data.riskowner.value
    this.department = data.department.value
    this.riskownername = data.riskownername.value
    this.departmentname = data.departmentname.value
  },
  organisation_user_statistics_controlowners: function (data) {
    this.department = data.department.value
    this.departmentname = data.departmentname.value
    this.control_owners = [{ name: { id: data.controlownerid.value, Name: data.controlowner.value } }, { name: { id: data.controlownerid_2.value, Name: data.controlowner_2.value } }, { name: { id: data.controlownerid_3.value, Name: data.controlowner_3.value } }, { name: { id: data.controlownerid_4.value, Name: data.controlowner_4.value } }, { name: { id: data.controlownerid_5.value, Name: data.controlowner_5.value } }]
  },
  organisation_user_statistics_actionowners: function (data) {
    this.assignedtoname = data.assignedtoname.value
    this.department = data.department.value
    this.assignedto = data.assignedto.value
    this.departmentname = data.departmentname.value
  },
  department_function_statistics_chart: function (data) {
    this.id = data.org_risk_id.value
  },
  department_function_statistics_controlowners: function (data) {
    this.id = data.control_id.value
  },
  department_function_statistics_actionowners: function (data) {
    this.id = data.id.value
  }

}

module.exports = Model
