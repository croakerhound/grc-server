
var Product = function (data) {
  if (data.userstatus.value == 1) {
    this.id = data.id.value
    this.username = data.username.value
    this.password = data.password.value
    this.firstname = data.firstname.value
    this.lastname = data.lastname.value
    this.email = data.email.value
    this.role = data.role.value
    this.active = data.active.value
    this.admin = data.admin.value
    this.superuser = data.superuser.value
    this.organizationID = data.organisation_id.value
    this.organisation_id = data.organisation_id.value
    this.failedlogin = data.failedlogin.value
    this.currentfailedlogin = data.currentfailedlogin.value
    this.lastlogintime = data.lastlogintime.value
    this.loginip = data.loginip.value
    this.useragent = data.useragent.value
    this.useragent = data.useragent.value
    this.lastattempttime = data.lastattempttime.value
    this.settings = data.settings.value
    this.profile_pic = data.profile_pic.value
    this.profile_pic_originalfilename = data.profile_pic_originalfilename.value
    this.adminlibraryaccess = data.adminlibraryaccess.value
    this.fileuploaded_mobile = data.fileuploaded_mobile.value
  }
  if ((data.userstatus.value == 0) && (data.username)) {
    this.username = data.username.value
    this.active = data.active.value
    this.admin = data.admin.value
    this.failedlogin = data.failedlogin.value
    this.currentfailedlogin = data.currentfailedlogin.value
    this.lastlogintime = data.lastlogintime.value
    this.loginip = data.loginip.value
    this.useragent = data.useragent.value
    this.lastattempttime = data.lastattempttime.value
  }
  this.status = data.userstatus.value
  this.message = data.messge.value
}

module.exports = Product
