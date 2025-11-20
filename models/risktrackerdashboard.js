
var Model =
{
  risktrackerdashboarddetails: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.reference_id = data.reference_id.value
    this.module_id = data.module_id.value
  },
  userrisk_trackerdashboarddetails: function (data) {
    if (data.id.value) {
      this.id = data.id.value
      this.name = data.name.value
      this.reference_id = data.reference_id.value
      this.module_id = data.module_id.value
      this.url = data.url.value
    }
  },
  Userriskevaluation: function (data) {
    this.id = data.id.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.totalresultant = data.totalresultant.value
    this.title = data.title.value
    this.riskreferenceno = data.riskreferenceno.value
    this.objectivecolorcode = data.objectivecolorcode.value
    this.categorycolorcode = data.categorycolorcode.value
    this.descript = data.descript.value
    this.riskowner = data.riskowner.value
  },
  numberof_ia_observation: function (data) {
    this.id = data.id.value
    this.status = data.name.value
  },
  numberof_cnc_observation: function (data) {
    this.id = data.id.value
    this.status = data.name.value
  },
  complaint_status: function (data) {
    this.id = data.id.value
    this.complaint_classified = data.complaint_classified.value
  },
  numberof_complaints_per_department: function (data) {
    this.department = data.department.value
    this.name = data.name.value
    this.count = data.count.value
  },
  remedial_action_status: function (data) {
    this.numberofobservations = data.numberofobservations.value
    this.status = data.status.value + '%'
    if ((data.status.value < 50 && data.status.value > 0) || !data.status.value) {
      this.color = 'red'
    } else if (data.status.value >= 50 && data.status.value != 100) {
      this.color = 'yellow'
    } else if (data.status.value === 100) {
      this.color = '#2bada1'
    }
    if (!data.status.value) {
      this.status = '0%'
    }
  },
  overdue_remedial_actions: function (data) {
    this.action_owner = data.action_owner.value
    this.action_ownername = data.action_ownername.value
  },
  complaint_remedial_action_per_user: function (data) {
    this.action_owner = data.assignedto.value
    this.action_ownername = data.name.value
    this.track = data.track.value
    if (data.id) {
      this.id = data.id.value
    }
  },
  number_per_department: function (data) {
    this.department = data.department.value
    this.name = data.name.value
    this.risk_rating = data.risk_rating.value
    this.riskratingname = data.riskratingname.value
    if (data.id) {
      this.id = data.id.value
    }
  },
  issue_status_per_review: function (data) {
    this.reporttitle = data.reporttitle.value
    this.id = data.id.value
    if ((data.status.value < 50 && data.status.value > 0) || !data.status.value) {
      this.followupstatus = 'open'
    } else if (data.status.value >= 50 && data.status.value != 100) {
      this.followupstatus = 'partially_close'
    } else if (data.status.value === 100) {
      this.followupstatus = 'close'
    }
  },
  incident_status: function (data) {
    this.id = data.id.value
    this.incident_classified = data.incident_classified.value
  },
  
  incident_remedial_action_per_user: function (data) {
    this.action_owner = data.createdby.value
    this.action_ownername = data.name.value
    this.track = data.track.value
    if (data.id) {
      this.id = data.id.value
    }
  },

  ia_implementation_report: function (data) {
    this.reporttitle = data.reporttitle.value
    if (data.id) {
      this.id = data.id.value
    }
    if ((data.status.value < 50 && data.status.value > 0) || !data.status.value) {
      this.status = 'High'
    } else if (data.status.value >= 50 && data.status.value != 100) {
      this.status = 'Medium'
    } else if (data.status.value === 100) {
      this.status = 'Low'
    }
  },

  report_titles: function (data) {
    this.reporttitle = data.reporttitle.value
  },
  popup_numberof_ia_observation: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.observation_title = data.observation_title.value
    this.action_owner = data.action_ownername.value
    this.identifier = data.identifier.value
  },
  follow_up_status: function (data) {
    this.id = data.id.value
    this.followupstatus = data.followupstatus.value
  }

}

module.exports = Model
