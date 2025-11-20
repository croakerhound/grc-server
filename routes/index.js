
var User = require('../controllers/usermanagement');
var Objective = require('../controllers/objective');
var Country = require('../controllers/country');
var Incidentmanagementteam = require('../controllers/incidentmanagementteam');
var config = require('../config');
var Organisation = require('../controllers/organisation');
var Myrisk = require('../controllers/myrisk');
var Bdorisk = require('../controllers/bdorisk');
var Bdoasset = require('../controllers/bdoasset');
var Bdocontrol = require('../controllers/bdocontrol');
var Organisationrisk = require('../controllers/organisationrisk');
var Organisationclause = require('../controllers/Organisationclause');
var Standards = require('../controllers/standards');
var Governance = require('../controllers/governance');
var Organisationcontrol = require('../controllers/organisationcontrol');
var AvatarUploadHandler = require('../controllers/avatar-upload-handler');
var Category = require('../controllers/category');
var Treatment = require('../controllers/treatment');
var Role = require('../controllers/role');
var Filter = require('../controllers/filter');
var Cmreporting = require('../controllers/cmreporting');
var EmailTemplate = require('../controllers/emailtemplate');
var Dashboard=require('../controllers/dashboard');
var Dashboardbuilder=require('../controllers/dashboardbuilder');
var CMdashboardbuilder=require('../controllers/cmdashboardbuilder');
var Compliance_statuscroncontroller=require('../controllers/compliance_statuscroncontroller');
var Surveys = require('../controllers/surveys');
var Gdprsurvey = require('../controllers/gdprsurveys');
var Validation = require('../controllers/validation');
var Soc_assessment = require('../controllers/soc_assessment');
var Aml_cft = require('../controllers/aml_cft');
var Remedialaction=require('../controllers/remedialaction');
var Gdpr_survey_questions=require('../controllers/gdpr_survey_questions');
var Bcmdesign=require('../controllers/bcmdesign');

var Croncontroller=require('../controllers/croncontroller');
var Riskreviewcroncontroller=require('../controllers/riskreviewcroncontroller');
var Mytask=require('../controllers/mytask');
var Actionlibrary = require('../controllers/actionlibrary');
var Archived_risks_controls = require('../controllers/archived_risks_controls');
var Overview=require('../controllers/overview');
var Cmclause=require('../controllers/cmclause');
var GdprTreatment=require('../controllers/gdprTreatment');
var Healthandsafety=require('../controllers/healthandsafety');
var Cmcroncontroller=require('../controllers/cmcroncontroller');
var Soccroncontroller=require('../controllers/soc_croncontroller');

var exec = require('child_process').exec;
var Controlassessment = require('../controllers/controlassessment');
var Internalaudit = require('../controllers/internalaudit');
var Externalaudit = require('../controllers/externalaudit');
var Trackerelement= require('../controllers/trackerelement');
var Risktrackerdashboard = require('../controllers/risktrackerdashboard');
var Complaintdetails = require('../controllers/complaint_details');
var CCorganisationcontrol = require('../controllers/ccorganisationcontrol');
var Incidentmanagement = require('../controllers/incidentmanagement');
var Gdprincidentmanagement = require('../controllers/gdprincidentmanagement');
var Boardrisklibrary = require('../controllers/boardrisklibrary');
var Commonfile =require('../controllers/commontbfields');
var Phonedirectory =require('../controllers/phonedirectory');
var multer  = require('multer');
var path = require('path');
var fs = require('fs');
var Risktracker = require('../controllers/risktracker');
var Entityreport = require('../controllers/entityreport');
var Documentrepository = require('../controllers/documentrepository');
var CMDocumentrepository = require('../controllers/cmdocumentrepository');
var Policymanagement = require('../controllers/policymanagement');
var Statementofapplicability = require('../controllers/statementofapplicability');
var Compliancenonconformities = require('../controllers/compliancenonconformities');
var Bdoclauses = require('../controllers/bdoclauses');
var Controlassessmentclause = require('../controllers/controlassessmentclause.js');
var Opportunity = require('../controllers/opportunity.js');
var cm_calenderController = require('../controllers/cm_calenderController.js');
var Battlebox = require('../controllers/battlebox.js');
var Risktrackerboardreport = require('../controllers/risktrackerboardreport.js');
var Issuenowcroncontroller = require('../controllers/issuenowcroncontroller.js');
var Folder_size = require('../controllers/folder_size.js');
var xlstojson = require("xls-to-json-lc");
var xlsxtojson = require("xlsx-to-json-lc");
var json2xls = require('json2xls');
function getAll(req, res){
	res.send('eeessssdfghjhgfdsa');
}

