
var Model =
{

  selectincidentmanagementteam: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.position = data.position.value
    this.phone = data.phone.value
    this.email = data.email.value
  },
  addimteam: function (data) {
    this.id = data.id.value
  },
  allincidentmanagementteam: function (data) {
    this.id = data.id.value
    this.imu_id = data.id.value
    this.im_id = data.im_id.value
    this.name = data.name.value
    this.position = data.position.value
    this.phone = data.phone.value
    this.email = data.email.value
  },
  selectalldetails: function (data) {
    this.id = data.id.value
    this.im_id = data.im_id.value
    this.im_subid = data.im_subid.value
    this.name = data.name.value
    this.position = data.position.value
    this.phone = data.phone.value
    this.email = data.email.value
  }

}
module.exports = Model
