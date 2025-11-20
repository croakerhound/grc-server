
var Model =
{
  Modules: function (data) {
    this.id = data.id.value
    this.module_id = data.module_id.value
    this.reference_id = data.reference_id.value
    this.name = data.name.value
  },
  Submodules: function (data) {
    this.id = data.id.value
    this.sub_module_id = data.sub_module_id.value
    this.module_reference_id = data.module_reference_id.value
    this.name = data.name.value
  },
  Tabs: function (data) {
    this.id = data.id.value
    this.module_reference_id = data.module_reference_id.value
    this.sub_module_reference_id = data.sub_module_reference_id.value

    this.tab_id = data.tab_id.value

    this.name = data.name.value
  },
  Listroles: function (data) {
    this.id = data.id.value
    this.user_type = data.user_type.value
    this.description = data.description.value
  },
  Listmodules: function (data) {
    this.id = data.id.value
    this.user_type = data.user_type.value
    this.module_id = data.module_id.value
    this.sub_mod_id = data.sub_mod_id.value
    this.tab_id = data.tab_id.value
    if (data.readmode.value === 'true') {
      this.readmode = true
    }
    if (data.writemode.value === 'true') {
      this.writemode = true
    }
    if (data.deletemode.value === 'true') {
      this.deletemode = true
    }
  },
  Moduledetails: function (data) {
    this.id = data.id.value
    this.user_type = data.user_type.value
    this.module_id = data.module_id.value
    this.sub_mod_id = data.sub_mod_id.value
    this.tab_id = data.tab_id.value
    if (data.readmode.value === 'true') {
      this.readmode = true
    }
    if (data.writemode.value === 'true') {
      this.writemode = true
    }
    if (data.deletemode.value === 'true') {
      this.deletemode = true
    }
    if (data.identifier.value) {
      this.identifier = data.identifier.value
    }
    if (data.sub_module_id.value) {
      this.identifier = data.sub_module_id.value
    }
    if (data.tabidentifier.value) {
      this.identifier = data.tabidentifier.value
    }
  },
  Insertrole: function (data) {
    this.id = data.id.value
  },
  List: function (data) {
    this.id = data.id.value
    this.user_type = data.name.value
    this.description = data.description.value
    this.role_identifier = data.role_identifier.value
  },
  Moduleids: function (data) {
    this.identifier = data.module_id.value
  },
  Selectidentifier: function (data) {
    this.subject = data.subject.value
    this.description = data.description.value
  }
}

module.exports = Model