// Middleware - check session 
var isUser = function (req, res, next) {
	//escaping quotes
for (var key in req.body) {
	if (req.body.hasOwnProperty(key)) {
		var item = req.body[key];
		if(typeof (item) =='object'){
			for (var key3 in item) {
				if (item.hasOwnProperty(key3)) {
					var objitem = item[key3];

					if(typeof (item) =='object'){
						for (var key2 in objitem) {
							if (objitem.hasOwnProperty(key2)) {
								var objitem2 = objitem[key2];
								if(typeof (objitem2) =='string'){
									objitem2  = objitem2.replace(/'/g, "''");
									objitem2  = objitem2.replace('<script>', "");
									objitem2  = objitem2.replace('</script>', "");
									objitem2  = objitem2.replace('<style>', "");
									objitem2  = objitem2.replace('</style>', "");
									objitem[key2] = objitem2;
								}
							}
						}
					}else if(typeof (objitem) =='string'){
						var replace2  = objitem.replace(/'/g, "''");
						replace2  = replace2.replace('<script>', "");
						replace2  = replace2.replace('</script>', "");
						replace2  = replace2.replace('<style>', "");
						replace2  = replace2.replace('</style>', "");
						objitem[key3]  = replace2;
					}
				}
			}

		}else if(typeof (item) =='string'){
			var replace3  = item;
			replace3  = replace3.replace('<script>', "");
			replace3  = replace3.replace('</script>', "");
			replace3  = replace3.replace('<style>', "");
			replace3  = replace3.replace('</style>', "");
			req.body[key]= replace3;
		}
	}
}
	if (req.session && req.session.user) {
		req.user = req.session.user;
		next();
	} else {
		res.json([{status:false, message:'AUTH_FAILURE', code:401}]);  
		
 
	}
};
function removeExistingFiles(dir2,cb){
	
	fs.readdir(dir2, function(err, files) {
		if (err){
			return;
		}
		files.forEach(function(f) {
			var filePath=dir2+"/"+f;
			fs.unlink(filePath, function(err2) {
					  if (err2) {
						console.log(JSON.stringify(err2));
				  }
			});
		});
	});
	return cb(null, dir2);	
}
var storage = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid=req.body.id;
		var dir = config.fileuploadpath+orgid;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
			cb(null, dir);	
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var upload = multer({ storage: storage,limits: {
	fileSize: 8000000 } });
var profile_storage = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid=req.body.orgid;
		var dir = config.fileuploadpath+'profilepicture/'+orgid;
		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
		}
		var dir2 = dir+'/'+req.body.userid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
			cb(null, dir2);	
		}
		else{						
				
				removeExistingFiles(dir2,cb);
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var profile_upload = multer({ storage: profile_storage,limits: {
	fileSize: 8000000 } });
var logoUpload = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid=req.body.orgid;
		var dir = config.fileuploadpath+'org_logo/'+orgid;
		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
		}
		if  (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
			cb(null, dir);	
		}
		else{						
			removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'_' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var Uploadlogo = multer({ storage: logoUpload,limits: {
	fileSize: 8000000 } });

var bcmUpload = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid=req.body.orgid;
		var dir = config.fileuploadpath+'org_bcm/'+orgid;
		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
		}
		if  (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
			cb(null, dir);	
		}
		else{						
			cb(null, dir);	
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'_' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var Uploadbcm = multer({ storage: bcmUpload,limits: {
	fileSize: 8000000 } });
var gdprUploads = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid=req.body.orgid;
		var dir = config.fileuploadpath+'gdpr_sample_policy/'+orgid;

		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
		}
		
		if  (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
			cb(null, dir);	
		}
		else{						
			cb(null, dir);	
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'_' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var Uploadgdpr = multer({ storage: gdprUploads,limits: {
	fileSize: 8000000 } });

var storageimage = multer.diskStorage({
    destination: function (req, file, cb) {
		if(req.body.item=='observation' || req.body.item=='recommendations' || req.body.item=='followup' || req.body.item=='remarks'){
			var orgid='internalaudit/'+req.body.orgid;
		} else if(req.body.item=='incidentdetails' || req.body.item=='incidentmanagement' || req.body.item=='incidentmanagementupload' || req.body.item=='remarks_im') {
			orgid='incidentdetails/'+req.body.orgid;
		}
		else if(req.body.item=='gdprincidentdetails' || req.body.item=='gdprincidentmanagement'){
			orgid='gdprincidentdetails/'+req.body.orgid;
		}
		else if(req.body.item=='validationfollowup'){
			orgid='validation/'+req.body.orgid;
		}
		else{
			orgid='complaintdetails/'+req.body.orgid;
		}
		var internalauditid = req.body.internalauditid;
		var item=req.body.item;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);	
			}
		var dir2 = config.fileuploadpath+orgid+'/'+internalauditid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
		}
		var dir3 = config.fileuploadpath+orgid+'/'+internalauditid+'/'+item;
		if (!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
			}
		else{						
			cb(null, dir3);	
		}
	},
    filename: function (req, file, cb) { 
		cb(null, Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var uploadimage = multer({ storage: storageimage,limits: {
	fileSize: 8000000 } });
var storages3uploadfile = multer.diskStorage({
    destination: function (req, file, cb) {
		var dir3 = 'uploads/s3bucket';
		if (!fs.existsSync(dir3)){
			fs.mkdirSync(dir3);
			cb(null, dir3);		
		}
		else{						
			cb(null, dir3);	
		}
		
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var s3uploadfile = multer({ storage: storages3uploadfile,limits: {
	fileSize: 8000000 }});
var complianceupload = multer.diskStorage({
    destination: function (req, file, cb) {
		if(req.body.item=='conformity' || req.body.item=='recommendations' || req.body.item=='followup' || req.body.item=='remarks_cnc'){
			var orgid='compliance_non_conformities/'+req.body.orgid;
		}
		var compliance_id = req.body.compliance_id;
		var item=req.body.item;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);	
			}
		var dir2 = config.fileuploadpath+orgid+'/'+compliance_id;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);	
		}
		var dir3 = config.fileuploadpath+orgid+'/'+compliance_id+'/'+item;
		if (!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
			}
		else{						
			cb(null, dir3);	
		}
	},
    filename: function (req, file, cb) { 
		cb(null,Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var complianceuploadimage = multer({ storage: complianceupload,limits: {
	fileSize: 8000000 } });
var externaluploadimages = multer.diskStorage({
    destination: function (req, file, cb) {	
		var orgid ='externalaudit/'+req.body.orgid;
		var externalauditid = req.body.externalauditid;
		var item = req.body.item;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);			
			}
		var dir2 = config.fileuploadpath+orgid+'/'+externalauditid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
				
		}
		var dir3 = config.fileuploadpath+orgid+'/'+externalauditid+'/'+item;	
		if (!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
			} else {						
				cb(null, dir3);	
		}	
	},
    filename: function (req, file, cb) { 
		cb(null,Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var externaluploadimage = multer({ storage: externaluploadimages,limits: {
	fileSize: 8000000 } });
var documentrepoUploads = multer.diskStorage({
    destination: function (req, file, cb) {		
		var dir = config.fileuploadpath+'documentrepository/'+req.body.orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);			
			}
		var dir2 = dir+'/'+req.body.sectionid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);	
		}
		if (!fs.existsSync(dir2)){
				fs.mkdirSync(dir2);
				cb(null, dir2);		
			} else {						
				removeExistingFiles(dir2,cb);
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var documentrepoUpload = multer({ storage: documentrepoUploads,limits: {
	fileSize: 8000000 } });
var cmdocumentrepoUploads = multer.diskStorage({
    destination: function (req, file, cb) {	
		if(req.body.soc_process_id){
			var folder = config.fileuploadpath+'socprocess';
			if  (!fs.existsSync(folder)){
				fs.mkdirSync(folder);	
			}
			var dir = config.fileuploadpath+'socprocess/'+req.body.orgid;
		}
		else if(req.body.aml_governance_id){
			if(req.body.type=='aml_job'){
				folder = config.fileuploadpath+'aml_governance_job';
				if  (!fs.existsSync(folder)){
					fs.mkdirSync(folder);	
				}
				dir = config.fileuploadpath+'aml_governance_job/'+req.body.orgid;
			}
			else{
				folder = config.fileuploadpath+'aml_governance_organogram';
				if  (!fs.existsSync(folder)){
					fs.mkdirSync(folder);	
				}
				dir = config.fileuploadpath+'aml_governance_organogram/'+req.body.orgid;
			}
		}
		else if(req.body.customer_id){
			folder = config.fileuploadpath+'aml_now_your_customer';
			if  (!fs.existsSync(folder)){
				fs.mkdirSync(folder);	
			}
			dir = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid;
		}
		else if(req.body.aml_training_id && req.body.type){
			folder = config.fileuploadpath+req.body.type;
			if  (!fs.existsSync(folder)){
				fs.mkdirSync(folder);	
			}
			dir = config.fileuploadpath+req.body.type+'/'+req.body.orgid;
		}
		else if(req.body.modType=='aml_cft'){
			folder = config.fileuploadpath+'aml_documentrepository';
			if  (!fs.existsSync(folder)){
				fs.mkdirSync(folder);	
			}
			dir = config.fileuploadpath+'aml_documentrepository/'+req.body.orgid;
		}
		else{
			dir = config.fileuploadpath+'cmdocumentrepository/'+req.body.orgid;
		}
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);	
			}
		if(req.body.soc_process_id){
			var dir2 = config.fileuploadpath+'socprocess/'+req.body.orgid+'/'+req.body.soc_process_id;
		}
		else if(req.body.aml_governance_id){
			if(req.body.type=='aml_job'){
				dir2 = config.fileuploadpath+'aml_governance_job/'+req.body.orgid+'/'+req.body.aml_governance_id;
			}
			else{
				dir2 = config.fileuploadpath+'aml_governance_organogram/'+req.body.orgid+'/'+req.body.aml_governance_id;
			}
		}
		else if(req.body.customer_id){

			var dir_cust = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id;
			if  (!fs.existsSync(dir_cust)){
				fs.mkdirSync(dir_cust);		
			}
			if(req.body.type=='aml_upload_local_companies_document'){
				var dir_cust_2 = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id+'/passport';
				if  (!fs.existsSync(dir_cust_2)){
					fs.mkdirSync(dir_cust_2);		
				}
				dir2 = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id+'/passport/'+req.body.upload_id;
			}
			else if(req.body.type=='aml_upload_local_companies_identity_card'){
				dir_cust_2 = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id+'/identity_card';
				if  (!fs.existsSync(dir_cust_2)){
					fs.mkdirSync(dir_cust_2);		
				}
				dir2 = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id+'/identity_card/'+req.body.upload_id;
			}
			else{
				dir2 = config.fileuploadpath+'aml_now_your_customer/'+req.body.orgid+'/'+req.body.customer_id+'/'+req.body.upload_id;
			}
			
		}
		else if(req.body.aml_training_id){
			
			dir2 = config.fileuploadpath+req.body.type+'/'+req.body.orgid+'/'+req.body.aml_training_id;
		}
		else if(req.body.modType=='aml_cft'){
			dir2 = config.fileuploadpath+'aml_documentrepository/'+req.body.orgid+'/'+req.body.sectionid;
		}
		else if(req.body.type=='aml_risk_assessment'){
			var dir_ass = config.fileuploadpath+'aml_risk_assessment';
			if  (!fs.existsSync(dir_ass)){
				fs.mkdirSync(dir_ass);		
			}
			dir2 = config.fileuploadpath+'aml_risk_assessment/'+req.body.id;
		}
		else if(req.body.type=='aml_framework_risk_appetite'){
			dir_ass = config.fileuploadpath+'aml_framework_risk_appetite';
			if  (!fs.existsSync(dir_ass)){
				fs.mkdirSync(dir_ass);		
			}
			dir2 = config.fileuploadpath+'aml_framework_risk_appetite/'+req.body.id;
		}
		else if(req.body.type=='erm_risk_impact_table_description'){
			dir_ass = config.fileuploadpath+'erm_risk_impact_table_description';
			if  (!fs.existsSync(dir_ass)){
				fs.mkdirSync(dir_ass);		
			}
			dir2 = config.fileuploadpath+'erm_risk_impact_table_description/'+req.body.id;
		}
		else if(req.body.type=='erm_risk_likelihood_table_description'){
			dir_ass = config.fileuploadpath+'erm_risk_likelihood_table_description';
			if  (!fs.existsSync(dir_ass)){
				fs.mkdirSync(dir_ass);		
			}
			dir2 = config.fileuploadpath+'erm_risk_likelihood_table_description/'+req.body.id;
		}
		else{
			dir2 = config.fileuploadpath+'cmdocumentrepository/'+req.body.orgid+'/'+req.body.sectionid;
		}
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);		
		}
		if (!fs.existsSync(dir2)){
				fs.mkdirSync(dir2);
				cb(null, dir2);		
			} else {	
				if(req.body.type!='aml_job' && req.body.type!='aml_organogram' && req.body.type!='aml_framework_risk_appetite'){					
					removeExistingFiles(dir2,cb);
				}
				else{
					cb(null, dir2);	
				}
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var cmdocumentrepoUpload = multer({ storage: cmdocumentrepoUploads,limits: {
	fileSize: 8000000} });
var isodocumentrepoUploads = multer.diskStorage({
    destination: function (req, file, cb) {	
		var dir = config.fileuploadpath+'isodocumentrepository/'+req.body.orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);	
			}
		var dir2 = config.fileuploadpath+'isodocumentrepository/'+req.body.orgid+'/'+req.body.sectionid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);		
		}
		if (!fs.existsSync(dir2)){
				fs.mkdirSync(dir2);
				cb(null, dir2);		
			} else {						
				removeExistingFiles(dir2,cb);
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var isodocumentrepoUpload = multer({ storage: isodocumentrepoUploads,limits: {
	fileSize: 8000000 } });
var gdpr_policyUploads = multer.diskStorage({
    destination: function (req, file, cb) {	
		var dir = config.fileuploadpath+'gdpr_policy/'+req.body.orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);	
			}
		var dir2 = config.fileuploadpath+'gdpr_policy/'+req.body.orgid+'/'+req.body.sectionid;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);		
		}
		if (!fs.existsSync(dir2)){
				fs.mkdirSync(dir2);
				cb(null, dir2);		
			} else {						
				removeExistingFiles(dir2,cb);
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var gdpr_policyUpload = multer({ storage: gdpr_policyUploads,limits: {
	fileSize: 8000000 } });

var uploadtreatments = multer.diskStorage({
    destination: function (req, file, cb) {	
		var orgid='treatment/'+req.body.orgid;
		var action_id = req.body.actionid;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);			
			}
		var dir2 = config.fileuploadpath+orgid+'/'+action_id;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
		}
		var dir3 = config.fileuploadpath+orgid+'/'+action_id;
		if(!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
		} else {						
				cb(null, dir3);	
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var uploadtreatment = multer({ storage: uploadtreatments,limits: {
	fileSize: 8000000 } });
var cmuploadtreatments = multer.diskStorage({
    destination: function (req, file, cb) {	
		var orgid='clauselibraryaction/'+req.body.orgid;
		var action_id = req.body.actionid;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);			
			}
		var dir2 = config.fileuploadpath+orgid+'/'+action_id;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
		}
		var dir3 = config.fileuploadpath+orgid+'/'+action_id;
		if(!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
		} else {						
				removeExistingFiles(dir3,cb);
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var cmuploadtreatment = multer({ storage: cmuploadtreatments,limits: {
	fileSize: 8000000 } });
var gdpruploadtreatments = multer.diskStorage({
    destination: function (req, file, cb) {	
		var orgid='gdpr_action/'+req.body.orgid;
		var action_id = req.body.actionid;
		var dir = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir)){
				fs.mkdirSync(dir);			
			}
		var dir2 = config.fileuploadpath+orgid+'/'+action_id;
		if  (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
		}
		var dir3 = config.fileuploadpath+orgid+'/'+action_id;
		if(!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
				cb(null, dir3);		
		} else {						
				removeExistingFiles(dir3,cb);
		}	
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") +
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var gdpruploadtreatment = multer({ storage: gdpruploadtreatments,limits: {
	fileSize: 8000000 } });
var storageanswer = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid='assessments/'+req.body.id;
		var dir = config.fileuploadpath+orgid;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
				removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var upload1 = multer({ storage: storageanswer,limits: {
	fileSize: 8000000 } });
var cmstorageanswer = multer.diskStorage({
    destination: function (req, file, cb) {
		var orgid;
		if(req.body.type == 'tests'){
			var dir_policies = config.fileuploadpath+'testassessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='testassessments/'+req.body.id;
		} else if(req.body.type == 'pptests'){
			dir_policies = config.fileuploadpath+'pptestassessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='pptestassessments/'+req.body.id;	
		} else if(req.body.type == 'policies'){

			dir_policies = config.fileuploadpath+'policyassessment';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='policyassessment/'+req.body.id;	
		} else if(req.body.type == 'clausequestion'){
			dir_policies = config.fileuploadpath+'clauseassessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='clauseassessments/'+req.body.id;	
		} else if(req.body.type == 'clausetests'){
			dir_policies = config.fileuploadpath+'clausetestassessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='clausetestassessments/'+req.body.id;	
		} else if(req.body.type == 'cccontrol'){
			dir_policies = config.fileuploadpath+'cmassessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='cmassessments/'+req.body.id;	
		}
		else if(req.body.type == 'soc_control'){
			var orgidsoc = 'socassessments';
			var dirsoc = config.fileuploadpath+orgidsoc;
			if (!fs.existsSync(dirsoc)){
				fs.mkdirSync(dirsoc);
					
			}
			orgid='socassessments/'+req.body.id;	
		}
		else if(req.body.type == 'soc_tests'){
			orgidsoc='soctestassessments';
			dirsoc = config.fileuploadpath+orgidsoc;
			if (!fs.existsSync(dirsoc)){
				fs.mkdirSync(dirsoc);
					
			}
			orgid='soctestassessments/'+req.body.id;	
		}
		/* else if(req.body.type == 'soc_add_test'){
			orgidsoc='soc_add_test';
			dirsoc = config.fileuploadpath+orgidsoc;
			if (!fs.existsSync(dirsoc)){
				fs.mkdirSync(dirsoc);
					
			}
			var dir3 = config.fileuploadpath+'soc_add_test/'+req.body.orgid;
			if (!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
					
			}
			orgid='soc_add_test/'+req.body.orgid+'/'+req.body.id;	
		} */
		else if(req.body.type === 'soc_add_test' || req.body.type === 'soc_add_comment' || req.body.type === 'soc_add_question_comment'){
			
			dirsoc = config.fileuploadpath+req.body.type;
			if (!fs.existsSync(dirsoc)){
				fs.mkdirSync(dirsoc);
					
			}
			var dir3 = config.fileuploadpath+req.body.type+'/'+req.body.orgid;
			if (!fs.existsSync(dir3)){
				fs.mkdirSync(dir3);
					
			}
			orgid=req.body.type+'/'+req.body.orgid+'/'+req.body.id;	
		} else {
			dir_policies = config.fileuploadpath+'assessments';
			if  (!fs.existsSync(dir_policies)){
				fs.mkdirSync(dir_policies);		
			}
			orgid='assessments/'+req.body.id;
		}
		var dir = config.fileuploadpath+orgid;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
				removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var cmupload1 = multer({ storage: cmstorageanswer,limits: {
	fileSize: 8000000 } });
var cmstoragebattlebox = multer.diskStorage({
    destination: function (req, file, cb) {
		var battleboxfilepath='battlebox/'+req.body.org_id+'/'+req.body.id;
		var orgid='battlebox/'+req.body.org_id;
		var dir2 = config.fileuploadpath+orgid;
		if  (!fs.existsSync(dir2)){
				fs.mkdirSync(dir2);			
			}
		
		var dir = config.fileuploadpath+battleboxfilepath;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
				removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var cmuploadbattlebox = multer({ storage: cmstoragebattlebox,limits: {
	fileSize: 8000000 } });
var storagequery = multer.diskStorage({
    destination: function (req, file, cb) {
		var id='query/'+req.body.id;
		var dir = config.fileuploadpath+id;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
			removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var uploadquery = multer({ storage: storagequery,limits: {
	fileSize: 8000000 } });
var storagebcm_implementation = multer.diskStorage({
    destination: function (req, file, cb) {
		var id='implementation/'+req.body.orgid;
		var dir = config.fileuploadpath+id;
		if (!fs.existsSync(dir)){
			fs.mkdirSync(dir);
			cb(null, dir);		
		}
		var dir2 = dir+'/'+req.body.fileid;
		
		if (!fs.existsSync(dir2)){
			fs.mkdirSync(dir2);
			cb(null, dir2);		
		}
		else{						
			cb(null, dir2);	
		}		
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var uploadbcm_implementation = multer({ storage: storagebcm_implementation,limits: {
	fileSize: 8000000 } });
var cmstoragequery = multer.diskStorage({
    destination: function (req, file, cb) {
		var id;
		if(req.body.assessmenttype =='ermcontrol'){
			id='query/'+req.body.id;
		}
		if(req.body.assessmenttype =='cccontrol'){
			id='query_cccontrol/'+req.body.id;
		}
		if(req.body.assessmenttype =='tests'){
			id='query_tests/'+req.body.id;
		}
		if(req.body.assessmenttype =='ppquestion'){
			id='query_ppquestion/'+req.body.id;
		}
		if(req.body.assessmenttype =='pptests'){
			id='query_pptests/'+req.body.id;
		}
		if(req.body.assessmenttype =='clausequestion'){
			id='query_clausequestion/'+req.body.id;
		}
		if(req.body.assessmenttype =='clausetests'){
			id='query_clausetests/'+req.body.id;
		}
		var dir = config.fileuploadpath+id;
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
				removeExistingFiles(dir,cb);
		}
	},
    filename: function (req, file, cb) { 
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + 
			'-' + Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var cmuploadquery = multer({ storage: cmstoragequery,limits: {
	fileSize: 8000000 } });
//helpdesk upload
var helpdeskstorage = multer.diskStorage({
    destination: function (req, file, cb) {
		var dir = config.fileuploadpath+'helpdesk';
		if (!fs.existsSync(dir)){
				fs.mkdirSync(dir);
				cb(null, dir);		
			}
		else{						
				removeExistingFiles(dir,cb);
		}	
	},
    filename: function (req, file, cb) { 	
		cb(null, file.originalname.replace(path.extname(file.originalname), "") + '-' +
			Date.now() + path.extname(file.originalname));
	},
	limits: {
		fileSize: 8000000 }
});
var uploadhelpdesk = multer({ storage: helpdeskstorage,limits: {
	fileSize: 8000000 } });
// To check required field for POST 
var checkRequiredFields = function (requiredFields) {
	return function check(req, res, next) {	
		var error = [];   
		if (requiredFields) {
			requiredFields.forEach(function (key) {
				if (!req.body[key]) {
					error.push(key);
				}
			});
		}
		if (error.length > 0) {
			var response = {
				status: false,
				message: "REQUIRED_FIELDS_MISSING",
				data: error,
				code: 412 
			};
			return next(response);
		} else {
			next();
		}
	};
};
// To check required field for GET 
 var checkRequiredFieldsGet = function (requiredFields) {
	return function check(req, res, next) {
		var error = [];
		if (requiredFields) {
			requiredFields.forEach(function (key) {
				if (!req.query[key]) {
					error.push(key);
				}
			});
		}
		if (error.length > 0) {
			var response = {
				status: false,
				message: "REQUIRED_FIELDS_MISSING",
				data: error,
				code: 412
			};
			return next(response);
		} else {
			next();
		}
	};
};
// TO_DO
//Middleware - Sanitize: for formatting the input data
var sanitize =  function () {
	
	// write codes here for this 

};
//config variable
module.exports = function (router) {
	//auth and session
	router.post(config.api_version+'login',User.login);
	router.post(config.api_version+'logout',isUser,User.logout);
	router.get(config.api_version+'checksession',User.checkSession);
	router.post(config.api_version+'resetpassword',User.resetpassword);
	//User Management
	router.use(json2xls.middleware);
	router.post(config.api_version+'controlassessmentschedular', Croncontroller.controlassessmentschedular);

	router.post(config.api_version+'soc_controlassessmentschedular', Cmcroncontroller.soccontrolassessmentschedular);
	router.post(config.api_version+'socopenforcontrolstatus', Soccroncontroller.socopenforcontrolstatus);
	router.post(config.api_version+'soctest_openforcontrolstatus', Soccroncontroller.soctest_openforcontrolstatus);
	router.post(config.api_version+'soctestcontrolassessmentschedular', Cmcroncontroller.soctestcontrolassessmentschedular);
	
	router.post(config.api_version+'cmcontrolassessmentschedular', Croncontroller.cmcontrolassessmentschedular);
	router.post(config.api_version+'cmopenforcontrolstatus', Cmcroncontroller.cmopenforcontrolstatus);
	router.post(config.api_version+'cmtest_openforcontrolstatus', Cmcroncontroller.cmtest_openforcontrolstatus);
	router.post(config.api_version+'policies_openforcontrolstatus', Cmcroncontroller.policies_openforcontrolstatus);
	router.post(config.api_version+'policiestest_openforcontrolstatus', Cmcroncontroller.policiestest_openforcontrolstatus);
	router.post(config.api_version+'cmtestcontrolassessmentschedular', Cmcroncontroller.cmtestcontrolassessmentschedular);
	router.post(config.api_version+'policiesassessmentschedular', Cmcroncontroller.policiesassessmentschedular);
	router.post(config.api_version+'testpoliciesassessmentschedular', Cmcroncontroller.testpoliciesassessmentschedular);
	router.post(config.api_version+'clauseassessmentschedular', Cmcroncontroller.clauseassessmentschedular);
	router.post(config.api_version+'clause_openforcontrolstatus', Cmcroncontroller.clause_openforcontrolstatus);
	router.post(config.api_version+'clausetest_openforcontrolstatus', Cmcroncontroller.clausetest_openforcontrolstatus);
	router.post(config.api_version+'testclauseassessmentschedular', Cmcroncontroller.testclauseassessmentschedular);
	router.post(config.api_version+'compliancetrendstatus', Compliance_statuscroncontroller.compliancetrendstatus);
	router.post(config.api_version+'cmactiontimelinemail', Croncontroller.cmactiontimelinemail);
	router.post(config.api_version+'compliance_trend_line', Compliance_statuscroncontroller.compliance_trend_line);
	router.post(config.api_version+'actiontimelinemail', Croncontroller.actiontimelinemail);
	router.post(config.api_version+'internalaudittimelinemail', Croncontroller.internalaudittimelinemail);
	router.post(config.api_version+'externalaudittimelinemail', Croncontroller.externalaudittimelinemail);
	router.post(config.api_version+'incidenttimelinemail', Croncontroller.incidenttimelinemail);
	router.post(config.api_version+'customertimelinemail', Croncontroller.customertimelinemail);
	router.post(config.api_version+'openforcontrolstatus', Croncontroller.openforcontrolstatus);
	router.post(config.api_version+'issuenow_controlstatus', Issuenowcroncontroller.issuenow_controlstatus);
	router.post(config.api_version+'soc_issuenowtest_controlstatus', Issuenowcroncontroller.soc_issuenowtest_controlstatus);
	
	router.post(config.api_version+'soc_issuenow_controlstatus', Issuenowcroncontroller.soc_issuenow_controlstatus);

	router.post(config.api_version+'issuenowtest_controlstatus', Issuenowcroncontroller.issuenowtest_controlstatus);
	router.post(config.api_version+'cmissuenow_controlstatus', Issuenowcroncontroller.cmissuenow_controlstatus);
	router.post(config.api_version+'policiesissuenow_controlstatus', Issuenowcroncontroller.policiesissuenow_controlstatus);
	router.post(config.api_version+'policiestestissuenow_controlstatus', Issuenowcroncontroller.policiestestissuenow_controlstatus);
	router.post(config.api_version+'clauseissuenow_controlstatus', Issuenowcroncontroller.clauseissuenow_controlstatus);
	router.post(config.api_version+'clausetestissuenow_controlstatus', Issuenowcroncontroller.clausetestissuenow_controlstatus);
	router.post(config.api_version+'deletelogindetails', Croncontroller.deletelogindetails);
	router.post(config.api_version+'internalauditfollowupmail', Croncontroller.internalauditfollowupmail);
	router.post(config.api_version+'externalauditfollowupmail', Croncontroller.externalauditfollowupmail);
	router.post(config.api_version+'compliancefollowupmail', Croncontroller.compliancefollowupmail);
	router.post(config.api_version+'flipbackscore', Croncontroller.flipbackscore);
	router.post(config.api_version+'riskreviewemail', Croncontroller.riskreviewemail);
	router.post(config.api_version+'linkwithermcronemail', Croncontroller.linkwithermcronemail);
	router.post(config.api_version+'customerlinkwitherm', Croncontroller.customerlinkwitherm);
	router.post(config.api_version+'incidentlinkwitherm', Croncontroller.incidentlinkwitherm);
	router.post(config.api_version+'externallinkwitherm', Croncontroller.externallinkwitherm);
	router.post(config.api_version+'compliance_non_conformitieslinkwitherm', Croncontroller.compliance_non_conformitieslinkwitherm);
	router.post(config.api_version+'gdprincidentlinkwitherm', Croncontroller.gdprincidentlinkwitherm);
	router.post(config.api_version+'liveemail', Croncontroller.liveemail);
	router.post(config.api_version+'compliance_non_conformitiestimelinemail', Croncontroller.compliance_non_conformitiestimelinemail);
	router.post(config.api_version+'createadmin', User.createuser);
	router.post(config.api_version+'createuserfrompage', User.createuserfrompage);
	router.post(config.api_version+'addorguser', User.addorguser);
	router.post(config.api_version+'deleteorguser', User.deleteorguser);
	router.get(config.api_version+'organisationlist',isUser, User.organisationlist);
	router.post(config.api_version+'listusers/:page_no',isUser,User.listusers);
	router.post(config.api_version+'listorgusers/:page_no',isUser,User.listorgusers);
	router.post(config.api_version+'accessattempts/:page_no',isUser,User.accessattempts);
	router.post(config.api_version+'loggindetails',isUser,User.loggindetails);
	router.put(config.api_version+'updateuser/:id',isUser, User.updateuser);
	router.delete(config.api_version+'deleteuser/:id', isUser,User.deleteuser);
	router.post(config.api_version+'deletepopupuser', isUser,User.deletepopupuser);
	router.post(config.api_version+'usernamechecking', isUser,User.usernamechecking);
	router.post(config.api_version+'emailchecking', isUser,User.emailchecking);
	router.post(config.api_version+'passwordchecking', isUser,User.passwordchecking);
	router.post(config.api_version+'updatepassword', isUser,User.updatepassword);
	router.post(config.api_version+'roleofuser', isUser,User.roleofuser);
	router.post(config.api_version+'helpdesk_submit', User.helpdesk_submit);
	/***listingtrackdetails***/
	router.post(config.api_version+'listtrackdetails',isUser, User.listtrackdetails);
	router.post(config.api_version+'proposedriskdetails',isUser, User.proposedriskdetails);
	router.post(config.api_version+'listcalendertreatmentrisk', isUser, User.listcalendertreatmentrisk);
	router.post(config.api_version+'listcalendercontrols', isUser, User.listcalendercontrols);
	router.post(config.api_version+'testlistcalendercontrols', isUser, User.testlistcalendercontrols);

	router.post(config.api_version+'soclistcalendercontrols', isUser, User.soclistcalendercontrols);
	router.post(config.api_version+'soctestlistcalendercontrols', isUser, User.soctestlistcalendercontrols);

	router.post(config.api_version+'listcalenderriskdetails', isUser, User.listcalenderriskdetails);
	router.post(config.api_version+'listcalenderquery', isUser, User.listcalenderquery);
	router.post(config.api_version+'controls_proposed', isUser, User.controls_proposed);
	router.post(config.api_version+'linktoerm_details', isUser, User.linktoerm_details);
	router.post(config.api_version+'newriskadded_details', isUser, User.newriskadded_details);
	router.post(config.api_version+'approved_controls_details', isUser, User.approved_controls_details);
	router.post(config.api_version+'notification_count', isUser, User.notification_count);
	router.post(config.api_version+'get_orgdetailsbyuser',User.get_orgdetailsbyuser);
	router.post(config.api_version+'cmlistcalenderquery', isUser, cm_calenderController.cmlistcalenderquery);
	router.post(config.api_version+'cmlinktoerm_details', isUser, cm_calenderController.cmlinktoerm_details);
	router.post(config.api_version+'cmlistcalendertreatmentrisk', isUser, cm_calenderController.cmlistcalendertreatmentrisk);
	router.post(config.api_version+'cmlistcalendercontrols', isUser, cm_calenderController.cmlistcalendercontrols);
	router.post(config.api_version+'cmtestlistcalendercontrols', isUser, cm_calenderController.cmtestlistcalendercontrols);
	router.post(config.api_version+'cmlistcalenderriskdetails', isUser, cm_calenderController.cmlistcalenderriskdetails);
	router.post(config.api_version+'tasklistcalendercontrols', isUser, cm_calenderController.tasklistcalendercontrols);
	router.post(config.api_version+'cmlistcalenderpolicies', isUser, cm_calenderController.cmlistcalenderpolicies);
	router.post(config.api_version+'cm_notificationcount', isUser, cm_calenderController.cm_notificationcount);
	//EmailTemplate
    router.post(config.api_version+'addemailtemplate',isUser, EmailTemplate.addemailtemplate);
	router.post(config.api_version+'gettemplate',isUser, EmailTemplate.gettemplate);
	router.post(config.api_version+'gettemp',isUser, EmailTemplate.gettemp);
	router.post(config.api_version+'updatemail',isUser, EmailTemplate.updatemail);
	router.delete(config.api_version+'deletemail/:id',isUser, EmailTemplate.deletemail);
	router.post(config.api_version+'identifierchecking', isUser,EmailTemplate.identifierchecking);
	router.post(config.api_version+'listemailtemp/:page_no',isUser, EmailTemplate.listemailtemp);
	//Objective
	router.post(config.api_version+'addobjective',isUser, Category.addobjective);
	router.post(config.api_version+'listobjective/:page_no',isUser,Category.listobjective);
	router.put(config.api_version+'updateobjective/:id', isUser,Category.updateobjective);
	router.delete(config.api_version+'deleteobjective/:id', isUser,Category.deleteobjective);
	router.get(config.api_version+'updatelist/:id',isUser, Category.updatelist);
	//category
	router.post(config.api_version+'addcategory',isUser, Category.addcategory);
	router.get(config.api_version+'updatecategorylist/:id',isUser, Category.updatecategorylist);
	router.put(config.api_version+'updatecategory/:id', isUser,Category.updatecategory);
	router.delete(config.api_version+'deletecategory/:id', isUser,Category.deletecategory);
	router.post(config.api_version+'listcategory/:page_no',isUser,Category.listcategory);
	//Country
	router.post(config.api_version+'addcountry',isUser, Country.addcountry);
	router.post(config.api_version+'listcountry/:page_no',isUser, Category.listcountry);
	router.get(config.api_version+'listallcountries',isUser, Country.listAllCountries);
	router.put(config.api_version+'updatecountry/:id',isUser, Country.updatecountry);
	router.delete(config.api_version+'deletecountry/:id',isUser, Category.deletecountry);
	//Organisation
	router.get(config.api_version+'updateappetite_rangelist/:id',isUser, Organisation.updateappetite_rangelist);
	router.post(config.api_version+'listmappingelements', isUser,isUser, Organisation.listmappingelements);
	router.get(config.api_version+'count',isUser, Organisation.count);
	router.get(config.api_version+'countmapelements/:id',isUser, Organisation.countmappelem);
	router.get(config.api_version+'listdescriptions/:id',isUser, Organisation.listdescriptions);
	router.post(config.api_version+'addorganisation',isUser, Organisation.addorganisation);
	router.post(config.api_version+'saveriskimpacttable',isUser, Organisation.saveriskimpacttable);
	router.post(config.api_version+'saveinternal_table',isUser, Organisation.saveinternal_table);
	router.post(config.api_version+'heatmapcolorcodetable',isUser, Organisation.heatmapcolorcodetable);
	router.post(config.api_version+'appetite_rangetable',isUser, Organisation.appetite_rangetable);
	router.post(config.api_version+'orgrangeselect',isUser, Organisation.orgrangeselect);
	router.post(config.api_version+'licensetable',isUser, Organisation.licensetable);
	router.post(config.api_version+'addmapelem',isUser, Organisation.addmapelem);
	router.post(config.api_version+'listorganisation/:page_no', isUser,Organisation.listorganisation);
	router.delete(config.api_version+'deleteorganisation/:id',isUser, Organisation.deleteorganisation);
	router.delete(config.api_version+'deleterole/:id',isUser, Organisation.deleterole);
	
	router.get(config.api_version+'selectupdateorg/:id',isUser, Organisation.selectupdateorg);
	router.get(config.api_version+'getcheckboxermmodule/:id',isUser, Organisation.getcheckboxermmodule);
	router.get(config.api_version+'mapdetails/:id',isUser, Organisation.mapdetails);
	router.put(config.api_version+'updateorganisation/:id', isUser, Organisation.updateorganisation);
	router.put(config.api_version+'updatemapelem',isUser, Organisation.updatemapelem);
	router.get(config.api_version+'listallorgcategories',isUser, Organisation.listAllCategories);
	router.post(config.api_version+'checkMapElements',isUser, Organisation.checkMapElements);
	router.post(config.api_version+'controlautofill/:id', isUser, Organisation.controlautofill);
	router.get(config.api_version+'getorgbyid/:id', isUser, Organisation.getorgbyid);
	router.post(config.api_version+'getregulatorydetails',isUser, Organisation.getregulatorydetails);
	router.post(config.api_version+'getpolicydetails',isUser, Organisation.getpolicydetails);
	router.post(config.api_version+'getcm_documentrepositorydetails',isUser, Organisation.getcm_documentrepositorydetails);
	router.post(config.api_version+'getiso_documentrepositorydetails',isUser, Organisation.getiso_documentrepositorydetails);
	router.post(config.api_version+'footerdetails', isUser, Organisation.footerdetails);
	router.post(config.api_version+'checkBeforeDeletemrisktrackerMp',isUser,
		Organisation.checkBeforeDeletemrisktrackerMp);
	router.post(config.api_version+'organisationuserdata', isUser, Organisation.organisationuserdata);
	router.post(config.api_version+'manageorganisationuserdata', isUser, Organisation.manageorganisationuserdata);
	router.get(config.api_version+'organisationuserRecord', Organisation.organisationuserRecord);
	router.get(config.api_version+'manageorganisationuserRecord', Organisation.manageorganisationuserRecord);
	router.post(config.api_version+'filedetails', Organisation.filedetails);
	router.post(config.api_version+'documenthistory', isUser, Organisation.documenthistory);
	router.post(config.api_version+'bcmdocumenthistory', isUser, Organisation.bcmdocumenthistory);
	router.post(config.api_version+'savebcmimplementation', isUser, Organisation.savebcmimplementation);
	router.post(config.api_version+'saveimplementationFile', isUser, Organisation.saveimplementationFile);
	router.post(config.api_version+'getimplementationfiles', isUser, Organisation.getimplementationfiles);
	router.post(config.api_version+'bcm_implementationsave', isUser, Organisation.bcm_implementationsave);
	router.post(config.api_version+'deletebcmimplementation', isUser, Organisation.deletebcmimplementation);
	router.post(config.api_version+'deleteimplementationFile', isUser, Organisation.deleteimplementationFile);
	router.post(config.api_version+'admin_org_details_byid', isUser, Organisation.admin_org_details_byid);
	router.post(config.api_version+'savecommon_settings', isUser, Organisation.savecommon_settings);
	router.post(config.api_version+'savegeneralsettings', isUser, Organisation.savegeneralsettings);
	//bdo risk page
	router.post(config.api_version+'addbdorisk',isUser, Bdorisk.addbdorisk);
	router.post(config.api_version+'listrisk/:page_no',isUser, Bdorisk.listrisk);
	router.put(config.api_version+'updatebdorisk/:id',isUser, Bdorisk.updatebdorisk);
	router.delete(config.api_version+'deleterisk/:id',isUser, Bdorisk.deleterisk);
	router.get(config.api_version+'objectives',isUser, Objective.objectives);
	router.get(config.api_version+'bdoupdatelist/:id',isUser, Bdorisk.bdoupdatelist);
	router.post(config.api_version+'modulecoloums', isUser, Bdorisk.modulecoloums);
	router.post(config.api_version+'insertcoloums', isUser, Bdorisk.insertcoloums);
	router.post(config.api_version+'addbdoasset',isUser, Bdoasset.addbdoasset);
	router.post(config.api_version+'listassets/:page_no',isUser, Bdorisk.listassets);
	router.get(config.api_version+'bdoupdateasset/:id',isUser, Bdoasset.bdoupdateasset);
	router.post(config.api_version+'getassettyte',isUser, Bdoasset.getassettyte);
	router.post(config.api_version+'getassetCategory',isUser, Bdoasset.getassetCategory);
	router.post(config.api_version+'getassetOwner',isUser, Bdoasset.getassetOwner);
	router.put(config.api_version+'updatebdoasset/:id',isUser, Bdoasset.updatebdoasset);
	router.delete(config.api_version+'deleteasset/:id',isUser, Bdorisk.deleteasset);
    //bdo control page
	router.post(config.api_version+'bdocontrollist/:page_no',isUser, Bdorisk.bdocontrollist);
	router.post(config.api_version+'addbdocontrol',isUser, Bdocontrol.addbdocontrol);
	router.put(config.api_version+'updatebdocontrol/:id',isUser, Bdocontrol.updatebdocontrol);
	router.delete(config.api_version+'deletecontrol/:id',isUser, Bdorisk.deletecontrol);
	router.get(config.api_version+'bdoupdatecontrollist/:id',isUser, Bdocontrol.bdoupdatelist);
	//adding risk and control for each organisation 
	router.get(config.api_version+'selectallrisks', isUser, Organisationrisk.selectallrisks);
	router.post(config.api_version+'allorgrisks/:page_no', isUser, Organisationrisk.allorgrisks);
	router.post(config.api_version+'assessmentchecking_afteradding', isUser, Organisationrisk.assessmentchecking_afteradding);
	router.post(config.api_version+'archived_risks_list/:page_no', isUser, Organisationrisk.archived_risks_list);
	router.post(config.api_version+'archived_controls_list/:page_no', isUser,
		Archived_risks_controls.archived_controls_list);
	router.post(config.api_version+'rejectedallorgrisks/:page_no', isUser, Organisationrisk.rejectedallorgrisks);
	router.post(config.api_version+'allorgclause/:page_no', isUser, Organisationclause.allorgclause);
	router.post(config.api_version+'deleteorgclosure', isUser, Organisationrisk.deleteorgclosure);
	router.post(config.api_version+'orgclausedetails',isUser, Organisationclause.orgclausedetails);
	router.post(config.api_version+'cmmodulecontrols',isUser, Organisationclause.cmmodulecontrols);
	router.post(config.api_version+'cmmappingelem',isUser, Organisationclause.cmmappingelem);
	router.post(config.api_version+'saveclausedetails',isUser, Organisationclause.saveclausedetails);
	router.post(config.api_version+'cmdeleteresponse',isUser, Controlassessment.cmdeleteresponse);
	router.post(config.api_version+'cmadd_review_answer',isUser, Organisationclause.cmadd_review_answer);
	router.post(config.api_version+'allorgclauseids',isUser, Overview.allorgclauseids);
	router.post(config.api_version+'cmtestadd_review_answer',isUser, Controlassessment.cmtestadd_review_answer);
	router.post(config.api_version+'cmupdatecomment',isUser, Organisationclause.cmupdatecomment); 
	router.post(config.api_version+'clauselibraryfilterdetails', isUser, Organisationclause.clauselibraryfilterdetails);
	router.post(config.api_version+'getclauselibraryfilter', isUser, Organisationclause.getclauselibraryfilter);
	router.post(config.api_version+'compliancetype', isUser, Organisationclause.compliancetype);
	router.post(config.api_version+'selectcompliancetype', isUser, Organisationclause.selectcompliancetype);
	router.post(config.api_version+'selectcompliancedetail', isUser, Organisationclause.selectcompliancedetail);
	router.post(config.api_version+'subprocess', isUser, Organisationclause.subprocess);
	router.post(config.api_version+'getdrfile', isUser, Organisationclause.getdrfile);
	router.post(config.api_version+'policies_mapping', isUser, Organisationclause.policies_mapping);
	router.post(config.api_version+'clause_policies_mapping', isUser, Organisationclause.clause_policies_mapping);
	router.post(config.api_version+'cmassessmentcontrolfailedstatus',isUser, Organisationclause.cmassessmentcontrolfailedstatus);
	router.post(config.api_version+'clausecategories', isUser, Organisationclause.clausecategories);
	router.post(config.api_version+'cmdeleteanswer', isUser, Organisationclause.cmdeleteanswer);
	router.post(config.api_version+'cmtestdeleteanswer', isUser, Controlassessmentclause.cmtestdeleteanswer);
	router.post(config.api_version+'cmuploadtreatment',isUser, cmuploadtreatment.single('file'), function(req,res,next){
		Cmclause.cmuploadtreatment(req,res); 
	});
	router.post(config.api_version+'selectoverall', isUser, Organisationclause.selectoverall);
	router.post(config.api_version+'cmcontrolassessmentsummaryfilter', isUser, Organisationclause.cmcontrolassessmentsummaryfilter);
	router.post(config.api_version+'cmquerystatus', isUser, Organisationclause.cmquerystatus);
	router.post(config.api_version+'cmadd_query',isUser, Organisationclause.cmadd_query);
	router.post(config.api_version+'cmlist_query',isUser, Organisationclause.cmlist_query);
	router.post(config.api_version+'cmquery_answer',isUser, cmuploadquery.single('file'), function(req,res,next){
		Organisationclause.cmquery_answer(req,res);
		
	});
	router.post(config.api_version+'cmgetactiondetails', isUser, Cmclause.cmgetactiondetails);
	router.post(config.api_version+'cmvalidatedetails',isUser, Cmclause.cmvalidatedetails);
	router.post(config.api_version+'cmsavetreatmentstatus', isUser, Cmclause.cmsavetreatmentstatus);
	router.post(config.api_version+'cmsaveactiondetails', isUser, Cmclause.cmsaveactiondetails);
	router.post(config.api_version+'allactiondetails', isUser, Cmclause.allactiondetails);
	router.post(config.api_version+'getmanageriskid', isUser, Cmclause.getmanageriskid);
	router.post(config.api_version+'trackerassessmentfilterdetails', isUser, Cmclause.trackerassessmentfilterdetails);
	router.post(config.api_version+'trackergetAssessmentFilter', isUser, Cmclause.trackergetAssessmentFilter);
	router.post(config.api_version+'deleteremedialaction', isUser, Cmclause.deleteremedialaction);
	router.post(config.api_version+'getthemedetails', isUser, Organisationclause.getthemedetails);
	router.post(config.api_version+'healthandsafetyclauses', isUser, Healthandsafety.healthandsafetyclauses);
	router.post(config.api_version+'healthandsafetypolicies', isUser, Healthandsafety.healthandsafetypolicies);
	router.post(config.api_version+'overallactiochart', isUser, Healthandsafety.overallactiochart);
	router.post(config.api_version+'healthandsafetyactiondetails', isUser, Healthandsafety.healthandsafetyactiondetails);
	router.post(config.api_version+'action_statusdetails', isUser, Healthandsafety.action_statusdetails);
	router.post(config.api_version+'mytaskdetails', isUser, Mytask.mytaskdetails);
	router.post(config.api_version+'mytaskdetailspolicies', isUser, Mytask.mytaskdetailspolicies);
	router.post(config.api_version+'manageclausemappingelmdetails',isUser, Controlassessmentclause.manageclausemappingelmdetails);
	router.post(config.api_version+'clause_controls_details',isUser, Controlassessmentclause.clause_controls_details);
	router.post(config.api_version+'cmupdateorgcontroldetails',isUser, Organisationcontrol.cmupdateorgcontroldetails);
	router.post(config.api_version+'cmselectallcontrolassessment',isUser, Controlassessmentclause.cmselectallcontrolassessment);
	router.post(config.api_version+'cmissuenow',isUser, Controlassessmentclause.cmissuenow);
	router.post(config.api_version+'cmupdatecontrollist',isUser, Organisationcontrol.cmupdatecontrollist);
	router.post(config.api_version+'cmansweredornot',isUser, Controlassessmentclause.cmansweredornot);
	router.post(config.api_version+'cmresponsedetails',isUser, Controlassessmentclause.cmresponsedetails);
	router.post(config.api_version+'ermtestaddscheduledanswer',isUser, Controlassessment.ermtestaddscheduledanswer);
	router.post(config.api_version+'cmaddcontrolassessment',isUser, Controlassessmentclause.cmaddcontrolassessment);
	router.post(config.api_version+'cmstartdate_revision',isUser, Controlassessment.cmstartdate_revision);
	router.post(config.api_version+'cmaddschedule',isUser, Controlassessmentclause.cmaddschedule);
	router.post(config.api_version+'cmaddanswerfile',isUser, cmupload1.single('file'), function(req,res,next){
		Controlassessment.cmupdateanswerfilepath(req,res);
	});
	router.post(config.api_version+'battleboxfile',isUser, cmuploadbattlebox.single('file'), function(req,res,next){
		Controlassessment.battleboxfilepath(req,res);
	});
	router.post(config.api_version+'cmdeletequestion',isUser, Controlassessmentclause.cmdeletequestion);
		router.post(config.api_version+'testcmdeletequestion',isUser, Controlassessmentclause.testcmdeletequestion);
	router.post(config.api_version+'cmcontroldata', isUser, Controlassessmentclause.cmcontroldata);
	router.post(config.api_version+'cmcontrolrating', isUser, Controlassessmentclause.cmcontrolfailedstatus);
	router.post(config.api_version+'cmcontrolratingtest', isUser, Controlassessmentclause.cmcontrolratingtest);
	router.post(config.api_version+'addpoliciesassessment', isUser, Controlassessmentclause.addpoliciesassessment);
	router.post(config.api_version+'selectallpoliciesassessment',isUser, Controlassessmentclause.selectallpoliciesassessment);
	router.post(config.api_version+'policiesdeletequestion',isUser, Controlassessmentclause.policiesdeletequestion);
	router.post(config.api_version+'policiesstartdate_revision',isUser, Controlassessment.policiesstartdate_revision);
	router.post(config.api_version+'policiesansweredornot',isUser, Controlassessmentclause.policiesansweredornot);
	router.post(config.api_version+'policyresponsedetails',isUser, Controlassessmentclause.policyresponsedetails);
	router.post(config.api_version+'policiesissuenow',isUser, Controlassessmentclause.policiesissuenow);
	router.post(config.api_version+'policyaddschedule',isUser, Controlassessmentclause.policyaddschedule);
	router.post(config.api_version+'policiesresponsedetails',isUser, Controlassessmentclause.policiesresponsedetails);
	router.post(config.api_version+'policiesadd_review_answer',isUser, Organisationclause.policiesadd_review_answer);
	router.post(config.api_version+'policiesupdatecomment',isUser, Organisationclause.policiesupdatecomment);
	router.post(config.api_version+'policiesdeleteanswer',isUser, Controlassessmentclause.policiesdeleteanswer);
	router.post(config.api_version+'bdoallorgrisks/:page_no', isUser, Organisationrisk.bdoallorgrisks);
	router.post(config.api_version+'bdoallorgassets/:page_no', isUser, Organisationrisk.bdoallorgassets);
	router.post(config.api_version+'bdoallorgclause/:page_no', isUser, Organisationrisk.bdoallorgclause);
	router.post(config.api_version+'recommendedaction', isUser, Organisationrisk.recommendedaction);
	router.post(config.api_version+'allorgriskswithoutpage', isUser, Organisationrisk.allorgriskswithoutpage);
	router.post(config.api_version+'deleteorgrisk', isUser, Organisationrisk.deleteorgrisk);
	router.post(config.api_version+'deleteorgasset', isUser, Organisationrisk.deleteorgasset);
	router.post(config.api_version+'deleteorgclause', isUser, Organisationrisk.deleteorgclause);
	router.post(config.api_version+'addnewdriver',isUser, Organisationrisk.addnewdriver);
	router.post(config.api_version+'addnewconseq',isUser, Organisationrisk.addnewconseq);
	router.post(config.api_version+'deleteconsequences',isUser, Organisationrisk.deleteconsequences);
	router.post(config.api_version+'deletereactive',isUser, Controlassessment.deletereactive);
	router.post(config.api_version+'checkcontrol',isUser, Organisationrisk.checkcontrol);
	router.post(config.api_version+'reject_control',isUser, Organisationrisk.reject_control);
	router.post(config.api_version+'clearfilter',isUser, Organisationrisk.clearfilter);
	router.post(config.api_version+'addreactivecontrol',isUser, Organisationrisk.addreactivecontrol);
	router.post(config.api_version+'checkproactivecontrol',isUser, Organisationrisk.checkproactivecontrol);
	router.post(config.api_version+'addproactivecontrol',isUser, Organisationrisk.addproactivecontrol);
	router.post(config.api_version+'getorgriskdetails', isUser, Organisationrisk.getorgriskdetails);
	router.post(config.api_version+'addorgrisk',isUser, Organisationrisk.addorgrisk);
	router.post(config.api_version+'insertrisktoorganisation', isUser, Organisationrisk.insertrisktoorganisation);
	router.post(config.api_version+'insertassettoorganisation', isUser, Organisationrisk.insertassettoorganisation);
	router.post(config.api_version+'insertclausetoorganisation', isUser, Organisationrisk.insertclausetoorganisation);
	router.post(config.api_version+'previous_risk_review_scores', isUser, Organisationrisk.previous_risk_review_scores);
	router.post(config.api_version+'selectallcontrols', isUser, Organisationrisk.selectallcontrols);
	router.post(config.api_version+'selectallProactivecontrols', isUser, Organisationrisk.selectallProactivecontrols);
    router.post(config.api_version+'orgcontrols', isUser, Organisationcontrol.orgcontrols);
	router.post(config.api_version+'allorgcontrols', isUser, Organisationcontrol.allorgcontrols);
	router.post(config.api_version+'deleteorgcontrol', isUser, Organisationrisk.deleteorgcontrol);
	router.post(config.api_version+'addorgcontrol',isUser, Organisationcontrol.addorgcontrol);
	router.put(config.api_version+'updateorgcontrol/:id',isUser, Organisationcontrol.updateorgcontrol);
	router.post(config.api_version+'validate_control',isUser, Organisationcontrol.validate_control);
	router.post(config.api_version+'allorgcontrolswithpagination/:page_no', isUser,
		Organisationcontrol.allorgcontrolswithpagination);
	router.post(config.api_version+'allcomplianceorgcontrols/:page_no', isUser,
		Organisationcontrol.allcomplianceorgcontrols);
	router.post(config.api_version+'ccmodifycontrols',isUser, CCorganisationcontrol.ccmodifycontrols);
	router.post(config.api_version+'ccdeleteorgcontrol', isUser, Organisationrisk.ccdeleteorgcontrol);
	router.post(config.api_version+'ccaddorgcontrol',isUser, CCorganisationcontrol.ccaddorgcontrol);
	router.put(config.api_version+'ccupdateorgcontrol/:id',isUser, Organisationcontrol.ccupdateorgcontrol);
	router.post(config.api_version+'modifycontroldetails',isUser, Organisationcontrol.modifycontroldetails);
	router.post(config.api_version+'actiondetails',isUser, Controlassessment.actiondetails);
	router.post(config.api_version+'report_actiondetails',isUser, Controlassessment.report_actiondetails);
	router.post(config.api_version+'saveactiondetails',isUser, Controlassessment.saveactiondetails);
	router.post(config.api_version+'updatecomment',isUser, Controlassessment.updatecomment);
	router.post(config.api_version+'validatedetails',isUser, Controlassessment.validatedetails);
	//governance page
	router.post(config.api_version+'getriskrelateddetails', isUser, Myrisk.getriskrelateddetails);
	router.post(config.api_version+'boardobj', isUser, Myrisk.boardobj);
	router.post(config.api_version+'riskboardobj', isUser, Myrisk.riskboardobj);
	router.post(config.api_version+'dashboardgetfilterheatmap', isUser, Myrisk.dashboardgetfilterheatmap);
	router.post(config.api_version+'risksmappingelem', isUser, Myrisk.risksmappingelem);
	router.post(config.api_version+'selectmappingelem', isUser, Governance.selectmappingelem);
	router.post(config.api_version+'selectdetails', isUser, Governance.selectdetails);
	router.post(config.api_version+'Orgcontrolobjectives', isUser, Myrisk.Orgcontrolobjectives);
	router.post(config.api_version+'cm_Orgcontrolobjectives', isUser, Myrisk.cm_Orgcontrolobjectives);
	//This is for getting risk for indivisual organisation
	router.post(config.api_version+'myrisks/:id', isUser, Myrisk.myrisks);
	router.post(config.api_version+'addmanagerisk',isUser, Myrisk.addmanagerisk);
	router.post(config.api_version+'addKeyRiskIndicator',isUser, Myrisk.addKeyRiskIndicator);
	router.post(config.api_version+'addComplaintCategoryReviewer',isUser, Myrisk.addComplaintCategoryReviewer);
	router.post(config.api_version+'acceptriskreviewdetails',isUser, Myrisk.acceptriskreviewdetails);
	router.post(config.api_version+'listmanagerisk/:page_no', isUser, Myrisk.listmanagerisk);
	router.post(config.api_version+'selectboxlist', isUser, Myrisk.selectboxlist);
	router.post(config.api_version+'getcontrolsofmanagerisk/:id', isUser, Myrisk.getcontrolsofmanagerisk);
	router.delete(config.api_version+'deletemanagerisk/:id', isUser, Myrisk.deletemanagerisk);
	router.post(config.api_version+'getreporttitle_ia', isUser, Internalaudit.getreporttitle_ia);
	router.post(config.api_version+'assessmentfilterdetails', isUser, Controlassessment.assessmentfilterdetails);
	router.post(config.api_version+'getAssessmentFilter', isUser, Controlassessment.getAssessmentFilter);
    router.post(config.api_version+'getcontrolsofupdate/:id', isUser, Myrisk.getcontrolsofupdate);
	router.post(config.api_version+'selectriskreviewdetails/:id', isUser, Myrisk.selectriskreviewdetails);
    router.post(config.api_version+'getproposedupdate', isUser, Myrisk.getproposedupdate);
	router.post(config.api_version+'assessmentdetails/:id', isUser, Myrisk.assessmentdetails);

	//autofill
	router.post(config.api_version+'riskautofill/:id', isUser, Myrisk.riskautofill);
	router.post(config.api_version+'fullriskautofill/:id', isUser, Organisation.riskautofill);
	router.post(config.api_version+'assetautofill/:id', isUser, Organisation.assetautofill);
	router.post(config.api_version+'clauseautofill/:id', isUser, Organisation.clauseautofill);
	router.post(config.api_version+'addsurvey', isUser, Organisation.addsurvey);
	router.post(config.api_version+'surveyresponsedetails', isUser, Organisation.surveyresponsedetails);
	router.post(config.api_version+'addregulations', isUser, Organisation.addregulations);
	router.post(config.api_version+'deleteregulations', isUser, Organisation.deleteregulations);
	router.post(config.api_version+'deletesurveyrating', isUser, Organisation.deletesurveyrating);
	router.post(config.api_version+'surveyall_results', isUser, Organisation.surveyall_results);
	
	//standards
	router.post(config.api_version+'liststandards/:page_no',isUser, Standards.liststandards);
	router.post(config.api_version+'addstandards',isUser, Standards.addstandards);
	router.post(config.api_version+'deletestandard', isUser, Standards.deletestandard);
	router.put(config.api_version+'updatestandards/:id', isUser, Standards.updatestandards);
	router.post(config.api_version+'listallitems/:page_no',isUser, Standards.listallitems);
	var avatarUploadHandler = new AvatarUploadHandler();
	router.post(config.api_version+'upload-image-signature', [isUser, 
		checkRequiredFields(['bucket_name', 'file_name', 'mime_type'])],avatarUploadHandler.imageUploadSignature); 
	router.post(config.api_version+'updatecontrollist',isUser, Organisationcontrol.updatecontrollist);
	router.post(config.api_version+'updateorgcontroldetails',isUser, Organisationcontrol.updateorgcontroldetails);
	//control assessment
	router.post(config.api_version+'addcontrolassessment',isUser, Controlassessment.addcontrolassessment);
	router.post(config.api_version+'addschedule',isUser, Controlassessment.addschedule);
	router.post(config.api_version+'selectallcontrolassessment',isUser, Controlassessment.selectallcontrolassessment);
	router.post(config.api_version+'scheduledanswerspending',isUser, Controlassessment.scheduledanswerspending);
	router.post(config.api_version+'scheduledanswerspendingtest',isUser, Controlassessment.scheduledanswerspendingtest);
	router.post(config.api_version+'issuenow',isUser, Controlassessment.issuenow);
	router.post(config.api_version+'querystatus',isUser, Controlassessment.querystatus);
	router.post(config.api_version+'responsedetails',isUser, Controlassessment.responsedetails);
	router.post(config.api_version+'answeredornot',isUser, Controlassessment.answeredornot);
	router.post(config.api_version+'scoreevaluationdetails',isUser, Controlassessment.scoreevaluationdetails);
	router.post(config.api_version+'uploadfile',isUser, Organisation.uploadfile);
	router.post(config.api_version+'gdprpolicyuploadfile',isUser, Organisation.gdprpolicyuploadfile);
	router.post(config.api_version+'deletequestion',isUser, Controlassessment.deletequestion);
	router.post(config.api_version+'deleteresponse',isUser, Controlassessment.deleteresponse);
	router.post(config.api_version+'saveopportunity',isUser, Opportunity.saveopportunity);
	router.post(config.api_version+'getopportunities',isUser, Standards.getopportunities);
	router.post(config.api_version+'linkwithrisk',isUser, Opportunity.linkwithrisk);
	router.post(config.api_version+'addopportunitydetails',isUser, Opportunity.addopportunitydetails);
	router.post(config.api_version+'addactiondetails',isUser, Opportunity.addactiondetails);
	router.post(config.api_version+'fileUpload',isUser, upload.single('file'), function(req,res,next){
		Organisation.updatefilepath(req,res);
	});
	router.post(config.api_version+'fileUploadlogo',isUser, Uploadlogo.single('file'), function(req,res,next){
		Organisation.updatelogofilepath(req,res);
	});
	router.post(config.api_version+'fileUploadbcm',isUser, Uploadbcm.single('file'), function(req,res,next){
		Organisation.updatebcmfilepath(req,res);	
	});
	router.post(config.api_version+'fileUploadgdpr',isUser, Uploadgdpr.single('file'), function(req,res,next){
		Organisation.updategdprfilepath(req,res);	
	});
	router.post(config.api_version+'profile_fileUpload',isUser, profile_upload.single('file'), function(req,res,next){
		User.profile_fileUpload(req,res);	
	});
	router.post(config.api_version+'addanswerfile',isUser, upload1.single('file'), function(req,res,next){
		Controlassessment.updateanswerfilepath(req,res);
	});
	router.post(config.api_version+'socaddanswerfile',isUser, cmupload1.single('file'), function(req,res,next){
		Controlassessment.cmupdateanswerfilepath(req,res);
	});
	router.get(config.api_version+'retrievepdfiles',isUser,function(req,res,next){
		fs.stat("./uploads/"+req.session.user[0].organisation_id+"/"+global.filename, function(error, stat) {
		if (error) { throw error; }
			res.setHeader('Content-type', 'application/pdf');
			var readstream = fs.createReadStream("./uploads/"+req.session.user[0].organisation_id+"/"+global.filename);
			res.setHeader("Content-Length",stat.size);
			readstream.pipe(res);
		});
	});
	router.post(config.api_version+'riskreviewfrequencyemail', Riskreviewcroncontroller.riskreviewfrequencyemail);
	router.post(config.api_version+'riskreviewstatusclearing', Riskreviewcroncontroller.riskreviewstatusclearing);
	router.post(config.api_version+'deletereport', isUser, Dashboardbuilder.deletereport);
	router.post(config.api_version+'boardhistory', isUser, Dashboardbuilder.boardhistory);
	router.post(config.api_version+'edit_users_report', isUser, Dashboardbuilder.edit_users_report);
	router.post(config.api_version+'controlfailuredetails', isUser, Dashboardbuilder.controlfailuredetails);
	router.post(config.api_version+'getreportstatus', isUser, Dashboardbuilder.getreportstatus);
	router.post(config.api_version+'selectdefaultreport', isUser, Dashboardbuilder.selectdefaultreport);
	//treatment
	router.post(config.api_version+'listtreatmentrisk/:page_no', isUser, Treatment.listtreatmentrisk);
	router.post(config.api_version+'treatmentstatus', isUser, Treatment.treatmentstatus);
	router.post(config.api_version+'listriskreviewdetails/:page_no', isUser, Treatment.listriskreviewdetails);
	router.post(config.api_version+'rtphistory', isUser, Treatment.rtphistory);
	router.post(config.api_version+'viewplandetails', isUser, Treatment.viewplandetails);
	router.post(config.api_version+'uploadtreatment',isUser, uploadtreatment.single('file'), function(req,res,next){
		Treatment.uploadtreatment(req,res);
	});
	router.post(config.api_version+'cmlisttreatmentrisk/:page_no', isUser, Treatment.cmlisttreatmentrisk);
	router.post(config.api_version+'cmtreatmentdetails', isUser, Actionlibrary.cmtreatmentdetails);
	router.post(config.api_version+'cmtreatmentstatus', isUser, Actionlibrary.cmtreatmentstatus);
	router.post(config.api_version+'cmrtphistory', isUser, Actionlibrary.cmrtphistory);
	router.post(config.api_version+'getcontroldetails', isUser, Actionlibrary.getcontroldetails);
	router.post(config.api_version+'archiveaction', isUser, Actionlibrary.archiveaction);
	router.post(config.api_version+'controlrating', isUser, Commonfile.controlfailedstatus);
	router.post(config.api_version+'controlratingtest', isUser, Commonfile.controlratingtest);
	router.post(config.api_version+'control_libary_control_status', isUser, Commonfile.control_libary_control_status);
	router.post(config.api_version+'controlstatus', isUser, Commonfile.controlstatus);
	router.post(config.api_version+'listcontrolrating', isUser, Myrisk.listcontrolrating);
	//role definition
	router.post(config.api_version+'modules', isUser, Role.modules);
	router.post(config.api_version+'tabs', isUser, Role.tabs);
	router.post(config.api_version+'saverole', isUser, Role.saverole);
	router.post(config.api_version+'listroles', isUser, Role.listroles);
	router.post(config.api_version+'listmodules', isUser, Role.listmodules);
	router.post(config.api_version+'list_roles',isUser, Role.list_roles);
	router.post(config.api_version+'updaterole', isUser, Role.updaterole);
	router.post(config.api_version+'deleterole', isUser, Role.deleterole);
	router.post(config.api_version+'moduledetails', isUser, Role.moduledetails);
	router.post(config.api_version+'moduleids', isUser, Role.moduleids);
	//dashboard
	router.post(config.api_version+'tabledetails', isUser, Dashboard.tabledetails);
	router.post(config.api_version+'riskdetails', isUser, Dashboard.riskdetails);
	router.post(config.api_version+'entityreporting', isUser, Dashboard.entityreporting);
	router.post(config.api_version+'getfilterentity', isUser, Dashboard.getfilterentity);
	router.post(config.api_version+'filterdashboard', isUser, Myrisk.filterdashboard);
	router.post(config.api_version+'gettrendscore', isUser, Dashboard.gettrendscore);
	router.post(config.api_version+'gettrendscoredashboard', isUser, Dashboard.gettrendscoredashboard);
	router.post(config.api_version+'SaveDashboardFilter', isUser, Controlassessment.SaveDashboardFilter);
	router.post(config.api_version+'getDashboardFilter', isUser, Dashboard.getDashboardFilter);
	router.post(config.api_version+'getriskdrivers', isUser, Entityreport.getriskdrivers);
	router.post(config.api_version+'getriskbydriver', isUser, Entityreport.getriskbydriver);
	router.post(config.api_version+'getriskcontrols', isUser, Entityreport.getriskcontrols);
	router.post(config.api_version+'getriskbycontrol', isUser, Entityreport.getriskbycontrol);
	router.post(config.api_version+'getfilterheatmap', isUser, Entityreport.getfilterheatmap);
	router.get(config.api_version+'downloadriskbydriver', Entityreport.downloadriskbydriver);
	router.get(config.api_version+'controldownloadpdf', Entityreport.controldownloadpdf);
	// Filter Report
	router.post(config.api_version+'organisationcolor',isUser, Filter.organisationcolor);
	router.post(config.api_version+'risk_status_tolerance',isUser, Filter.risk_status_tolerance);
	router.post(config.api_version+'downloadurl',isUser, Filter.downloadurl);
	router.get(config.api_version+'download', Filter.download);
	router.post(config.api_version+'riskdownloadurl',isUser, Filter.riskdownloadurl);
	router.get(config.api_version+'riskdownload', Filter.riskdownload);
	router.post(config.api_version+'selectControleFilter', isUser, Filter.selectControleFilter);
	router.get(config.api_version+'controldownload', Filter.controldownload);
	router.post(config.api_version+'cmdownloadurl',isUser, Cmreporting.cmdownloadurl);
	router.get(config.api_version+'cmdownload', Cmreporting.cmdownload);
	router.post(config.api_version+'updateriskdiskcription', isUser, Organisationrisk.updateriskdiskcription);
//phase2
	router.post(config.api_version+'colorcodekey', isUser, Dashboard.colorcodekey);
	router.post(config.api_version+'archiveorgrisk', isUser, Organisationrisk.archiveorgrisk);
	router.post(config.api_version+'unarchiveorgcontrols', isUser, Organisationrisk.unarchiveorgcontrols);
	router.post(config.api_version+'archiveorgcontrol', isUser, Organisationrisk.archiveorgcontrol);
	router.post(config.api_version+'archive_controlsassociatedwiththatrisk',isUser, Organisationrisk.archive_controlsassociatedwiththatrisk);
	router.post(config.api_version+'boardreport', isUser, Dashboardbuilder.boardreport);
	router.post(config.api_version+'userboardreport', isUser, Dashboardbuilder.userboardreport);
	router.post(config.api_version+'savereportdetails', isUser, Dashboardbuilder.savereportdetails);
	router.post(config.api_version+'submitcomment', isUser, Dashboardbuilder.submitcomment);
	router.post(config.api_version+'removereportdetails', isUser, Dashboardbuilder.removereportdetails);
	router.post(config.api_version+'savereport_title', isUser, Dashboardbuilder.savereport_title);
	router.post(config.api_version+'end_report', isUser, Dashboardbuilder.end_report);
	router.post(config.api_version+'getreporttitle', isUser, Dashboardbuilder.getreporttitle);
	router.post(config.api_version+'getrescentreport', isUser, Dashboardbuilder.getrescentreport);
	router.post(config.api_version+'getreportbyuserid', isUser, Dashboardbuilder.getreportbyuserid);
	router.post(config.api_version+'getreportno', isUser, Dashboardbuilder.getreportno);
	router.post(config.api_version+'getfilterdetails', isUser, Dashboardbuilder.getfilterdetails);
	router.post(config.api_version+'getrescentreportrt', isUser, Dashboardbuilder.getrescentreportrt);
	router.post(config.api_version+'getreportstatus_rt', isUser, Dashboardbuilder.getreportstatus_rt);
	router.post(config.api_version+'getreportno_rt', isUser, Dashboardbuilder.getreportno_rt);
	router.post(config.api_version+'edit_users_report_rt', isUser, Dashboardbuilder.edit_users_report_rt);
	router.post(config.api_version+'end_report_rt', isUser, Dashboardbuilder.end_report_rt);
	router.post(config.api_version+'removereportdetails_rt', isUser, Dashboardbuilder.removereportdetails_rt);
	router.post(config.api_version+'selectdefaultreport_rt', isUser, Dashboardbuilder.selectdefaultreport_rt);
	router.post(config.api_version+'deletereport_rt', isUser, Dashboardbuilder.deletereport_rt);
	router.post(config.api_version+'boardhistory_rt', isUser, Dashboardbuilder.boardhistory_rt);
	router.post(config.api_version+'boardreport_rt', isUser, Dashboardbuilder.boardreport_rt);
	router.post(config.api_version+'userboardreport_rt', isUser, Dashboardbuilder.userboardreport_rt);
	router.post(config.api_version+'getreporttitle_rt', isUser, Dashboardbuilder.getreporttitle_rt);
	router.post(config.api_version+'savereport_title_rt', isUser, Dashboardbuilder.savereport_title_rt);
	router.post(config.api_version+'testing_rt', isUser, Risktrackerboardreport.testing_rt);
	router.get(config.api_version+'readpdf_rt/:org_id/:userid', Risktrackerboardreport.readpdf_rt);
	router.post(config.api_version+'getfilterdetails_rt', isUser, Dashboardbuilder.getfilterdetails_rt);
	router.post(config.api_version+'submitcomment_rt', isUser, Dashboardbuilder.submitcomment_rt);
	router.post(config.api_version+'savereportdetails_rt', isUser, Dashboardbuilder.savereportdetails_rt);
	router.post(config.api_version+'cmgetrescentreport', isUser, Dashboardbuilder.cmgetrescentreport);
	router.post(config.api_version+'cmgetreportstatus', isUser, Dashboardbuilder.cmgetreportstatus);
	router.post(config.api_version+'cmboardreport', isUser, Dashboardbuilder.cmboardreport);
	router.post(config.api_version+'cmuserboardreport', isUser, Dashboardbuilder.cmuserboardreport);
	router.post(config.api_version+'cmgetreportno', isUser, Dashboardbuilder.cmgetreportno);
	router.post(config.api_version+'cmsavereportdetails', isUser, Dashboardbuilder.cmsavereportdetails);
	router.post(config.api_version+'cmremovereportdetails', isUser, Dashboardbuilder.cmremovereportdetails);
	router.post(config.api_version+'cmselectdefaultreport', isUser, Dashboardbuilder.cmselectdefaultreport);
	router.post(config.api_version+'cmdeletereport', isUser, Dashboardbuilder.cmdeletereport);
	router.post(config.api_version+'cmboardhistory', isUser, Dashboardbuilder.cmboardhistory);
	router.post(config.api_version+'cmgetreporttitle', isUser, Dashboardbuilder.cmgetreporttitle);
	router.post(config.api_version+'cmedit_users_report', isUser, Dashboardbuilder.cmedit_users_report);
	router.post(config.api_version+'cmend_report', isUser, Dashboardbuilder.cmend_report);
	router.post(config.api_version+'cmsavereport_title', isUser, Dashboardbuilder.cmsavereport_title);
	router.post(config.api_version+'cmtesting', isUser, Risktrackerboardreport.cmtesting);
	router.post(config.api_version+'cmsubmitcomment', isUser, Dashboardbuilder.cmsubmitcomment);
	router.post(config.api_version+'savesurveyresult', isUser, Surveys.savesurveyresult);
	router.post(config.api_version+'getregulatorydetails_byid',isUser, Surveys.getregulatorydetails_byid);
	router.post(config.api_version+'dashboardbuilder', isUser, Dashboardbuilder.dashboardbuilder);
	router.post(config.api_version+'savebuilderdetails', isUser, Dashboardbuilder.savebuilderdetails);
	router.post(config.api_version+'userdashboarddetails', isUser, Dashboardbuilder.userdashboarddetails);
	router.post(config.api_version+'Userriskevaluation', isUser, Dashboardbuilder.Userriskevaluation);
	router.post(config.api_version+'board_risk', isUser, Dashboardbuilder.board_risk);
	router.post(config.api_version+'top10risks', isUser, Dashboardbuilder.top10risks);
	router.post(config.api_version+'buildercolorcodekey', isUser, Dashboardbuilder.buildercolorcodekey);
	router.post(config.api_version+'control_assessment_piechart_status', isUser, Dashboardbuilder.control_assessment_piechart_status);
	router.post(config.api_version+'failedcontrolassessmentsperdepartment', isUser, Dashboardbuilder.failedcontrolassessmentsperdepartment);
	router.post(config.api_version+'failedcontrolassessmentsperdepartment2', isUser, Dashboardbuilder.failedcontrolassessmentsperdepartment2);
	router.post(config.api_version+'passedcontrolassessmentsperdepartment', isUser, Dashboardbuilder.passedcontrolassessmentsperdepartment);
	router.post(config.api_version+'passedcontrolassessmentsperdepartment2', isUser, Dashboardbuilder.passedcontrolassessmentsperdepartment2);
	router.post(config.api_version+'organisation_user_statistics_riskowners', isUser, Dashboardbuilder.organisation_user_statistics_riskowners);
	router.post(config.api_version+'rtp_status_piechart', isUser, Dashboardbuilder.rtp_status_piechart);
	router.post(config.api_version+'rtp_status_piechart_array', isUser, Dashboardbuilder.rtp_status_piechart_array);
	router.post(config.api_version+'department_function_statistics_chart', isUser, Dashboardbuilder.department_function_statistics_chart);
	router.post(config.api_version+'controlpiechart', isUser, Dashboardbuilder.controlpiechart);
	router.post(config.api_version+'control_id_array', isUser, Dashboardbuilder.control_id_array);
	router.post(config.api_version+'risktrend', isUser, Dashboardbuilder.risktrend);
	router.post(config.api_version+'riskdetailsbytrend', isUser, Dashboardbuilder.riskdetailsbytrend);
	router.post(config.api_version+'controldata', isUser, Controlassessment.controldata);
	router.post(config.api_version+'controlassessmentnotissued', isUser, Dashboardbuilder.controlassessmentnotissued);
	router.post(config.api_version+'removebuilderdetails', isUser, Dashboardbuilder.removebuilderdetails);
	router.post(config.api_version+'riskreviewstatus', isUser, Dashboardbuilder.riskreviewstatus);
	router.post(config.api_version+'riskreviewpopupdetails', isUser, Dashboardbuilder.riskreviewpopupdetails);
	router.post(config.api_version+'risktreatmentplanstatus', isUser, Dashboardbuilder.risktreatmentplanstatus);
	router.post(config.api_version+'treatmentdetails', isUser, Treatment.treatmentdetails);
	router.post(config.api_version+'riskflippedbacktoinherent', isUser, Dashboardbuilder.riskflippedbacktoinherent);
	router.post(config.api_version+'cmdashboardbuilder', isUser, CMdashboardbuilder.cmdashboardbuilder);
	router.post(config.api_version+'cmuserdashboarddetails', isUser, CMdashboardbuilder.cmuserdashboarddetails);
	router.post(config.api_version+'cmsavebuilderdetails', isUser, CMdashboardbuilder.cmsavebuilderdetails);
	router.post(config.api_version+'cmremovebuilderdetails', isUser, CMdashboardbuilder.cmremovebuilderdetails);
	router.post(config.api_version+'overallcontrolhealthstatus', isUser, CMdashboardbuilder.overallcontrolhealthstatus);
	router.post(config.api_version+'overallactionstatus', isUser, CMdashboardbuilder.overallactionstatus);
	router.post(config.api_version+'risklibraryfilterdetails', isUser, Controlassessment.risklibraryfilterdetails);
	router.post(config.api_version+'getrisklibraryfilter', isUser, Dashboard.getrisklibraryfilter);
	router.post(config.api_version+'controlassessmentsummaryfilter', isUser, Controlassessment.controlassessmentsummaryfilter);
	router.post(config.api_version+'controlassessmentsummary_save', isUser, Controlassessment.controlassessmentsummary_save);
	router.post(config.api_version+'getControlAssessmentSummaryFilter', isUser, Controlassessment.getControlAssessmentSummaryFilter);
	router.post(config.api_version+'riskevaluationsummary', isUser, Governance.riskevaluationsummary);
	router.post(config.api_version+'risktolerance', isUser, Governance.risktolerance);
	router.post(config.api_version+'groupriskmap', isUser, Governance.groupriskmap);
	router.post(config.api_version+'usercontrolslisting', isUser, Dashboardbuilder.usercontrolslisting);
	router.post(config.api_version+'control_assessment_breakdown_per_department', isUser, Dashboardbuilder.control_assessment_breakdown_per_department);
	router.post(config.api_version+'organisationusers', isUser, Governance.organisationusers);
	router.post(config.api_version+'addorgcontrolfromreview', isUser, Organisationcontrol.addorgcontrolfromreview);
	router.post(config.api_version+'addriskreviewreactivecontrol',isUser, Organisationrisk.addriskreviewreactivecontrol);
	router.post(config.api_version+'addriskreviewproactivecontrol',isUser,Organisationrisk.addriskreviewproactivecontrol);
	router.post(config.api_version+'selectreactivecontrolsfromreview',isUser, 
		Organisationrisk.selectreactivecontrolsfromreview);
	router.post(config.api_version+'selectProactivecontrolsfromreview',isUser,
		Organisationrisk.selectProactivecontrolsfromreview);
	router.post(config.api_version+'settings',isUser, Organisation.settings);
	router.post(config.api_version+'riskrating',isUser, Organisation.riskrating);
	router.post(config.api_version+'getroleandusers',isUser, Organisation.getroleandusers);
	router.post(config.api_version+'organisationsettings',isUser, Organisation.organisationsettings);
	router.post(config.api_version+'getrolecount',isUser, Organisation.getrolecount);
	router.post(config.api_version+'getadduserdetails',isUser, Organisation.getadduserdetails);
	router.post(config.api_version+'risktrackeroption',isUser, Organisation.risktrackeroption);
	router.post(config.api_version+'risktracker',isUser, Risktracker.risktracker);
	router.put(config.api_version+'updaterisktracker/:id', isUser, Risktracker.updaterisktracker);
	router.post(config.api_version+'addrisktracker',isUser, Risktracker.addrisktracker);
	router.post(config.api_version+'internalaudit',isUser, Risktracker.internalaudit);
	router.post(config.api_version+'addtrackerriskrating',isUser, Risktracker.addtrackerriskrating);
	router.put(config.api_version+'updatetrackerriskrating/:id', isUser, Risktracker.updatetrackerriskrating);
	router.post(config.api_version+'roledefinition', User.roledefinition);
	router.post(config.api_version+'adminlibraryaccessusers', User.adminlibraryaccessusers);
	router.post(config.api_version+'insertadminlibraryaccess', User.insertadminlibraryaccess);
	router.post(config.api_version+'userrolesbyorg/:page_no',isUser,User.userrolesbyorg);
	router.post(config.api_version+'departmentriskandcontrols', Internalaudit.departmentriskandcontrols);
	router.post(config.api_version+'linkrisksorg', Trackerelement.linkrisksorg);
	router.post(config.api_version+'trackerelements', Trackerelement.trackerelements);
	router.post(config.api_version+'confirmed_risk', Trackerelement.confirmed_risk);
	router.post(config.api_version+'confirmed_control', Trackerelement.confirmed_control);
	router.post(config.api_version+'savecontrolstatus', Trackerelement.savecontrolstatus);
	router.post(config.api_version+'schedulerisk', Trackerelement.schedulerisk);
	router.post(config.api_version+'risktrackerelements', Trackerelement.risktrackerelements);
	router.post(config.api_version+'controltrackerelements', Trackerelement.controltrackerelements);
	router.post(config.api_version+'deletelinkedrisk', Trackerelement.deletelinkedrisk);
	router.post(config.api_version+'deletelinkedcontrol', Trackerelement.deletelinkedcontrol);
	router.post(config.api_version+'link_with_erm_control', Trackerelement.link_with_erm_control);
	router.post(config.api_version+'trackerelement_filter', Trackerelement.trackerelement_filter);
	router.post(config.api_version+'trackerelementControl_filter', Trackerelement.trackerelementControl_filter);
	router.post(config.api_version+'trackerelement_clear', Trackerelement.trackerelement_clear);
	router.post(config.api_version+'gettrackerelementFilter', Trackerelement.gettrackerelementFilter);
	router.post(config.api_version+'gettrackerelementControlFilter', Trackerelement.gettrackerelementControlFilter);
	router.post(config.api_version+'saveinternalaudit',isUser, Internalaudit.saveinternalaudit);
	router.post(config.api_version+'trackerlisting',isUser, Internalaudit.trackerlisting);
	router.post(config.api_version+'gdprtrackerlisting',isUser, Remedialaction.gdprtrackerlisting);
	router.post(config.api_version+'modifyaudit',isUser, Internalaudit.modifyaudit);
	router.post(config.api_version+'deleteaudit',isUser, Internalaudit.deleteaudit);
	router.post(config.api_version+'deleteTrackerlist',isUser, Internalaudit.deleteTrackerlist);
	router.post(config.api_version+'validateinternalaudit',isUser, Internalaudit.validateinternalaudit);
	router.post(config.api_version+'saveremedialactiondetails',isUser, Internalaudit.saveremedialactiondetails);
	router.post(config.api_version+'savefollowupdetails',isUser, Internalaudit.savefollowupdetails);
	router.post(config.api_version+'remedialactiondetails',isUser, Internalaudit.remedialactiondetails);
	router.post(config.api_version+'previousremarks',isUser, Internalaudit.previousremarks);
	router.post(config.api_version+'previousstatuses',isUser, Internalaudit.previousstatuses);
	router.post(config.api_version+'close_tracker',isUser, Internalaudit.close_tracker);
	router.post(config.api_version+'testing',isUser, Dashboardbuilder.testing);
	router.post(config.api_version+'converthtmltopdf',isUser, Dashboardbuilder.converthtmltopdf);
	router.post(config.api_version+'convertcmdrhtmltopdf',isUser, Dashboardbuilder.convertcmdrhtmltopdf);
	router.post(config.api_version+'convertisodrhtmltopdf',isUser, Dashboardbuilder.convertisodrhtmltopdf);
	router.post(config.api_version+'savepolicyhtml',isUser, Dashboardbuilder.savepolicyhtml);
	router.post(config.api_version+'savecmdrpolicyhtml',isUser, Dashboardbuilder.savecmdrpolicyhtml);
	router.post(config.api_version+'saveisodrpolicyhtml',isUser, Dashboardbuilder.saveisodrpolicyhtml);
	router.get(config.api_version+'readpdf/:org_id/:userid', Internalaudit.readpdf);
	router.post(config.api_version+'savecompliance',isUser, Internalaudit.savecompliance);
	router.post(config.api_version+'modifycompliance',isUser, Internalaudit.modifycompliance);
	router.post(config.api_version+'validatecompliance_non_conformity',isUser, Compliancenonconformities.validatecompliance_non_conformity);
	router.post(config.api_version+'compliancesavefollowupdetails',isUser, Compliancenonconformities.compliancesavefollowupdetails);
	router.post(config.api_version+'compliance_remedialdetails',isUser, Compliancenonconformities.compliance_remedialdetails);
	router.post(config.api_version+'deleteimagecompliance',isUser, Compliancenonconformities.deleteimagecompliance);
	router.post(config.api_version+'compliancepreviousstatuses',isUser, Compliancenonconformities.compliancepreviousstatuses);
	router.post(config.api_version+'complianceuploadimage',isUser, complianceuploadimage.single('file'), function(req,res,next){
		Internalaudit.compliancupdateimagepath(req,res);
		
	});
	router.post(config.api_version+'phonedetails',isUser, Phonedirectory.phonedetails);
	router.post(config.api_version+'deletephonedirectory',isUser, Phonedirectory.deletephonedirectory);
	router.post(config.api_version+'nofitydetails',isUser, Phonedirectory.nofitydetails);
	router.post(config.api_version+'phonedirectorylist',isUser, Phonedirectory.phonedirectorylist);
	router.post(config.api_version+'addphonedirectory',isUser, Phonedirectory.addphonedirectory);
	router.post(config.api_version+'saveexternalaudit',isUser, Externalaudit.saveexternalaudit);
	router.post(config.api_version+'modifyexternalaudit',isUser, Externalaudit.modifyexternalaudit);
	router.post(config.api_version+'validateexternalaudit',isUser, Externalaudit.validateexternalaudit);
	router.post(config.api_version+'saveexternalactiondetails',isUser, Internalaudit.saveexternalactiondetails);
	router.post(config.api_version+'externalsavefollowupdetails',isUser, Externalaudit.externalsavefollowupdetails);
	router.post(config.api_version+'externalactiondetails',isUser, Externalaudit.externalactiondetails);
	router.post(config.api_version+'externalaudit_previousremarks',isUser, Internalaudit.externalaudit_previousremarks);
	router.post(config.api_version+'externalpreviousstatuses',isUser, Externalaudit.externalpreviousstatuses);
	router.post(config.api_version+'externaluploadimage',isUser, 
		externaluploadimage.single('file'), function(req,res,next){
			Internalaudit.external_updateimagepath(req,res);	
	});
	router.post(config.api_version+'risktrackerdashboarddetails', isUser, 
		Risktrackerdashboard.risktrackerdashboarddetails);
	router.post(config.api_version+'issue_status_per_review', isUser, 
		Risktrackerdashboard.issue_status_per_review);

	router.post(config.api_version+'popup_numberof_ia_observation', isUser, Risktrackerdashboard.popup_numberof_ia_observation);

	router.post(config.api_version+'follow_up_status_ia', isUser, Risktrackerdashboard.follow_up_status_ia);
	router.post(config.api_version+'follow_up_status_ea', isUser, Risktrackerdashboard.follow_up_status_ea);
	router.post(config.api_version+'follow_up_status_cnc', isUser, Risktrackerdashboard.follow_up_status_cnc);
	router.post(config.api_version+'follow_up_status_popup', isUser, Risktrackerdashboard.follow_up_status_popup);
	router.post(config.api_version+'saverisktrackerdashboard', isUser, Risktrackerdashboard.saverisktrackerdashboard);
	router.post(config.api_version+'removerisktrackerdetails', isUser, Risktrackerdashboard.removerisktrackerdetails);
	router.post(config.api_version+'ia_implementation_report', isUser, Risktrackerdashboard.ia_implementation_report);
	router.post(config.api_version+'cnc_implementation_report', isUser, Risktrackerdashboard.cnc_implementation_report);
	router.post(config.api_version+'report_titles', isUser, Risktrackerdashboard.report_titles);
	router.post(config.api_version+'numberof_ia_observation', isUser, Risktrackerdashboard.numberof_ia_observation);
	router.post(config.api_version+'numberof_cnc_observation', isUser, Risktrackerdashboard.numberof_cnc_observation);
	router.post(config.api_version+'numberof_ea_observation', isUser, Risktrackerdashboard.numberof_ea_observation);
	router.post(config.api_version+'numberof_complaints_per_department', isUser, 
		Risktrackerdashboard.numberof_complaints_per_department);
	router.post(config.api_version+'remedial_action_status', isUser, Risktrackerdashboard.remedial_action_status);
	router.post(config.api_version+'popupremedial_action_status', isUser, Risktrackerdashboard.popupremedial_action_status);
	router.post(config.api_version+'remedial_action_status_cnc', isUser, Risktrackerdashboard.remedial_action_status_cnc);
	router.post(config.api_version+'remedial_action_status_ea', isUser, Risktrackerdashboard.remedial_action_status_ea);
	router.post(config.api_version+'riskslinkedwithcontrol', isUser, Organisationcontrol.riskslinkedwithcontrol);
	router.post(config.api_version+'clauselinkedwithcontrol', isUser, Organisationcontrol.clauselinkedwithcontrol);
	router.post(config.api_version+'userrisk_trackerdashboarddetails', isUser, 
		Risktrackerdashboard.userrisk_trackerdashboarddetails);
	router.post(config.api_version+'overdue_remedial_actions', isUser, Risktrackerdashboard.overdue_remedial_actions);
	router.post(config.api_version+'popupoverdue_remedial_actions', isUser, Risktrackerdashboard.popupoverdue_remedial_actions);
	router.post(config.api_version+'overdue_remedial_actions_ea', isUser, Risktrackerdashboard.overdue_remedial_actions_ea);
	router.post(config.api_version+'complaint_status', isUser, Risktrackerdashboard.complaint_status);
	router.post(config.api_version+'incident_status', isUser, Risktrackerdashboard.incident_status);
	router.post(config.api_version+'numberof_incident_per_department', isUser, 
		Risktrackerdashboard.numberof_incident_per_department);
	router.post(config.api_version+'incident_remedial_action_per_user', isUser, 
		Risktrackerdashboard.incident_remedial_action_per_user);
	router.post(config.api_version+'incident_remedial_action_per_user_mobile', isUser, 
		Risktrackerdashboard.incident_remedial_action_per_user_mobile);
	router.post(config.api_version+'complaint_remedial_action_per_user', isUser, 
		Risktrackerdashboard.complaint_remedial_action_per_user);
	router.post(config.api_version+'complaint_remedial_action_per_user_mobile', isUser, 
		Risktrackerdashboard.complaint_remedial_action_per_user_mobile);
	router.post(config.api_version+'number_per_department', isUser, Risktrackerdashboard.number_per_department);
	router.post(config.api_version+'number_per_department_ea', isUser, Risktrackerdashboard.number_per_department_ea);
	router.post(config.api_version+'incident_ageing', isUser, Risktrackerdashboard.incident_ageing);
	router.post(config.api_version+'risktrackercalendardetails', isUser, Internalaudit.risktrackercalendardetails);

	router.post(config.api_version+'aml_training_details', isUser, Internalaudit.aml_training_details);

	router.post(config.api_version+'aml_policies_details', isUser, Internalaudit.aml_policies_details);
	router.post(config.api_version+'calendarincidentmanagement', isUser, Internalaudit.calendarincidentmanagement);
	router.post(config.api_version+'calendarcustomercomplaints', isUser, Internalaudit.calendarcustomercomplaints);
	router.post(config.api_version+'calendarexternal', isUser, Internalaudit.calendarexternal);
	router.post(config.api_version+'aml_mytask_details', isUser, Internalaudit.aml_mytask_details);

	router.post(config.api_version+'conformitiescalendardetails', isUser, Internalaudit.conformitiescalendardetails);
	router.post(config.api_version+'risktracker_notification', isUser, Internalaudit.risktracker_notification);
	router.post(config.api_version+'bcm_notification', isUser, Internalaudit.bcm_notification);
	router.post(config.api_version+'deleteanswer', isUser, Controlassessment.deleteanswer);
	router.get(config.api_version+'counttracker',isUser, Organisation.counttracker);
	router.get(config.api_version+'countisomodule',isUser, Organisation.countisomodule);
	router.get(config.api_version+'countcompliancemodule',isUser, Organisation.countcompliancemodule);
	router.get(config.api_version+'countgdprmodule',isUser, Organisation.countgdprmodule);
	router.get(config.api_version+'countbcmmodule',isUser, Organisation.countbcmmodule);

	router.get(config.api_version+'countsocmodule',isUser, Organisation.countsocmodule);
	router.get(config.api_version+'countamlmodule',isUser, Organisation.countamlmodule);

	router.get(config.api_version+'getoptions',isUser, Organisation.getoptions);
	router.get(config.api_version+'getmaptracker',isUser, Organisation.getmaptracker);
	router.get(config.api_version+'getmapiso',isUser, Organisation.getmapiso);
	router.get(config.api_version+'getmapcompliance',isUser, Organisation.getmapcompliance);
	router.get(config.api_version+'getmapgdpr',isUser, Organisation.getmapgdpr);
	router.get(config.api_version+'getmapbcm',isUser, Organisation.getmapbcm);
	router.get(config.api_version+'getmapsoc',isUser, Organisation.getmapsoc);
	router.get(config.api_version+'getmapaml',isUser, Organisation.getmapaml);

	router.get(config.api_version+'getattrtracker/:id',isUser, Organisation.getattrtracker);
	router.get(config.api_version+'getattriso/:id',isUser, Organisation.getattriso);
	router.get(config.api_version+'getattrcompliance/:id',isUser, Organisation.getattrcompliance);
	router.get(config.api_version+'getattrgdpr/:id',isUser, Organisation.getattrgdpr);
	router.get(config.api_version+'getattrbcm/:id',isUser, Organisation.getattrbcm);
	router.get(config.api_version+'getattrsoc/:id',isUser, Organisation.getattrsoc);
	router.get(config.api_version+'getattraml/:id',isUser, Organisation.getattraml);
	router.post(config.api_version+'addOrgWithRiskstracker',isUser, Organisation.addOrgWithRiskstracker);
	router.post(config.api_version+'addOrgWithiso',isUser, Organisation.addOrgWithiso);
	router.post(config.api_version+'addOrgWithcompliance',isUser, Organisation.addOrgWithcompliance);
	router.post(config.api_version+'addOrgWithgdpr',isUser, Organisation.addOrgWithgdpr);
	router.post(config.api_version+'addOrgWithbcm',isUser, Organisation.addOrgWithbcm);
	router.post(config.api_version+'addOrgWithsoc',isUser, Organisation.addOrgWithsoc);
	router.post(config.api_version+'addOrgWithaml',isUser, Organisation.addOrgWithaml);
	
	router.post(config.api_version+'addmtpd',isUser, Organisation.addmtpd);
	router.post(config.api_version+'mtpddetails',isUser, Organisation.mtpddetails);
	router.post(config.api_version+'deletedocumenthis',isUser, Organisation.deletedocumenthis);
	router.get(config.api_version+'countelementstracker/:id',isUser, Organisation.countelementstracker);
	router.get(config.api_version+'countelementsiso/:id',isUser, Organisation.countelementsiso);
	router.get(config.api_version+'countelementscompliance/:id',isUser, Organisation.countelementscompliance);
	router.get(config.api_version+'countelementsgdpr/:id',isUser, Organisation.countelementsgdpr);
	router.get(config.api_version+'countelementsbcm/:id',isUser, Organisation.countelementsbcm);
	router.get(config.api_version+'countelementssoc/:id',isUser, Organisation.countelementssoc);
	router.get(config.api_version+'countelementsaml/:id',isUser, Organisation.countelementsaml);
	router.get(config.api_version+'getcheckboxtracker/:id',isUser, Organisation.getcheckboxtracker);
	router.get(config.api_version+'getcheckboxiso/:id',isUser, Organisation.getcheckboxiso);
	router.get(config.api_version+'getcheckboxcompliance/:id',isUser, Organisation.getcheckboxcompliance);
	router.get(config.api_version+'getcheckboxgdpr/:id',isUser, Organisation.getcheckboxgdpr);
	router.get(config.api_version+'getcheckboxbcm/:id',isUser, Organisation.getcheckboxbcm);
	router.get(config.api_version+'getcheckboxsoc/:id',isUser, Organisation.getcheckboxsoc);
	router.get(config.api_version+'getcheckboxaml/:id',isUser, Organisation.getcheckboxaml);
	router.put(config.api_version+'updateorgwithrisktracker',isUser, Organisation.updateorgwithrisktracker);
	router.put(config.api_version+'updateorgwithiso',isUser, Organisation.updateorgwithiso);
	router.put(config.api_version+'updateorgwithcompliance',isUser, Organisation.updateorgwithcompliance);
	router.put(config.api_version+'updateorgwithgdpr',isUser, Organisation.updateorgwithgdpr);
	router.put(config.api_version+'updateorgwithbcm',isUser, Organisation.updateorgwithbcm);
	router.put(config.api_version+'updateorgwithsoc',isUser, Organisation.updateorgwithsoc);
	router.put(config.api_version+'updateorgwithaml',isUser, Organisation.updateorgwithaml);
	router.post(config.api_version+'complaintmappingelem', isUser, Complaintdetails.complaintmappingelem);
	router.post(config.api_version+'savecomplaintdetails', isUser, Incidentmanagement.savecomplaintdetails);
	router.post(config.api_version+'modifycomplaint_detail', isUser, Complaintdetails.modifycomplaint_detail);
	router.post(config.api_version+'savecomplaintmanagementdetails', isUser, 
		Complaintdetails.savecomplaintmanagementdetails);
	router.post(config.api_version+'saveattachmentinremarks', isUser,Complaintdetails.saveattachmentinremarks);
	router.post(config.api_version+'saveattachmentinremarksim', isUser,Incidentmanagement.saveattachmentinremarksim);
	router.post(config.api_version+'language', isUser, Complaintdetails.language);
	router.post(config.api_version+'complaint_ageing', isUser, Complaintdetails.complaint_ageing);
	//incident management
	router.post(config.api_version+'incidentmanagementmappingelm',isUser, 
		Incidentmanagement.incidentmanagementmappingelm);
	router.post(config.api_version+'saveincidentdetails',isUser, Incidentmanagement.saveincidentdetails);
	router.post(config.api_version+'gdprsaveincidentdetails',isUser, Incidentmanagement.gdprsaveincidentdetails);
	router.post(config.api_version+'saveincidentmanagementdetails', isUser, 
		Incidentmanagement.saveincidentmanagementdetails);
	router.post(config.api_version+'gdprsaveincidentmanagementdetails', isUser, 
		Gdprincidentmanagement.gdprsaveincidentmanagementdetails);

	router.post(config.api_version+'modifyincident_detail', isUser, Incidentmanagement.modifyincident_detail);
	router.post(config.api_version+'gdprmodifyincident_detail', isUser, Incidentmanagement.gdprmodifyincident_detail);
	router.post(config.api_version+'gdprreportmappingelem', isUser, Gdprincidentmanagement.gdprreportmappingelem);
	router.post(config.api_version+'gdprsurveyquestions', isUser, Gdprincidentmanagement.gdprsurveyquestions);
	router.post(config.api_version+'listsurveyquestions/:page_no',isUser, Gdpr_survey_questions.listsurveyquestions);
	router.post(config.api_version+'gdpr_survey_questionsresponsedetails', isUser, Gdpr_survey_questions.gdpr_survey_questionsresponsedetails);
	router.post(config.api_version+'gdpr_deletesurveyrating', isUser, Gdpr_survey_questions.gdpr_deletesurveyrating);
	router.post(config.api_version+'deletegdpr_survey_question', isUser, Gdpr_survey_questions.deletegdpr_survey_question);
	router.post(config.api_version+'bcmreportmappingelem', isUser, Bcmdesign.bcmreportmappingelem);
	router.post(config.api_version+'analysislistmanagerisk/:page_no', isUser, Myrisk.analysislistmanagerisk);
	router.post(config.api_version+'listbcmrisk/:page_no', isUser, Bcmdesign.listbcmrisk);
	router.post(config.api_version+'savedesign_details', isUser, Bcmdesign.savedesign_details);
	router.post(config.api_version+'design_details', isUser, Bcmdesign.design_details);
	router.post(config.api_version+'uploadimage',isUser, uploadimage.single('file'), function(req,res,next){
		Internalaudit.updateimagepath(req,res);
	});
	
	router.post(config.api_version+'getgdpr_questions', isUser, Gdprsurvey.getgdpr_questions);
	router.post(config.api_version+'savegdprsurvey', isUser, Gdprsurvey.savegdprsurvey);
	router.post(config.api_version+'deleteimage', isUser, Internalaudit.deleteimage);
	router.post(config.api_version+'gdprassessmentall_results', isUser, Gdprsurvey.gdprassessmentall_results);
	router.post(config.api_version+'helpdesk', uploadhelpdesk.single('file'), function(req,res,next){
		User.helpdesk_submit(req,res);
		
	});
	router.post(config.api_version+'reportmappingelem', isUser, Risktracker.reportmappingelem);
	router.post(config.api_version+'updatenow_email', isUser, Risktracker.updatenow_email);
	router.post(config.api_version+'internalauditreport', isUser, Risktracker.internalauditreport);
	router.get(config.api_version+'internalauditreportdownload', Risktracker.internalauditreportdownload);
	router.get(config.api_version+'customerreportdownload', Risktracker.customerreportdownload);
	router.post(config.api_version+'customerreport',isUser, Risktracker.customerreport);
	router.post(config.api_version+'incidentreport',isUser, Risktracker.incidentreport);
	router.get(config.api_version+'incidentreportdownload', Risktracker.incidentreportdownload);
	router.post(config.api_version+'externalauditreport',isUser, Risktracker.externalauditreport);
	router.post(config.api_version+'compliance_report',isUser, Risktracker.compliance_report);
	router.get(config.api_version+'externalauditreportdownload',Risktracker.externalauditreportdownload);
	router.get(config.api_version+'compliance_reportdownload',Risktracker.compliance_reportdownload);
	router.post(config.api_version+'listboardrisklibrary', isUser, Boardrisklibrary.listboardrisklibrary);
	router.post(config.api_version+'boardriskcategory', isUser, Boardrisklibrary.boardriskcategory);
	router.post(config.api_version+'boardobjectives', isUser, Boardrisklibrary.boardobjectives);
	router.post(config.api_version+'addboardrisk', isUser, Boardrisklibrary.addboardrisk);
	router.post(config.api_version+'addboardcategory', isUser, Boardrisklibrary.addboardcategory);
	router.post(config.api_version+'checkBeforeDeleteboardrisk', isUser, Boardrisklibrary.checkBeforeDeleteboardrisk);
	router.post(config.api_version+'deleteboardrisk', isUser, Boardrisklibrary.deleteboardrisk);
	router.post(config.api_version+'orgboardrisk', isUser, Organisation.orgboardrisk);
	router.post(config.api_version+'orgriskrating', isUser, Organisation.orgriskrating);
	router.post(config.api_version+'boardreporting', isUser, Filter.boardreporting);
	router.get(config.api_version+'boardreportingRecord', Filter.boardreportingRecord);
	router.get(config.api_version+'entitypdfreport', Dashboard.entitypdfreport);
	router.post(config.api_version+'colorsubmit',isUser, Filter.colorsubmit);
	router.post(config.api_version+'assessmentcontrolfailedstatus',isUser, Commonfile.assessmentcontrolfailedstatus);
	router.post(config.api_version+'bcmvalidationemail', Validation.bcmvalidationemail);
	router.post(config.api_version+'listvalidationtestdetails', Validation.listvalidationtestdetails);
	router.post(config.api_version+'listcalenderdesign', Validation.listcalenderdesign);
	router.post(config.api_version+'savevalidationtest',isUser, Validation.savevalidationtest);
	router.post(config.api_version+'validationlist',isUser, Validation.validationlist);
	router.post(config.api_version+'listperformedbyusers',isUser, Validation.listperformedbyusers);
	router.post(config.api_version+'listallperformedby',isUser, Validation.listallperformedby);
	router.post(config.api_version+'validationresultaddedusers',isUser, Validation.validationresultaddedusers);
	router.post(config.api_version+'savevalidationresult',isUser, Validation.savevalidationresult);
	router.post(config.api_version+'listvalidationresultpopup',isUser, Validation.listvalidationresultpopup);
	router.post(config.api_version+'archivebcmvalidation', isUser, Validation.archivebcmvalidation);
	router.post(config.api_version+'deletevalidation', isUser, Validation.deletevalidation);
	router.post(config.api_version+'compliancecontrolfailedstatus',isUser, Compliance_statuscroncontroller.compliancecontrolfailedstatus);
	router.post(config.api_version+'assessment_status',isUser, Overview.assessment_status);
	router.post(config.api_version+'testassessment_status',isUser, Overview.testassessment_status);
	router.post(config.api_version+'actionstatus_chartvalues',isUser, Overview.actionstatus_chartvalues);
	router.post(config.api_version+'assessment_link_with_risk',isUser, Overview.assessment_link_with_risk);
	router.post(config.api_version+'test_link_with_risk',isUser, Overview.test_link_with_risk);
	router.post(config.api_version+'control_status_link_with_risk',isUser, Overview.control_status_link_with_risk);
	router.post(config.api_version+'cmcontrolfailedstatus',isUser, Compliance_statuscroncontroller.cmcontrolfailedstatus);
	router.post(config.api_version+'action_status',isUser, Commonfile.action_status);
	router.post(config.api_version+'link_with_erm_status',isUser, Commonfile.link_with_erm_status);
	router.post(config.api_version+'deleteaction',isUser, Controlassessment.deleteaction);
	router.post(config.api_version+'startdate_revision',isUser, Controlassessment.startdate_revision);
	router.post(config.api_version+'add_review_answer',isUser, Controlassessment.add_review_answer);
	router.post(config.api_version+'add_query',isUser, Controlassessment.add_query);
	router.post(config.api_version+'list_query',isUser, Controlassessment.list_query);
	router.post(config.api_version+'query_answer',isUser, uploadquery.single('file'), function(req,res,next){
		Controlassessment.query_answer(req,res);
	});
	router.post(config.api_version+'bcm_implementation',isUser, uploadbcm_implementation.single('file'), function(req,res,next){
		Organisation.bcm_implementation(req,res);
	});
	router.post(config.api_version+'folder_size',isUser, Folder_size.folder_size);
	router.post(config.api_version+'delete_bcm_implementation',isUser, Organisation.delete_bcm_implementation);
	router.post(config.api_version+'organisation_bcm_implementation_files',isUser, Organisation.organisation_bcm_implementation_files);
	router.post(config.api_version+'organisation_bcm_implementation_subfiles',isUser, Organisation.organisation_bcm_implementation_subfiles);
	router.post(config.api_version+'bcm_implementation_pdfname',isUser, Organisation.bcm_implementation_pdfname);
	router.post(config.api_version+'departments',isUser, Myrisk.departments);
	router.post(config.api_version+'adminconsequence',isUser, Myrisk.adminconsequence);
	router.post(config.api_version+'admindriver',isUser, Myrisk.admindriver);
	
	router.post(config.api_version+'cmthemeedit', isUser, CMDocumentrepository.cmthemeedit);
	router.post(config.api_version+'isothemeedit', isUser, CMDocumentrepository.isothemeedit);
	router.post(config.api_version+'cmcreatetheme',isUser, CMDocumentrepository.cmcreatetheme);
	router.post(config.api_version+'isocreatetheme',isUser, CMDocumentrepository.isocreatetheme);
	router.post(config.api_version+'cmdeleterepobyId', isUser, CMDocumentrepository.cmdeleterepobyId);
	router.post(config.api_version+'isodeleterepobyId', isUser, CMDocumentrepository.isodeleterepobyId);
	router.post(config.api_version+'cmsavesectiontitle', isUser, CMDocumentrepository.cmsavesectiontitle);
	router.post(config.api_version+'isosavesectiontitle', isUser, CMDocumentrepository.isosavesectiontitle);
	router.post(config.api_version+'cmlisttheme',isUser, CMDocumentrepository.cmlisttheme);
	router.post(config.api_version+'isolisttheme',isUser, CMDocumentrepository.isolisttheme);
	router.post(config.api_version+'cmlistingpdf', isUser, CMDocumentrepository.cmlistingpdf);
	router.post(config.api_version+'isolistingpdf', isUser, CMDocumentrepository.isolistingpdf);
	router.post(config.api_version+'cmlinkwithcompliance', isUser, CMDocumentrepository.cmlinkwithcompliance);
	router.post(config.api_version+'isolinkwithcompliance', isUser, CMDocumentrepository.isolinkwithcompliance);
	router.post(config.api_version+'cmlinkwithapprover', isUser, CMDocumentrepository.cmlinkwithapprover);
	router.post(config.api_version+'isolinkwithapprover', isUser, CMDocumentrepository.isolinkwithapprover);
	router.post(config.api_version+'addcmapprovedby', isUser, CMDocumentrepository.addcmapprovedby);
	router.post(config.api_version+'addisoapprovedby', isUser, CMDocumentrepository.addisoapprovedby);
	router.post(config.api_version+'linkwithcompliancedetails', isUser, CMDocumentrepository.linkwithcompliancedetails);
	router.post(config.api_version+'linkwithisodetails', isUser, CMDocumentrepository.linkwithisodetails);
	router.post(config.api_version+'cmdocumentrepoUpload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		CMDocumentrepository.cmdocumentrepoUpload(req,res);
	});

	

	router.post(config.api_version+'isodocumentrepoUpload',isUser, isodocumentrepoUpload.single('file'), function(req,res,next){
		CMDocumentrepository.isodocumentrepoUpload(req,res);
	});
	router.post(config.api_version+'gdpr_createtheme',isUser, Policymanagement.gdpr_createtheme);
	router.post(config.api_version+'gdpr_listtheme',isUser, Policymanagement.gdpr_listtheme);
	router.post(config.api_version+'gdpr_themeedit', isUser, Policymanagement.gdpr_themeedit);
	router.post(config.api_version+'gdpr_listingpdf', isUser, Policymanagement.gdpr_listingpdf);
	router.post(config.api_version+'gdpr_savesectiontitle', isUser, Policymanagement.gdpr_savesectiontitle);
	router.post(config.api_version+'gdpr_policyUpload',isUser, gdpr_policyUpload.single('file'), function(req,res,next){
		Policymanagement.gdpr_policyUpload(req,res);
	});
	router.post(config.api_version+'gdpr_deleterepobyId', isUser, Policymanagement.gdpr_deleterepobyId);
	router.post(config.api_version+'gdpr_deletepublished', isUser, Policymanagement.gdpr_deletepublished);
	router.post(config.api_version+'cmdr_deletepublished', isUser, Policymanagement.cmdr_deletepublished);
	router.post(config.api_version+'isodr_deletepublished', isUser, Policymanagement.isodr_deletepublished);
	router.post(config.api_version+'gdpr_linkwithcompliancedetails', isUser, Policymanagement.gdpr_linkwithcompliancedetails);
	router.post(config.api_version+'gdpr_linkwithcompliance', isUser, Policymanagement.gdpr_linkwithcompliance);
	router.post(config.api_version+'gdpr_linkwithapprover', isUser, Policymanagement.gdpr_linkwithapprover);
	router.post(config.api_version+'gdpr_approvedby', isUser, Policymanagement.gdpr_approvedby);
	router.post(config.api_version+'gdprsaveactiondetails', isUser, Cmclause.gdprsaveactiondetails);
	router.post(config.api_version+'gdprvalidatedetails',isUser, Cmclause.gdprvalidatedetails);
	router.post(config.api_version+'gdprlisttreatment/:page_no', isUser, Phonedirectory.gdprlisttreatment);
	router.post(config.api_version+'gdprtreatmentdetails', isUser, GdprTreatment.gdprtreatmentdetails);
	router.post(config.api_version+'gdprsavetreatmentstatus', isUser, Cmclause.gdprsavetreatmentstatus);
	router.post(config.api_version+'gdpruploadtreatment',isUser, gdpruploadtreatment.single('file'), function(req,res,next){
		Cmclause.gdpruploadtreatment(req,res); 
	});
	router.post(config.api_version+'gdpr_rtphistory', isUser, GdprTreatment.gdpr_rtphistory);
	router.post(config.api_version+'submitrequirement', isUser, Statementofapplicability.submitrequirement);
	router.post(config.api_version+'requirements', isUser, Statementofapplicability.requirements);
	router.post(config.api_version+'savecomment', isUser, Statementofapplicability.savecomment);
	router.post(config.api_version+'getcomments', isUser, Statementofapplicability.getcomments);
	router.post(config.api_version+'savefiledetails', isUser, Statementofapplicability.savefiledetails);
	router.post(config.api_version+'getfiles', isUser, Statementofapplicability.getfiles);
	router.post(config.api_version+'documentrepoUpload',isUser, documentrepoUpload.single('file'), function(req,res,next){
		Documentrepository.documentrepoUpload(req,res);
	});
	router.post(config.api_version+'uploadinternalaudit',isUser, upload3.single('file'), function (req, res, next) {
		var exceltojson; //Initialization
		if(!req.file){
			res.json({error_code:1,err_desc:"No file passed"});
			return;
		}
		
		if(req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'xlsx' || 
			req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'csv'){
			exceltojson = xlsxtojson;
		} else {
			exceltojson = xlstojson;
		}
		try {
			exceltojson({
				input: req.file.path,
				output: null,
				lowerCaseHeaders:true
			}, function(err,result){
					
				if(err) {
					return res.json({error_code:1,err_desc:err, data: null});
				} 
				
				Internalaudit.uploadinternalaudit(req, res,result);
			});
		} catch (e){
			res.json({error_code:1,err_desc:"Corupted excel file"});
		}
	});
	router.post(config.api_version+'uploadphonedirectory',isUser, upload3.single('file'), function (req, res, next) {
		var exceltojson; //Initialization
		if(!req.file){
			res.json({error_code:1,err_desc:"No file passed"});
			return;
		}
		if(req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'xlsx' || 
			req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'csv'){
			exceltojson = xlsxtojson;
		} else {
			exceltojson = xlstojson;
		}
		try {
			exceltojson({
				input: req.file.path,
				output: null,
				lowerCaseHeaders:true
			}, function(err,result){
					
				if(err) {
					return res.json({error_code:1,err_desc:err, data: null});
				} 
				Phonedirectory.uploadphonedirectory(req, res,result);
			});
		} catch (e){
			res.json({error_code:1,err_desc:"Corupted excel file"});
		}
	});
	router.post(config.api_version+'addbdoclauses',isUser, Bdoclauses.addbdoclauses);
	router.post(config.api_version+'listclauses/:page_no',isUser, Bdorisk.listclauses);
	router.get(config.api_version+'bdoupdateclause/:id',isUser, Bdoclauses.bdoupdateclause);
	router.put(config.api_version+'updatebdoclauses/:id',isUser, Bdoclauses.updatebdoclauses);
	router.delete(config.api_version+'deleteclause/:id',isUser, Bdorisk.deleteclause);
	router.post(config.api_version+'bdoclauseregulatorydetails',isUser, Bdoclauses.bdoclauseregulatorydetails);
	router.post(config.api_version+'battledetails',isUser, Battlebox.battledetails);
	router.post(config.api_version+'addbattleboxdetails',isUser, Battlebox.addbattleboxdetails);
	router.post(config.api_version+'battleboxlist',isUser, Phonedirectory.battleboxlist);
	router.post(config.api_version+'deletebattlebox',isUser, Phonedirectory.deletebattlebox);
	router.post(config.api_version+'allincidentmanagementteam',isUser, Incidentmanagementteam.allincidentmanagementteam);
	router.post(config.api_version+'addimmanager',isUser, Incidentmanagementteam.addimmanager);
	router.post(config.api_version+'selectincidentmanagementteam',isUser, Incidentmanagementteam.selectincidentmanagementteam);
	router.post(config.api_version+'addimteam',isUser, Incidentmanagementteam.addimteam);
	router.post(config.api_version+'addimsubteam',isUser, Incidentmanagementteam.addimsubteam);
	router.post(config.api_version+'deletesubteam',isUser, Incidentmanagementteam.deletesubteam);
	router.post(config.api_version+'deletesubteamdetails',isUser, Incidentmanagementteam.deletesubteamdetails);
	router.post(config.api_version+'addimt_sub',isUser, Incidentmanagementteam.addimt_sub);
	router.post(config.api_version+'selectimt_sub',isUser, Incidentmanagementteam.selectimt_sub);
	router.post(config.api_version+'deleteimt_sub',isUser, Incidentmanagementteam.deleteimt_sub);

	router.post(config.api_version+'save_soc_process',isUser, Soc_assessment.save_soc_process);
	router.post(config.api_version+'soc_process_list',isUser, Soc_assessment.soc_process_list);
	router.post(config.api_version+'save_process_steps',isUser, Soc_assessment.save_process_steps);
	router.post(config.api_version+'list_process_steps',isUser, Soc_assessment.list_process_steps);
	router.post(config.api_version+'soc_process_details',isUser, Soc_assessment.soc_process_details);
	router.post(config.api_version+'soc_save_approved_on',isUser, Soc_assessment.soc_save_approved_on);
	router.post(config.api_version+'save_soc_risk',isUser, Soc_assessment.save_soc_risk);
	router.post(config.api_version+'delete_soc_risk', isUser,Soc_assessment.delete_soc_risk);
	
	router.post(config.api_version+'soc_processes', isUser,Soc_assessment.soc_processes);
	router.post(config.api_version+'soc_addorgcontrol', isUser,Soc_assessment.soc_addorgcontrol);
	router.post(config.api_version+'all_soc_risks', isUser,Soc_assessment.all_soc_risks);
	router.post(config.api_version+'control_process_details', isUser,Soc_assessment.control_process_details);
	router.post(config.api_version+'soc_add_control_process', isUser,Soc_assessment.soc_add_control_process);
	
	router.post(config.api_version+'soc_process_control_list', isUser,Soc_assessment.soc_process_control_list);
	router.post(config.api_version+'soc_flowchart_upload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		Soc_assessment.soc_flowchart_upload(req,res);
	});
	router.get(config.api_version+'soc_audit_download', Soc_assessment.soc_audit_download);
	router.get(config.api_version+'soc_governance_download', Soc_assessment.soc_background_download);
	router.post(config.api_version+'save_background', isUser,Soc_assessment.save_background);

	router.post(config.api_version+'save_sampling_methodology', isUser,Soc_assessment.save_sampling_methodology);
	
	router.post(config.api_version+'soc_control_details', isUser,Soc_assessment.soc_control_details);
	
	router.post(config.api_version+'soc_controlpiechart', isUser,Soc_assessment.soc_controlpiechart);
	router.post(config.api_version+'aml_save_governance', isUser,Aml_cft.aml_save_governance);
	router.post(config.api_version+'aml_know_your_customer', isUser,Aml_cft.aml_know_your_customer);

	router.post(config.api_version+'aml_add_documents', isUser,Aml_cft.aml_add_documents);
	router.post(config.api_version+'save_risk_profiling_answers', isUser,Aml_cft.save_risk_profiling_answers);

	router.post(config.api_version+'aml_risk_factors_list', isUser,Aml_cft.aml_risk_factors_list);
	router.post(config.api_version+'add_aml_risk_factors', isUser,Aml_cft.add_aml_risk_factors);
	router.post(config.api_version+'add_local_companies', isUser,Aml_cft.add_local_companies);
	router.post(config.api_version+'aml_governance_upload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		Aml_cft.aml_save_governance(req,res);
	});
	router.post(config.api_version+'aml_kyc_upload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		Aml_cft.aml_add_documents(req,res);
	});
	router.post(config.api_version+'aml_training_upload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		Aml_cft.add_aml_risk_factors(req,res);
	});
	router.post(config.api_version+'aml_assessment_fileUpload',isUser, cmdocumentrepoUpload.single('file'), function(req,res,next){
		Organisation.updatefilepath(req,res);
	});

	router.post(config.api_version+'uploadclauses',isUser, upload3.single('file'), function (req, res, next) {
		var exceltojson; //Initialization
		if(!req.file){
			res.json({error_code:1,err_desc:"No file passed"});
			return;
		}
		if(req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'xlsx' || 
			req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'csv'){
			exceltojson = xlsxtojson;
		} else {
			exceltojson = xlstojson;
		}
		try {
			exceltojson({
				input: req.file.path,
				output: null,
				//lowerCaseHeaders:true
			}, function(err,result){
					
				if(err) {
					return res.json({error_code:1,err_desc:err, data: null});
				} 
				
				Bdoclauses.uploadclauses(req, res,result);
			});
		} catch (e){
			res.json({error_code:1,err_desc:"Corupted excel file"});
		}
	});
	router.post(config.api_version+'uploadorgrisks',isUser, upload3.single('file'), function (req, res, next) {
		var exceltojson; //Initialization
		if(!req.file){
			res.json({error_code:1,err_desc:"No file passed"});
			return;
		}
		
		if(req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'xlsx' || 
			req.file.originalname.split('.')[req.file.originalname.split('.').length-1] === 'csv'){
			exceltojson = xlsxtojson;
		} else {
			exceltojson = xlstojson;
		}
		try {
			exceltojson({
				input: req.file.path,
				output: null,
			}, function(err,result){
				if(err) {
					return res.json({error_code:1,err_desc:err, data: null});
				} 
				if(req.body.type=='risk'){
					Organisationrisk.uploadorgrisks(req, res,result);
				}
				else if(req.body.type=='control'){
					Organisationcontrol.uploadorgcontrols(req, res,result);
				}
				else if(req.body.type=='consequence'){
					Organisationcontrol.uploadorgconsequence(req, res,result);
				}else{
					
					Organisationcontrol.uploadorgdriver(req, res,result);
				}
			});
		} catch (e){
			res.json({error_code:1,err_desc:"Corupted excel file"});
		}
	});
};
var upload3 = multer({ dest: 'uploads/',limits: {
	fileSize: 8000000 } });








 


