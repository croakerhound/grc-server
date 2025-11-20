var Control = function (data) {
  this.referenceno = data.referenceno.value
  this.description = data.description.value
  this.objectiveid = data.objectiveid.value
  this.frequency = data.frequency.value
  this.type = data.type.value
  this.controltype = data.controltype.value
  this.organisationid = data.organisationid.value
  this.controlid = data.controlid.value
}

module.exports = Control
