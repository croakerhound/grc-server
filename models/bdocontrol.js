
var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective_id = data.name.value
    this.createddate = data.createddate.value
    this.title = data.title.value
  },
  Product2: function (data) {
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.name.value
    this.objective_id = data.objective_id.value
    this.title = data.title.value
  },
  Bdocontroldetails: function (data) {
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.name.value
    this.objective_id = data.objective_id.value
    this.title = data.title.value
    this.category = data.category.value
  },
  Bdocontrollist: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective_id = data.name.value
    this.createddate = data.createddate.value
    this.title = data.title.value
    this.category = data.category.value
    if (data.count) {
      this.count = data.count.value
    }
  },
  Updatecontrollist: function (data) {
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.name.value
    this.objective_id = data.objective_id.value
    this.title = data.title.value
    this.controlowner = { id: data.controlowner.value, Name: data.controlownername.value }
    this.frequency = { id: data.frequency.value, Name: data.frequencyname.value }
    this.controltype = { id: data.controltype.value, Name: data.controltypename.value }
    this.controlassessmentfrequency = {
      id: data.controlassessmentfrequency.value,
      Name: data.controlassessmentfrequencyname.value
    }

    this.accuracy = data.accuracy.value
    this.completeness = data.completeness.value
    this.cutoff = data.cutoff.value
    this.existence = data.existence.value
    this.presentation = data.presentation.value
    this.rights = data.rights.value
    if (data.design_adequacy && data.design_adequacy.value === 'pass') {
      this.overall_result = { id: 'pass', name: 'Pass' }
    } else if (data.design_adequacy && data.design_adequacy.value === 'fail') {
      this.overall_result = { id: 'fail', name: 'Fail' }
    } else {
      this.overall_result = { id: 'null', name: '' }
    }
    if (data.operating_effectiveness && data.operating_effectiveness.value === 'pass') {
      this.operating_result = { id: 'pass', name: 'Pass' }
    } else if (data.operating_effectiveness && data.operating_effectiveness.value === 'fail') {
      this.operating_result = { id: 'fail', name: 'Fail' }
    } else {
      this.operating_result = { id: 'null', name: '' }
    }

    if(data.design_comment){
      this.design_comment = data.design_comment.value
    }
    if(data.operating_comment){
      this.operating_comment = data.operating_comment.value
    }
  },
  riskslinkedwithcontrol: function (data) {
    this.id = data.id.value

    this.riskreferenceno = data.riskreferenceno.value
    this.title = data.title.value
    this.riskdescription = data.riskdescription.value
    this.riskownername = data.riskownername.value
    this.riskmoderator = data.riskmoderator.value
  },
  clauselinkedwithcontrol: function (data) {
    this.id = data.id.value

    this.clausereferenceno = data.clausereferenceno.value
    this.clause_title = data.clause_title.value
    this.clausedescription = data.clausedescription.value
  }
}

module.exports = Model
