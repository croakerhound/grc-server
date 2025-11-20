
var Model =
{
  submitrequirement: function (data) {
    this.id = data.id.value
  },
  requirements: function (data) {
    this.requirement = data.name.value
    this.id = data.reference_id.value
    var value
    if (data.status.value) {
      if (data.status.value === 'not_implemented') {
        value = 'Not Implemented'
        this.color = 'red'
      }
      if (data.status.value === 'partially_implemented') {
        value = 'Partially Implemented'
        this.color = 'yellow'
      }
      if (data.status.value === 'fully_implemented') {
        value = 'Fully Implemented'
        this.color = 'green'
      }
      this.status = { id: data.status.value, name: value }
    }
  },
  getcomments: function (data) {
    this.comment = data.comment.value
    this.createddate = data.createddate2.value
    this.createdby = data.username.value
  },
  getfiles: function (data) {
    this.statement_of_applicability_id = data.statement_of_applicability_id.value
    this.repository_theme_id = data.repository_theme_id.value
    this.repository_files_id = data.repository_files_id.value

    this.repository_theme_name = data.name.value
    this.originalfilename = data.originalfilename.value
    this.filename = data.filename.value
    this.sectiontitle = data.sectiontitle.value
    this.repository_theme = { id: data.repository_theme_id.value, name: data.name.value }
  }

}

module.exports = Model
