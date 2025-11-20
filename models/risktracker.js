/* eslint no-useless-escape: "error" */
var dateFormat = require('dateformat')
const { convert } = require('html-to-text');
var Model =
{
  Details: function (data) {
    this.reference_id = data.reference_id.value
    this.name = data.name.value
    this.description = data.description.value
    this.identifier = data.identifier.value
  },
  internalauditdetails: function (data) {
    if (data.id) {
      this.id = data.id.value
      this.name = data.name.value
    }
    if (data.categoryid) {
      this.categoryid = data.categoryid.value
      this.categoryname = data.name.value
    }
    if (data.assertionid) {
      this.assertionid = data.assertionid.value
      this.assertionname = data.name.value
    }
    if (data.frameworkreferenceid) {
      this.frameworkreferenceid = data.frameworkreferenceid.value
      this.frameworkreferencename = data.name.value
    }
    if (data.frameworkid) {
      this.frameworkid = data.frameworkid.value
      this.frameworkname = data.name.value
    }
  },
  listtrackerriskratings: function (data) {
    this.id = data.reference_id.value
    this.name = data.name.value
    this.colorcode = data.colorcode.value
  },
  Reportmappingelem: function (data) {
    this.id = data.id.value
    this.mappingelem = data.mappingelem.value
    this.tbname = data.tbname.value
    this.attrid = data.attrid.value
    this.type = data.type.value
    this.field_name = data.field_name.value
    if (data.options) {
      this.options = data.options.value
    }
  },
  Reportalldetails: function (data) {
    this.id = data.id.value
    this.Name = data.name.value
    this.descript = data.descript.value
    if (data.colorcode) {
      this.colorcode = data.colorcode.value
    }
  },
  internalauditreport: function (data, modelType) {
    this['Reference No'] = data.referenceno.value
    if (modelType === 'internal') {
      this['Report Title'] = data.reporttitle.value
    }
    if (modelType === 'compliance_non') {
      this.Title = data.title.value
    } else {
      this['Observation Title'] = data.observation_title.value
    }

    if (modelType === 'internal' || modelType === 'compliance_non') {
      if (data.risk_ratingname) {
        this['Risk Rating'] = data.risk_ratingname.value
      } else {
        this['Risk Rating'] = ''
      }
    }

    if (modelType !== 'compliance_non') {
      if (data.detailed_observation.value) {
        this['Detailed Observation'] = (data.detailed_observation.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this['Detailed Observation'] = ''
      }
    }

    if (modelType === 'compliance_non') {
      if (data.non_conformity.value) {
        this['Non-conformity description'] = (data.non_conformity.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this['Non-conformity description'] = ''
      }
    }
    if (modelType === 'internal' || modelType === 'compliance_non') {
      if (data.root_cause.value) {
        this['Root Causes'] = (data.root_cause.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this['Root Causes'] = ''
      }

      if (data.implications.value) {
        this.Implications = (data.implications.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this.Implications = ''
      }
    }
    if (modelType === 'external') {
      if (data.impact.value) {
        this['Impact on Risk'] = (data.impact.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this['Impact on Risk'] = ''
      }
    }

    if (modelType !== 'compliance_non') {
      if (data.recommendations.value) {
        this.Recommendations = (data.recommendations.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this.Recommendations = ''
      }
    }
    if (data.remedial_action_plan.value) {
      this['Remedial Action Plan'] = (data.remedial_action_plan.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
    } else {
      this['Remedial Action Plan'] = ''
    }

    if (modelType === 'internal' || modelType === 'compliance_non') {
      if (data.designdeficiency.value === 'true') {
        this['Design Deficiency'] = 'Yes'
      } else {
        this['Design Deficiency'] = 'No'
      }

      if (data.operationdeficiency.value === 'true') {
        this['Operation Deficiency'] = 'Yes'
      } else {
        this['Operation Deficiency'] = 'No'
      }

      if (data.externals.value === 'true') {
        this.External = 'Yes'
      } else {
        this.External = 'No'
      }

      if (data.operational.value === 'true') {
        this.Operational = 'Yes'
      } else {
        this.Operational = 'No'
      }

      if (data.financial.value === 'true') {
        this.Financial = 'Yes'
      } else {
        this.Financial = 'No'
      }

      if (data.strategic.value === 'true') {
        this.Strategic = 'Yes'
      } else {
        this.Strategic = 'No'
      }

      if (data.compliance.value === 'true') {
        this.Compliance = 'Yes'
      } else {
        this.Compliance = 'No'
      }

      if (modelType === 'internal') {
        if (data.validate.value === 'true') {
          this.Validated = 'Yes'
        } else {
          this.Validated = 'No'
        }
      }
    }
    this['Action Owner'] = data.actionownername.value
    this['Validated By'] = data.validatedbyname.value
    this['Timeline Agreed'] = data.timeline_agreedformated.value

    this['Department/Function Head'] = data.departmentheadname.value
    this.Cost = data.cost.value

    if (data.assertionname) {
      this.Assertions = data.assertionname.value
    } else {
      this.Assertions = ''
    }

    if (data.frameworkreferencename) {
      this['Framework References'] = data.frameworkreferencename.value
    } else {
      this['Framework References'] = ''
    }

    if (data.frameworkname) {
      this.Framework = data.frameworkname.value
    } else {
      this.Framework = ''
    }

    if (data.risk_categoryname) {
      this['Risk Category'] = data.risk_categoryname.value
    } else {
      this['Risk Category'] = ''
    }

    if (data.departmentname) {
      this['Department/Function'] = data.departmentname.value
    } else {
      this['Department/Function'] = ''
    }

    if (data.locationname) {
      this.Location = data.locationname.value
    } else {
      this.Location = ''
    }

    if (data.link_to_erm.value === 'true') {
      this['Link to ERM'] = 'Yes'
    } else {
      this['Link to ERM'] = 'No'
    }
    this['Risk Moderator'] = data.risk_moderatorname.value
    if (data.status) {
      if (data.status.value) {
        this.Status = data.status.value + '%'
      } else {
        this.Status = ''
      }
      if (data.remarks) {
        this.Remarks = data.remarks.value
      } else {
        this.Remarks = ''
      }

      if (data.track) {
        this['Are you on track?'] = data.track.value
      } else {
        this['Are you on track?'] = ''
      }
    }

    if (data.followupstatus.value === 'open') {
      this['Follow up Status'] = 'Open'
    } else if (data.followupstatus.value === 'close') {
      this['Follow up Status'] = 'Close'
    } else if (data.followupstatus.value === 'partially_close') {
      this['Follow up Status'] = 'Partially Close'
    } else {
      this['Follow up Status'] = ''
    }

    if (data.comments) {
      this.Comments = data.comments.value
    } else {
      this.Comments = ''
    }

    if (data.followupdate) {
      this['Follow up date'] = data.followupdate.value
    } else {
      this['Follow up date'] = ''
    }

    if (data.followupbyname) {
      this['Follow up by'] = data.followupbyname.value
    } else {
      this['Follow up by'] = ''
    }
  },
  customerreport: function (data, modelType) {
    this['Reference No'] = data.referenceno.value
    if (modelType === 'incident') {
      this['Incident Title'] = data.title.value
    } else {
      this['Complaint Title'] = data.complianttitle.value
      if (data.details.value) {
       /*  this.Details = (data.details.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&') */
        this.Details = convert(data.details.value, {
          wordwrap: 130
        });
      } else {
        this.Details = ''
      }
    }

    if (data.daterecorded) {
      this['Date Recorded'] = dateFormat(new Date(data.daterecorded.value), 'dd/mm/yyyy')
    } else {
      this['Date Recorded'] = ''
    }

    if (data.dateresolved) {
      this['Date Resolved'] = dateFormat(new Date(data.dateresolved.value), 'dd/mm/yyyy')
    } else {
      this['Date Resolved'] = ''
    }
    if (modelType === 'incident') {
      this['Date Occured'] = dateFormat(new Date(data.dateoccured.value), 'dd/mm/yyyy')
      if (data.summary.value) {
        this.Summary = (data.summary.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
      } else {
        this.Summary = ''
      }
    } else {
      if (data.datereceived) {
        this['Date Received'] = dateFormat(new Date(data.datereceived.value), 'dd/mm/yyyy')
      } else {
        this['Date Received'] = ''
      }

      this['Recorded by'] = data.recordedbyname.value
      // this['Assigned to'] = data.assignedtoname.value
    }
    if (data.consequences.value) {
      this['Consequences/Implications'] = (data.consequences.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
    } else {
      this['Consequences/Implications'] = ''
    }

    if (data.rootcause.value) {
      this['Root Causes'] = (data.rootcause.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
    } else {
      this['Root Causes'] = ''
    }

    if (data.action && data.action.value) {
      this['Actions Taken'] = (data.action.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
    } else {
      this['Actions Taken'] = ''
    }
    if (data.financial.value === true) {
      this.Financial = 'Yes'
    } else if (data.financial.value === false) {
      this.Financial = 'No'
    } else if (data.financial.value === null) {
      this.Financial = ''
    }

    this['Financial Impact'] = data.financialinput.value

    if (data.regulatory.value === true) {
      this.Regulatory = 'Yes'
    } else if (data.regulatory.value === false) {
      this.Regulatory = 'No'
    } else if (data.regulatory.value === null) {
      this.Regulatory = ''
    }
    this['Regulatory Impact'] = data.regulatoryinput.value
    this['Reports filed'] = data.reports_filed.value
    if (data.otherimpacts.value === true) {
      this['Other impacts'] = 'Yes'
    } else if (data.otherimpacts.value === false) {
      this['Other impacts'] = 'No'
    } else if (data.otherimpacts.value === null) {
      this['Other impacts'] = ''
    }
    this['Other impacts Impact'] = data.otherimpactsinput.value
    if (data.locationname) {
      this.Location = data.locationname.value
    } else {
      this.Location = ''
    }
    if (modelType === 'incident') {
      if (data.incidenttypename) {
        this['Incident Type'] = data.incidenttypename.value
      } else {
        this['Incident Type'] = ''
      }

      if (data.incident_categoryname) {
        this['Incident Category'] = data.incident_categoryname.value
      } else {
        this['Incident Category'] = ''
      }

      if (data.incident_classified.value === 'close') {
        this['How is the incident classified as?'] = 'Close'
      } else if (data.incident_classified.value === 'open') {
        this['How is the incident classified as?'] = 'Open'
      } else {
        this['How is the incident classified as?'] = ''
      }

      if (data.incident_classified.value === 'close') {
        this['Date Closed'] = dateFormat(new Date(data.date_closed.value), 'dd/mm/yyyy')
        this['Closed By'] = data.closed_byname.value
        this['Follow Up'] = data.follow_up.value
      } else {
        this['Date Closed'] = ''
        this['Closed By'] = ''
        this['Follow Up'] = ''
      }
    } else {
      if (data.sourceofcompliantname) {
        this['Source of Compliant'] = data.sourceofcompliantname.value
      } else {
        this['Source of Compliant'] = ''
      }

      if (data.lodgebyname) {
        this['Lodged by'] = data.lodgebyname.value
      } else {
        this['Lodged by'] = ''
      }
      if (data.complaint_categoryname) {
        this['Complaint Category'] = data.complaint_categoryname.value
      } else {
        this['Complaint Category'] = ''
      }
      if (data.linkedtoname) {
        this['Linked to'] = data.linkedtoname.value
      } else {
        this['Linked to'] = ''
      }

      if (data.complaint_classified.value === 'close') {
        this['How is the complaint classified as?'] = 'Close'
      } else if (data.complaint_classified.value === 'open') {
        this['How is the complaint classified as?'] = 'Open'
      } else {
        this['How is the complaint classified as?'] = ''
      }
      if (data.complaint_classified.value === 'close') {
        this['Date Closed'] = dateFormat(new Date(data.date_closed.value), 'dd/mm/yyyy')
        this['Closed By'] = data.closed_byname.value
        this['Follow Up'] = data.follow_up.value
      } else {
        this['Date Closed'] = ''
        this['Closed By'] = ''
        this['Follow Up'] = ''
      }
    }

    if (data.departmentname) {
      this['Department/Function'] = data.departmentname.value
    } else {
      this['Department/Function'] = ''
    }
    if (data.link_to_erm.value === 'true') {
      this['Link to ERM'] = 'Yes'
    } else {
      this['Link to ERM'] = 'No'
    }
    this['Risk Moderator'] = data.risk_moderatorname.value
    if (data.linktotracker.value === 'true') {
      this['Link with Tracker Element'] = 'Yes'
    } else {
      this['Link with Tracker Element'] = 'No'
    }
    this['Risk tracker option'] = data.risk_tracker_option.value

    if (data.tracker_option_identifier.value === 'internal_audit_observations') {
      this['Risk tracker Element'] = data.internal.value
    } else if (data.tracker_option_identifier.value === 'customer_complants') {
      this['Risk tracker Element'] = data.complaint_title.value
    } else if (data.tracker_option_identifier.value === 'incident') {
      this['Risk tracker Element'] = data.incident_title.value
    } else if (data.tracker_option_identifier.value === 'external_audit') {
      this['Risk tracker Element'] = data.external_title.value
    } else if (data.tracker_option_identifier.value === 'compliance_non_conformities') {
      this['Risk tracker Element'] = data.compliance_title.value
    } else {
      this['Risk tracker Element'] = ''
    }

    if (data.notify_moderator.value === 'true') {
      this['Notify the moderator immediately'] = 'Yes'
    } else {
      this['Notify the moderator immediately'] = 'No'
    }
    if (data.query.value === 'true') {
      this.Query = 'Yes'
    } else {
      this.Query = 'No'
    }
    this['Query Comment'] = data.query_comment.value
    this.User = data.queryusername.value
    if (data.status) {
      if (data.status.value) {
        this.Status = data.status.value + '%'
      } else {
        this.Status = ''
      }
      if (data.remarks) {
        this.Remarks = data.remarks.value
      } else {
        this.Remarks = ''
      }

      if (data.track) {
        this['Are you on track?'] = data.track.value
      } else {
        this['Are you on track?'] = ''
      }
    }

    if (data.action_tracking.value === 'true') {
      this['Action Tracking'] = 'Yes'
    } else if (data.action_tracking.value === 'false') {
      this['Action Tracking'] = 'No'
    } else {
      this['Action Tracking'] = ''
    }
    // this['Remedial Action Plan'] = data.remedial_action_plan.value
    if (data.remedial_action_plan.value) {
      this['Remedial Action Plan'] = (data.remedial_action_plan.value).replace(/(<([^>]+)>)/ig, '').replace(/\&nbsp;/g, ' ').replace(/\&bull;/g, '\n•').replace(/\&rsquo;/g, '’').replace(/\&ldquo;/g, '“').replace(/\&rdquo;/g, '”').replace(/\&lsquo;/g, '‘').replace(/\&ndash;/g, '–').replace(/\&amp;/g, '&')
    } else {
      this['Remedial Action Plan'] = ''
    }
    this['Action Owner'] = data.action_ownername.value
    this['Validated By'] = data.validated_byname.value
    if (data.action_tracking.value === 'true') {
      this['Timeline Agreed'] = dateFormat(new Date(data.timeline_agreed.value), 'dd/mm/yyyy')
    } else {
      this['Timeline Agreed'] = ''
    }

    this['Status Updates'] = data.status_update.value
    if (data.update_date1.value) {
      this['Update Date 1'] = dateFormat(new Date(data.update_date1.value), 'dd/mm/yyyy')
    } else {
      this['Update Date 1'] = ''
    }
    if (data.update_date2.value) {
      this['Update Date 2'] = dateFormat(new Date(data.update_date2.value), 'dd/mm/yyyy')
    } else {
      this['Update Date 2'] = ''
    }
    if (data.update_date3.value) {
      this['Update Date 3'] = dateFormat(new Date(data.update_date3.value), 'dd/mm/yyyy')
    } else {
      this['Update Date 3'] = ''
    }
  },
  Selectidentifier2: function (data) {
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
