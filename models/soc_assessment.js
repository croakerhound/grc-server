
var Model =
{
  process_list: function (data) {
    this.id = data.id.value
    this.process_owner = { id: data.process_owner.value, Name: data.process_ownername.value }
    this.entity_detail = { id: data.entity.value, Name: data.entityname.value }
    this.location = data.location.value
    this.process = data.process.value
    this.entity = data.entityname.value
    if (data.scoped_in && data.scoped_in.value === 'true') {
      this.scoped_in = true
    }
  },
  risk_list: function (data) {
    this.id = data.id.value
    this.risk_owner = { id: data.risk_owner.value, Name: data.risk_ownername.value }
    this.title = data.title.value
    this.riskdescription = data.riskdescription.value
  },
  list_process_steps: function (data) {
    this.id = data.id.value
    this.prepared_by = { id: data.prepared_by.value, Name: data.prepared_byname.value }
    this.validated_by = { id: data.validated_by.value, Name: data.validated_byname.value }
    this.date_validated = data.date_validated.value

    this.date_validatedformated = data.date_validatedformated.value
    this.step_content = data.step_content.value
    this.soc_process_id = data.soc_process_id.value
  },
  soc_process_details: function (data) {
    this.id = data.id.value
    this.process_owner = { id: data.process_owner.value, Name: data.process_ownername.value }
    this.entity = data.entity.value
    this.location = data.location.value
    this.process = data.process.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.sectionname = data.sectionname.value
    this.approved_by = { id: data.approved_by.value, Name: data.approved_byname.value }
    this.approved_on = data.approved_on.value
  },
  control_process_details: function (data, type) {
    this.id = data.id.value
    if (type === 'soc_management_assertions') {
      this.name = { id: data.management_assertion_id.value, Name: data.name.value }
    }
    else if (type === 'key_risk_indicator') {
      this.lowerLimit = data.lowerLimit.value
      this.upperLimit = data.upperLimit.value
      if (data.aml_module.value === 'true') {
        this.aml_module = true
      }
      if (data.key_risk_inut.value) {
        this.key_risk_inut = data.key_risk_inut.value
      }
    }
     else {
      this.selected_process = { id: data.soc_process_id.value, process: data.process.value }
    }
  },
  soc_process_control_list: function (data) {
    this.id = data.id.value
    this.title = data.title.value
    this.description = data.description.value
    this.type = 'soc_control'

    
    this.control_rolestatus = data.control_rolestatus.value
    var arrayOwners
    if (data.controlowner.value) {
      this.owner = { id: data.controlowner.value, Name: data.controlownername.value }
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }]
      arrayOwners = [data.controlownername.value]
    } else {
      this.control_owners = [{}]
    }
    if (data.control_owner_2.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value]
    }

    if (data.control_owner_3.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value]
    }
    if (data.control_owner_4.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }, { name: { id: data.control_owner_4.value, Name: data.controlownername_4.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value]
    }
    if (data.control_owner_5.value) {
      this.control_owners = [{ name: { id: data.controlowner.value, Name: data.controlownername.value } }, { name: { id: data.control_owner_2.value, Name: data.controlownername_2.value } }, { name: { id: data.control_owner_3.value, Name: data.controlownername_3.value } }, { name: { id: data.control_owner_4.value, Name: data.controlownername_4.value } }, { name: { id: data.control_owner_5.value, Name: data.controlownername_5.value } }]
      arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value, data.controlownername_5.value]
    }
    if (arrayOwners) {
      this.array_owners = (arrayOwners).toString()
    }
    if (data.overall_result.value === 'pass') {
      this.overall_result = { id: data.overall_result.value, name: 'Pass' }
    } else if (data.overall_result.value === 'fail') {
      this.overall_result = { id: data.overall_result.value, name: 'Fail' }
    } else if (data.overall_result.value === 'in_progress') {
      this.overall_result = { id: data.overall_result.value, name: 'In progress' }
    }
    if (data.operating_result.value === 'pass') {
      this.operating_result = { id: data.operating_result.value, name: 'Pass' }
    } else if (data.operating_result.value === 'fail') {
      this.operating_result = { id: data.operating_result.value, name: 'Fail' }
    } else if (data.operating_result.value === 'in_progress') {
      this.operating_result = { id: data.operating_result.value, name: 'In progress' }
    }
    if(data.design_comment){
      this.design_comment = data.design_comment.value
    }
    if(data.operating_comment){
      this.operating_comment = data.operating_comment.value
    }
  },
  test_scripts: function (data) {
    this.referenceno = data.referenceno.value
    this.control_title = data.control_title.value
    this.control_description = data.control_description.value
    this.question = data.question.value
    this.type = data.type.value
  },
  audit_results: function (data) {
    this.process = data.process.value
    this.title = data.title.value
    this.question = data.question.value
    this.name = data.name.value
    this.observation = data.observation.value
    this.controlassessmentid = data.controlassessmentid.value
    this.type = data.type.value
    if (data.overall_result.value === 'fail') {
      this.overall_result = 'Fail'
    } else if ((data.overall_result.value === 'pass')) {
      this.overall_result = 'Pass'
    }
    if (data.operating_result.value === 'fail') {
      this.operating_result = 'Fail'
    } else if ((data.operating_result.value === 'pass')) {
      this.operating_result = 'Pass'
    }
  },
  report_audit: function (data) {
    this.Process = data.process.value
    this['Control Objective'] = data.name.value
    this['Control Title'] = data.title.value
    this['Test Scripts'] = data.question.value
    this['Design Adequacy'] = data.overall_result.value
    this['Operating Effectiveness'] = data.operating_result.value

    if (data.overall_result.value === 'fail') {
      this['Design Adequacy'] = 'Fail'
    } else if ((data.overall_result.value === 'pass')) {
      this['Design Adequacy'] = 'Pass'
    }
    if (data.operating_result.value === 'fail') {
      this['Operating Effectiveness'] = 'Fail'
    } else if ((data.operating_result.value === 'pass')) {
      this['Operating Effectiveness'] = 'Pass'
    }
    this['Audit observations'] = data.observation.value
  },

  save_background: function (data) {
    this.id = data.id.value
    if (data.title) {
      this.title = data.title.value
    }
    this.description = data.description.value
    this.description2 = this.description.replace(/<p[^>]*>/g,'<div>').replace(/<\/p>/g,'</div>');
  },
  list_methodology: function (data) {
    this.id = data.id.value
    this.frequency = data.frequency.value
    this.sample_size = data.sample_size.value
  },
  soc_control_details: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.title = data.title.value
    this.processtitle = data.processtitle.value
    this.soc_process_id = data.soc_process_id.value

    var arrayOwners
    if (data.controlowner.value) {
      arrayOwners = [data.controlowner.value]
    }
    if (data.control_owner_2.value) {
      arrayOwners = [data.controlowner.value, data.controlowner_2.value]
    }
    if (data.control_owner_3.value) {
      arrayOwners = [data.controlowner.value, data.controlowner_2.value, data.controlowner_3.value]
    }
    if (data.control_owner_4.value) {
      arrayOwners = [data.controlowner.value, data.controlowner_2.value, data.controlowner_3.value, data.controlowner_4.value]
    }
    if (data.control_owner_5.value) {
      arrayOwners = [data.controlowner.value, data.controlowner_2.value, data.controlowner_3.value, data.controlowner_4.value, data.controlowner_5.value]
    }
    if (arrayOwners) {
      this.array_owners = (arrayOwners).toString()
    }
  }

}

module.exports = Model
