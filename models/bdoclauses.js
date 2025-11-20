
var Model =
{
  listclauses: function (data) {
    this.id = data.id.value
    this.clausesreferenceno = data.clausesreferenceno.value
    this.clause_reference = data.clause_title.value
    this.createdby = data.createdby.value
    this.date = data.createddate.value
    this.updateddate = data.updateddate.value
    this.clausedescription = data.clausedescription.value
    this.count = data.count.value
    this.regulation = data.regulatory.value
    this.best_practice = data.best_practice.value
    this.internal_procedure = data.internal_procedure.value
  },
  bdoupdateclause: function (data) {
    this.id = data.id.value
    this.clausesreferenceno = data.clausesreferenceno.value
    this.clause_reference = data.clause_title.value
    this.clause_description = data.clausedescription.value
    this.recommendedaction = data.recommendedaction.value
    this.regulations = { id: data.regulatoryid.value, name: data.regulatory.value }
    this.best_practice = { id: data.best_practiceid.value, name: data.best_practice.value }
    this.internalprocedure = { id: data.internal_procedureid.value, name: data.internal_procedure.value }
  },
  getassettyte: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.description = data.description.value
  },
  getassetOwner: function (data) {
    this.id = data.id.value
    this.name = data.name.value
    this.role = data.role.value
  },
  update: function (data) {
    this.id = data.id.value
  },
  getregulatorydetails: function (data) {
    this.details = { id: data.id.value, name: data.name.value }
    this.type = data.type.value
  },
  cmreport: function (data) {
    this['Clause Reference no'] = data.clausereferenceno.value
    this['Clause Title'] = data.clause_title.value
    var clausedescription = data.clausedescription.value
    if (clausedescription) {
      this['Clause Description'] = clausedescription.replace(/<[^>]+>/gm, ' ').replace(/[&]nbsp[;]/gi, ' ')
    }

    this['Compliance Category'] = data.clausecategory.value
    this['Compliance Type'] = data.compliancetype.value

    if (data.subprocess) {
      this['Sub Process'] = data.subprocess.value
    }
    if (data.regulatory) {
      this.Regulatory = data.regulatory.value
    }
    if (data.best_practice) {
      this['Best Practice'] = data.best_practice.value
    }
    if (data.internal_procedure) {
      this['Internal Procedure'] = data.internal_procedure.value
    }

    if (data['Areas of Compliance']) {
      this['Areas of Compliance'] = data['Areas of Compliance'].value
    }
    if (data.Assertions) {
      this.Assertions = data.Assertions.value
    }
    if (data.Country) {
      this.Country = data.Country.value
    }
    if (data['Department/Function']) {
      this['Department/Function'] = data['Department/Function'].value
    }
    if (data.Framework) {
      this.Framework = data.Framework.value
    }
    if (data['Framework References']) {
      this['Framework References'] = data['Framework References'].value
    }
    if (data.Location) {
      this.Location = data.Location.value
    }
    if (data['Risk Category']) {
      this['Risk Category'] = data['Risk Category'].value
    }
    if (data.link_to_erm) {
      if (data.link_to_erm.value === 'true') {
        this['Link to erm'] = 'Yes'
      } else {
        this['Link to erm'] = 'No'
      }
    } else {
      this['Link to erm'] = 'No'
    }
    if (data.risk_moderator) {
      this['Risk Moderator'] = data.risk_moderator.value
    }

    if (data.policymappinginfo.value === 'true') {
      this['Policy Mapping info'] = 'Yes'
    } else {
      this['Policy Mapping info'] = 'No'
    }
  },
  Updateriskmaptable: function (data) {
    this.id = data.id.value
    this.row1 = data.row1.value
    this.row2 = data.row2.value
    this.row3 = data.row3.value
    this.row4 = data.row4.value
    this.row5 = data.row5.value
  },
  updatetabledetails: function (data) {
    this.id = data.id.value
    this.level = data.level.value
    this.descriptor = data.descriptor.value
    this.description = data.description.value
  }
}

module.exports = Model
