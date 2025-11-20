
var Model =
{
  Product: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
  },
  Product2: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.objective.value
    this.control_id = data.control_id.value
    this.title = data.title.value
    if (data.type) {
      this.type = data.type.value
    }
  },
  
  Values: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective_id = data.objective_id.value
    this.objective_name = data.name.value
    this.title = data.title.value
  },
  Controls: function (data, type) {
    this.id = data.id.value
    this.description = data.description.value
    if (type == 'proactive') {
      this.driver_id = data.driver_id.value
      this.proactivecontrolid = data.proactivecontrolid.value
      this.driver_control_rolestatus = data.driver_control_rolestatus.value
    } else {
      this.consequence_id = data.consequence_id.value
      this.reactivecontrolid = data.reactivecontrolid.value
      this.name = data.name.value
      this.consequence_control_rolestatus = data.consequence_control_rolestatus.value
    }
    this.org_risk_id = data.org_risk_id.value

    this.title = data.title.value
    if (data.controlowner.value) {
      this.owner = { id: data.controlowner.value, Name: data.controlownername.value }
    }
    this.control_rolestatus = data.control_rolestatus.value

    var arrayOwners
    if (data.controlowner.value) {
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
    if (data.linkwith_control_status.value == 'minor_fail' || data.linkwith_control_status.value == 'major_fail' || data.linkwith_control_status.value == 'fail') {
      this.linkwith_control_status = 'Failed'
    } else if (data.linkwith_control_status.value == 'pass') {
      this.linkwith_control_status = 'Passed'
    }
    if (data.type) {
      this.type = data.type.value
    }
  },
  orgrisks: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.description = data.riskdescription.value
    this.risk_id = data.risk_id.value
    this.title = data.title.value
    this.approved = data.reviewed.value
    if (data.categoryname) {
      this.categoryname = data.categoryname.value
    }
  },
  bdoallorgassets: function (data) {
    this.id = data.id.value
    this.assetreferenceno = data.assetreferenceno.value
    this.description = data.assetdescription.value
    this.asset_id = data.asset_id.value
    this.title = data.title.value
    this.approved = data.reviewed.value
    this.assettype = data.assettype.value
    this.assetcategory = data.assetcategory.value
    this.owner = data.owner.value
    this.properties = data.properties.value
  },
  Orgcontrols: function (data) {
    this.id = data.id.value
    this.referenceno = data.referenceno.value
    this.description = data.description.value
    this.objective = data.objective.value
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.objective_id = data.objective_id.value
    this.control_rolestatus = data.control_rolestatus.value
    var arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value, data.controlownername_5.value]
    arrayOwners = arrayOwners.filter(function (x) {
		  return (x !== (undefined || null || ' '))
    })

    this.control_ownername = (arrayOwners).toString()
    if (data.type) {
      this.type = data.type.value
    }
    if (data.archived_control) {
      this.archived_control = data.archived_control.value
    }
  },

  reviewcontrols: function (data) {
    this.controlid = data.id.value
    this.description = data.description.value
    this.org_risk_id = data.org_risk_id.value
    this.name = data.name.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.consequence = { id: data.consequence_id.value, name: data.name.value }
    this.action = { name: 'Keep' }
    this.controltype = 'reactive'
    this.type = data.type.value
  },
  reviewproactivecontrols: function (data) {
    this.controlid = data.id.value
    this.description = data.description.value
    this.org_risk_id = data.org_risk_id.value
    this.title = data.title.value
    this.name = data.name.value
    this.driver = { id: data.driver_id.value, name: data.name.value }
    this.referenceno = data.referenceno.value
    this.action = { name: 'Keep' }
    this.controltype = 'proactive'
    this.type = data.type.value
  },
  Email: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  },
  modifycontroldetails: function (data) {
    this.id = data.id.value
    this.description = data.description.value
    if (data.objective_id.value) {
      this.objective = { Name: data.objective.value, id: data.objective_id.value }
    }
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.control_rolestatus = data.control_rolestatus.value
    var arrayOwners = [data.controlownername.value, data.controlownername_2.value, data.controlownername_3.value, data.controlownername_4.value, data.controlownername_5.value]
    arrayOwners = arrayOwners.filter(function (x) {
		  return (x !== (undefined || null || ' '))
    })

    this.control_ownername = (arrayOwners).toString()
  },
  cm_deficiencies_details: function (data) {
    this.id = data.reference_id.value
    this.control_deficiency_number = data.control_deficiency_number.value
    this.source_reference_number = data.source_reference_number.value
    this.control_number = data.control_number.value

    this.title = data.control_title.value
    this.description = data.description.value
    this.remediated_retested = data.remediated_retested.value
    this.period_control = data.period_control.value
    this.final_conclusion = data.final_conclusion.value
    this.specific_account = data.specific_account.value
    this.internal_control = data.internal_control.value
    this.business_process = data.business_process.value
    this.business_unit = data.business_unit.value
    this.identified_by_auditor = data.identified_by_auditor.value
    this.financial_c = data.financial_c.value
    this.financial_eo = data.financial_eo.value
    this.financial_ro = data.financial_ro.value
    this.financial_va = data.financial_va.value
    this.financial_pd = data.financial_pd.value
    this.audit_response = data.audit_response.value
    this.deficiency_relate = data.deficiency_relate.value
    this.likelihood_misstatement = data.likelihood_misstatement.value
    this.potential_misstatement = data.potential_misstatement.value
    this.magnitude_transactions = data.magnitude_transactions.value
    this.magnitude_transaction_annual = data.magnitude_transaction_annual.value
    this.document_the_factors = data.document_the_factors.value
    this.deficiency_important = data.deficiency_important.value
    this.document_rationale = data.document_rationale.value
    this.do_compensating = data.do_compensating.value
    this.description_of_compensating = data.description_of_compensating.value
    this.compensating_control = data.compensating_control.value
    this.testing_of_control = data.testing_of_control.value
    this.material_weakness = data.material_weakness.value
    this.competent_document_rationale = data.competent_document_rationale.value
    this.multiple_control_deficiencies = data.multiple_control_deficiencies.value
    this.aggregation_description = data.aggregation_description.value
  },
  bdoallorgclause: function (data) {
    this.id = data.id.value
    this.clausereferenceno = data.clausereferenceno.value
    this.clause_reference = data.clause_title.value
    this.clause_id = data.clause_id.value
    this.clausedescription = data.clausedescription.value
    this.approved = data.reviewed.value
    this.regulation = data.regulatory.value
    this.best_practice = data.best_practice.value
    this.internal_procedure = data.internal_procedure.value
    this.recommendedaction = data.recommendedaction.value
  },

  previous_risk_review_scores: function (data) {
    this.inherentlikelihoodscore = data.inherentlikelihoodscore.value
    this.inherentimpactscore = data.inherentimpactscore.value
    this.totalinherent = data.totalinherent.value
    this.residualimpactscore = data.residualimpactscore.value
    this.residuallikelihoodscore = data.residuallikelihoodscore.value
    this.historycreateddate = data.historycreateddateformated.value
    this.totalresidual = data.totalresidual.value
  },
  rejectedallorgrisks: function (data) {
    this.id = data.id.value
    this.riskreferenceno = data.riskreferenceno.value
    this.description = data.riskdescription.value
    this.risk_id = data.risk_id.value
    this.title = data.title.value
    this.approved = data.reviewed.value
    this.riskowner = data.riskowner.value
    this.configuredid = data.configuredid.value
    this.archive = data.archive.value
    this.riskreviewdate = data.riskreviewdate.value
    this.totalinherent = data.totalinherent.value
    this.totalresidual = data.totalresidual.value
    this.riskowner_id = data.riskowner_id.value
    this.createdby = data.createdby.value
    this.riskmoderator = data.riskmoderator.value
    this.riskmoderator_name = data.riskmoderator_name.value
    this.reviewstatus = data.reviewstatus.value
    this.reviewstatustracker = data.reviewstatustracker.value
    this.reviewstatustreatment = data.reviewstatustreatment.value

    this.rolestatus = data.rolestatus.value

    if (data.rolestatus.value == 'reject') {
      this.rejectcomment = data.proposed_risk_rejected_comment.value
      this.rejectedby = data.rejectedby.value
    } else {
      this.rejectcomment = data.rejectcomment.value
      this.rejectedby = data.riskreviewrejectedby.value
    }
  },
  controlsassociatedwiththatrisk: function (data) {
    this.id = data.id.value
    this.type = data.type.value
    this.control_id = data.control_id.value
    this.title = data.title.value
    this.referenceno = data.referenceno.value
    this.archive = data.archive.value
  },
  
  assessmentaddedornot: function (data) {
    this.id = data.id.value
    this.control_id = data.control_id.value
    this.type = data.type.value
  },
  cm_summary_of_deficiencies: function (data) {
    this.id = data.reference_id.value
    this.control_deficiency_number = data.control_deficiency_number.value
    this.source_reference_number = data.source_reference_number.value
    this.control_number = data.control_number.value

    this.control_title = data.control_title.value
    this.description = data.description.value
  }

}

module.exports = Model
