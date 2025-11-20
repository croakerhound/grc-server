var Model =
{
  aml_save_governance: function (data) {
    this.id = data.id.value
  },
  aml_list: function (data) {
    this.id = data.id.value
    this.name = data.title.value
  },
  aml_list_description: function (data) {
    this.id = data.id.value
    this.name = data.title.value
    this.description = data.description.value
    this.job_filename = data.job_filename.value
    this.job_originalfilename = data.job_originalfilename.value
    this.organogram_filename = data.organogram_filename.value
    this.organogram_originalfilename = data.organogram_originalfilename.value
    this.job_file_created_date = data.job_file_created_date.value
    this.organogram_file_created_date = data.organogram_file_created_date.value
    this.last_reviewed_date = data.last_reviewed_date.value
    this.review_createddate = data.review_createddate.value
    this.reviewed_by = data.reviewed_by.value
    this.review_createdby = data.review_createdby.value
    this.updatedby = data.updatedby.value
  },
  aml_list_role: function (data) {
    this.id = data.id.value
    if (data.user_role_id && data.user_role_id.value) {
      this.selected_process = { id: data.user_role_id.value, Name: data.role_name.value }
      this.new_user = false
    } else {
      this.selected_process = { id: NaN, Name: data.assign_user_name.value, new_user: true }
    }
  },
  aml_list_job_documents: function (data) {
    this.id = data.id.value
    this.job_filename = data.job_filename.value
    this.job_originalfilename = data.job_originalfilename.value
    this.document_id = data.document_id.value
    this.updateddate = data.updateddate.value
    this.updatedby = data.updatedby.value
  },
  aml_list_organogram_documents: function (data) {
    this.id = data.id.value
    this.organogram_filename = data.organogram_filename.value
    this.organogram_originalfilename = data.organogram_originalfilename.value
    this.document_id = data.document_id.value
    this.updateddate = data.updateddate.value
    this.updatedby = data.updatedby.value
  },
  aml_list_know_your_customer: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.business_name = data.business_name.value
    this.color_code = data.color_code.value
    this.title = data.title.value
    this.aml_risk_rating_id = data.aml_risk_rating_id.value
    this.type_of_customer = data.type_of_customer.value
    this.text_colorcode = data.text_colorcode.value
    this.identifier = data.identifier.value
    this.type_of_customer_name = data.type_of_customer_name.value

    this.passport_details = data.passport_details.value
  },
  aml_list_documents: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.document_type = data.document_type.value
  },
  aml_type_of_customer: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.upload_id = data.upload_id.value
    this.identifier = data.identifier.value
  },
  aml_list_risk_rating: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.font_colorcode = data.color_code.value
    this.range1 = data.range1.value
    this.range2 = data.range2.value
    this.text_colorcode = data.text_colorcode.value
  },
  
  aml_list_customer_details: function (data) {
    this.id = data.id.value
    this.name = data.name.value

    this.surname = data.surname.value
    this.address = data.address.value
    this.dob = data.dob.value
    this.place_of_birth = data.place_of_birth.value
    this.nationality = data.nationality.value
    this.passport_no = data.passport_no.value
    this.email_address = data.email_address.value
    this.occupation = data.occupation.value
    this.name_of_employee = data.name_of_employee.value
    this.business_owner = data.business_owner.value

    this.business_owner_surname = data.business_owner_surname.value
    this.business_name = data.business_name.value
    this.contact_number = Number(data.contact_number.value)
    this.business_address = data.business_address.value
    this.business_email_address = data.business_email_address.value
    this.type_of_business = data.type_of_business.value
    this.date_of_registration = data.date_of_registration.value
    this.date_of_incorporation = data.date_of_incorporation.value
    this.registration_date = data.registration_date.value
    this.next_review_date = data.next_review_date.value

    this.aml_risk_rating_id = data.aml_risk_rating_id.value
    this.dob_formated = data.dob_formated.value
    this.date_of_registration_formated = data.date_of_registration_formated.value
    this.date_of_incorporation_formated = data.date_of_incorporation_formated.value
    this.registration_date_formated = data.registration_date_formated.value
    this.next_review_date_formated = data.next_review_date_formated.value

    this.gender = data.gender.value
    this.type_of_customer_name = data.type_of_customer_name.value
    this.type_of_customer = { id: data.type_of_customer.value, name: data.type_of_customer_name.value, identifier: data.identifier.value }
    this.compliance_manager = { id: data.compliance_manager.value, Name: data.compliance_manager_name.value }

    this.customer_details_approved = data.customer_details_approved.value
    this.risk_profiling_approved = data.risk_profiling_approved.value

    this.national_identity_card_number = data.national_identity_card_number.value
    this.marital_name = data.marital_name.value
    this.permanent_residential_address = data.permanent_residential_address.value
    this.nature_of_business = data.nature_of_business.value
    this.financial_transactions = data.financial_transactions.value
    this.beneficial_relationship = data.beneficial_relationship.value

    this.mailing_address = data.mailing_address.value
    this.telephone = data.telephone.value

    this.independent_bank_reference = data.independent_bank_reference.value
    this.passport_details = data.passport_details.value

    this.list_of_authorised_signatories = data.list_of_authorised_signatories.value
    this.country = data.country.value

    this.nature = data.nature.value
    this.purpose = data.purpose.value

    this.objects = data.objects.value
    this.beneficiaries = data.beneficiaries.value
    this.authority_mandate = data.authority_mandate.value

    this.legal_form = data.legal_form.value
    this.status_and_proof = data.status_and_proof.value

    this.total_weighted_score = data.total_weighted_score.value
    this.customer_details_approved_date = data.customer_details_approved_date.value
    this.updateddate = data.updateddate.value

    this.issue_date = data.issue_date.value
    this.expiry_date = data.expiry_date.value

    this.issue_date_formated = data.issue_date_formated.value
    this.expiry_date_formated = data.expiry_date_formated.value

    this.business_registration_number = data.business_registration_number.value

    this.category = data.category.value
    this.company_number = data.company_number.value
  },

  aml_list_directors_details: function (data) {
    this.id = data.reference_id.value
    this.name = data.name.value

    this.surname = data.surname.value
    this.address = data.address.value
    this.dob = data.dob.value
    this.sub_type = data.sub_type.value
    this.nationality = data.nationality.value
    this.place_of_birth = data.place_of_birth.value
    this.address = data.address.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.review_date = data.review_date.value

    this.identity_card_review_date = data.identity_card_review_date.value
    this.updateddate_formated = data.updateddate_formated.value
    this.dob_formated = data.dob_formated.value
    this.review_date_formated = data.review_date_formated.value
    this.identity_card_filename = data.identity_card_filename.value
    this.identity_card_originalfilename = data.identity_card_originalfilename.value
    this.identity_card_review_date_formated = data.identity_card_review_date_formated.value

    this.filename_uploaded_date = data.filename_uploaded_date.value
    this.identity_card_uploaded_date = data.identity_card_uploaded_date.value

    this.filename_uploaded_date_formated = data.filename_uploaded_date_formated.value
    this.identity_card_uploaded_date_formated = data.identity_card_uploaded_date_formated.value
  },
  aml_list_document_details: function (data) {
    this.id = data.id.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.upload_id = data.upload_id.value
    this.updateddate_formated = data.updateddate_formated.value
    this.review_date = data.review_date.value
    this.review_date_formated = data.review_date_formated.value
    this.approved = data.approved.value
    this.updateddate = data.updateddate.value
  },
  aml_list_document_proof: function (data) {
    this.id = data.id.value
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value
    this.upload_id = data.upload_id.value
    this.name = data.name.value
    this.customer_id = data.customer_id.value
    this.document_type = data.document_type.value
  },
  aml_list_local_companies_document_proof: function (data) {
    this.originalfilename = data.originalfilename.value
    this.identity_card_originalfilename = data.identity_card_originalfilename.value
    this.customer_id = data.customer_id.value
  },
  aml_risk_factors_list: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.weighting = data.weighting.value
    this.simple_score = data.simple_score.value
    if (data.risk_type && data.risk_type.value) {
      this.risktype = { id: data.risk_type.value, Name: data.risk_type_name.value }
    } else {
      this.risktype = ''
    }
    if (this.simple_score > 0) {
      this.weighted_score = (this.simple_score * (this.weighting / 100)).toFixed(2)
    }
    this.aml_risk_assessment_id = data.aml_risk_assessment_id.value
    if (data.org_risk_id && data.org_risk_id.value) {
      this.ermRisk = { id: data.org_risk_id.value, title: data.risktitle.value }
    } else {
      this.ermRisk = ''
    }
  },
  aml_risk_factors_selectmappingelem: function (data) {
    this.attrid = data.attrid.value
  },
  aml_list_trainig_details: function (data) {
    this.id = data.id.value

    this.title = data.title.value
    this.description = data.description.value
    this.training_date = data.training_date.value

    this.material_filename = data.material_filename.value
    this.material_originalfilename = data.material_originalfilename.value
    this.audience_filename = data.audience_filename.value
    this.audience_originalfilename = data.audience_originalfilename.value
    this.training_date_formated = data.training_date_formated.value
  },
  aml_list_transaction_details: function (data) {
    this.id = data.id.value

    this.title = data.title.value
    this.description = data.description.value
    this.training_date = data.training_date.value
    if (data.status.value === 'open') {
      this.status = { id: data.status.value, name: 'Open', background_color: 'FF3B1C', color: 'FFFFFF' }
    } else if (data.status.value === 'closed') {
      this.status = { id: data.status.value, name: 'Closed', background_color: '6BFF3E', color: '404040' }
    } else if (data.status.value === 'pending') {
      this.status = { id: data.status.value, name: 'Pending', background_color: 'FFFA5A', color: '404040' }
    }
    this.filename = data.filename.value
    this.originalfilename = data.originalfilename.value

    this.training_date_formated = data.training_date_formated.value
    if (data.str_type.value === 'internal') {
      this.str_type = { id: 'internal', name: 'Internal' }
    } else {
      this.str_type = { id: 'external', name: 'External' }
    }

    this.disclosure_form = data.disclosure_form.value
    this.location = data.location.value
    this.action = data.action.value
    this.date_filed = data.date_filed.value
    this.follow_up = data.follow_up.value
    this.compliance_manager = { id: data.compliance_manager.value, Name: data.compliance_manager_name.value }
  },
  aml_list_trained_users: function (data) {
    this.id = data.id.value
    this.user_name = data.user_name.value
    this.aml_training_id = data.aml_training_id.value

    this.user_id = data.user_id.value
  },
  mailto_compliance_manager: function (data) {
    if (data.subject) {
      this.subject = data.subject.value
      this.description = data.description.value
    }
    if (data.email) {
      this.email = data.email.value
      this.firstname = data.firstname.value
    }
  }

}
module.exports = Model
