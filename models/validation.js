
var Model =
{

  saveperformedbyusers: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }

    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  },
  validationlist: function (data) {
    this.id = data.id.value
    this.title = { id: data.plan_title.value, title: data.title.value }
    this.test_to_be_performed = data.test_to_be_performed.value
    this.test_to_be_performedlist = data.test_to_be_performed.value

    this.formated_date_to_be_performed = data.formated_date_to_be_performed.value

    if (data.date_to_be_performed.value === '1900-01-01T00:00:00.000Z' || data.formated_date_to_be_performed.value === '01/01/1900') {
      this.datetobeperformed = null
      this.formated_date_to_be_performed = null
    } else {
      this.datetobeperformed = data.date_to_be_performed.value
    }

    this.performed_by_users = data.performed_by_users.value
    this.Row = data.Row.value
    this.archive = data.archive.value
  },
  listvalidationresultpopup: function (data) {
    this.results = data.results.value
    this.action = data.action.value
    this.performed_by = { id: data.performed_by.value, Name: data.performed_byname.value }
    this.timeline = data.timeline.value
    this.id = data.id.value
    this.timelineformated = data.timelineformated.value
    this.created_byname = data.created_byname.value
    this.updateddateformated = data.updateddateformated.value
    this.status = data.status.value
    this.track = data.track.value

    this.track_action = data.track_action.value
    this.remarks = data.remarks.value
    this.followupstatus = data.followupstatus.value
    this.comments = data.comments.value
    this.followupdate = data.followupdate.value
    this.followupby = { id: data.followupby.value, Name: data.followupbyname.value }

    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
  },
  listallperformedby: function (data) {
    this.performed_by_user_id = data.performed_by_user_id.value
    this.performed_byname = data.performed_byname.value
    this.validation_id = data.validation_id.value
  },
  bcmvalidationemail: function (data) {
    this.id = data.id.value
    this.email = data.email.value
    this.username = data.username.value
    this.firstname = data.firstname.value
    this.email_setting = data.email_setting.value
    this.title = data.title.value
    if (data.main_table_id) {
      this.main_table_id = data.main_table_id.value
    }
    if (data.originalfilename) {
      this.originalfilename = data.originalfilename.value
    }
    if (data.identifier2 && data.identifier2.value) {
      this.identifier2 = data.identifier2.value

      if ((data.identifier2.value === 'trusts') && data.main_table_id.value === 'Passport') {
        this.identifier2 = 'Passport'
      } else if ((data.identifier2.value === 'local_companies' || data.identifier2.value === 'foreign_companies') && data.main_table_id.value === 'Passport') {
        this.identifier2 = 'Current valid Passport/ National Identity Card'
      } else if ((data.identifier2.value === 'trusts') && data.main_table_id.value === 'National_Identity') {
        this.identifier2 = 'National Identity Card Number'
      } else if ((data.identifier2.value === 'local_companies' || data.identifier2.value === 'foreign_companies') && data.main_table_id.value === 'National_Identity') {
        this.identifier2 = 'Proof of address(Either a paid utility bill or a recent bank statement)'
      }
    }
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
  listvalidationtestdetails: function (data) {
    this.id = data.id.value
    this.email = data.email.value
    this.username = data.username.value
    this.firstname = data.firstname.value

    this.title = data.title.value
    this.date_to_be_performed1 = data.date_to_be_performed1.value
    this.date_to_be_performed = data.date_to_be_performed.value
    this.test_to_be_performed = data.test_to_be_performed.value
  },
  validationresultaddedusers: function (data) {
    this.validation_id = data.validation_id.value
    this.createdby = data.createdby.value
    this.performed_byname = data.performed_byname.value
  },
  listcalenderdesign: function (data) {
    this.title = data.title.value
    this.date_to_be_performed1 = data.date_to_be_performed1.value
    this.date_to_be_performed = data.date_to_be_performed.value
  }
}

module.exports = Model
