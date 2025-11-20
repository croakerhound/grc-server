
var Model =
{
  Product: function (data) {
    this.id = data.id.value
  },
  Productd: function (data) {
    this.message = data.message.value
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
  Product3: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.subject = data.subject.value
    this.identifier = data.identifier.value
    this.description = data.description.value
    this.updatedby = data.updatedby.value
    this.updateddate = data.updateddate.value
    this.updatedip = data.updatedip.value
  },
  Product4: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.subject = data.subject.value
    this.description = data.description.value
    this.identifier = data.identifier.value
    this.createdby = data.createdby.value
    this.createddate = data.createddate.value
    this.updateddate = data.updateddate.value
  },
  autofailed_one_time: function (data) {
    this.question = data.question.value
    this.referenceno = data.referenceno.value
    this.firstname = data.firstname.value
    this.username = data.username.value
    this.email = data.email.value
    this.title = data.title.value
    this.scheduleanswers_id = data.scheduleanswers_id.value
    this.con_id = data.con_id.value
  },
  autofailed_one_Identifier: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.subject = data.subject.value
    this.identifier = data.identifier.value
    this.description = data.description.value
  }

}

module.exports = Model
