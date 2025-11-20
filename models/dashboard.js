
var Model =
{
  Gettrendscore: function (data) {
    this.id = data.id.value
    this.value = data.value.value
    this.createddate = data.createddate.value
    this.score = data.score.value
  },
  getrisklibraryfilter: function (data) {
    this.field = data.field.value
    this.value = data.value.value
  },
  getrisklibraryfilterdetails: function (data) {
    this.fieldname = data.field.value
    this.value = data.value.value
  }
}

module.exports = Model
