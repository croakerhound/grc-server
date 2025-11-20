
var Model =
{
  listboardrisklibrary: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
    if (data.organisation_id) {
      this.organisation_id = data.organisation_id.value
    }
    if (data.board_risk_category_id) {
      if (data.board_risk_category_id.value) {
        this.boardcategory = { id: data.board_risk_category_id.value, name: data.boardriskcategoryname.value }
      }
    }
    if (data.boardobjective_id) {
      if (data.boardobjective_id.value) {
        this.boardobjectives = { id: data.boardobjective_id.value, name: data.boardobjectivename.value }
      }
    }

    if (data.date_approved) {
      this.dateapproved = data.date_approved.value
    }
  },
  getRecordCount: function (data) {
    this.recordcount = data.recordcount.value
  },
  checkBeforeDeleteboardrisk: function (data) {
    this.id = data.id.value
  },
  deleteboardrisk: function (data) {
    this.attrid = data.attrid.value
  }

}

module.exports = Model
