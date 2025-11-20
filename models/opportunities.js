
var Model =
{
  opportunity: function (data) {
    this.id = data.reference_id.value
    this.title = data.name.value
    this.description = data.description.value

    if (data.linkwithrisk.value) {
      this.risks = { id: data.linkwithrisk.value, title: data.title.value }
    }
    if (data.action_owner.value) {
      this.actionowner = { id: data.action_owner.value, Name: data.actionownername.value }
    }
    this.action = data.action.value
    this.deadline = data.deadline.value
    if (data.status.value == 'inprogress') {
      this.status = { id: data.status.value, name: 'In progress' }
    }
    if (data.status.value == 'complete') {
      this.status = { identifier: data.status.value, name: 'Complete' }
    }
  },
  linkwithrisk: function (data) {
    this.id = data.id.value
    this.title = data.title.value
  }

}

module.exports = Model
