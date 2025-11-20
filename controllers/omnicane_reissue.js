/* eslint-disable */
/*
process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
var dbConnector = require('../repository/tediousconnector');
var Request = require('tedious').Request;
var TYPES = require('tedious').TYPES;
var nodemailer = require('nodemailer');
var signature = require('cookie-signature');
var generator = require('generate-password');
var recordcount = require('../models/recordcount');
var config = require('../config');
var User = require('../models/user');
var path = require('path');
var Email = require('../models/email');
var deepcopy = require("deepcopy");
var Controlassessment = require('../models/controlassessment');
var Organisationcontrol = require('../models/organisationcontrol');
var async = require('async');
var btoa = require('btoa');
var Commonfile =require('../controllers/commontbfields');
	function omnicane_reissue(req, res) {
		
		var schedulardetailsoutput = [];
		
		var request = new Request("dbo.Userlogin", function(err, rowCount) {
			if (err) {
				console.log(err);
				res.status(500).json({ error: err });
			} else {
				
				
				async.each(schedulardetailsoutput, function(value, callback) {
					archivedriskornot(req, res,value,function (output){
						callback();
						});
					}, function(err) {
					if( err ) {
						console.log('A file failed to process');
					} else {
						
						var total                    = [];
						
						
						for(i in schedulardetailsoutput){

							schedulardetailsoutput[i].question         = schedulardetailsoutput[i].question+'(Date: '+schedulardetailsoutput[i].questiondatelink+')';
							if(schedulardetailsoutput[i].risk==true){
								
								total.push(schedulardetailsoutput[i]);
								
							}
						}
						
						total.sort(function(a, b){
							var dateA=new Date(a.questiondatelink), dateB=new Date(b.questiondatelink)
							return dateA-dateB 
						})
						var totalreduced = total.reduce(function (p, c) {
							if (!p.some(function (el) { return el.email === c.email; })) p.push(c);
								return p;
						}, []);
						for(i in totalreduced){
							totalreduced[i].question2=[];
							for(j in total){
								if(totalreduced[i].email==total[j].email){
									totalreduced[i].question2.push(total[j].question);
								}
							}
							totalreduced[i].question=(totalreduced[i].question2).join('<br>');
							
						}
						
						grouped_email(res,totalreduced);
									
					}
				});
				
				dbConnector.closeConnection(request.__connection);
			}
		});
		request.on('row', function(columns) {
			schedulardetailsoutput.push(new User.omnicane_reissue(columns));
		});
		request.addParameter('StatementType', TYPES.VarChar, "Omnicane_reissue");
		
		dbConnector.callProcedure(request);
	}
	function archivedriskornot(req, res,value,cb) {
		var risk = [];
		var isodate     = new Date().toISOString().slice(0, 19).replace('T', ' ');
		var request = new Request("dbo.EmailtemplateS", function(err, rowCount) {
			if (err) {
				console.log(err);
				res.status(500).json({ error: err });
			} else {
				dbConnector.closeConnection(request.__connection);
				
				if(risk){
					if(risk[0].riskcount>0){
						value.risk=true;
					}
				}
				return cb(risk);
			}
		});
		request.on('row', function(columns) {
			risk.push(new User.archivedriskornot(columns));
		});
		request.addParameter('StatementType', TYPES.VarChar, "archivedriskornot");
		request.addParameter('id', TYPES.Int, value.control_id);
		dbConnector.callProcedure(request);
	}
	
	
	function grouped_email(res,total1){
		var identifier = 'GROUPED_CNTRL_ASSMENT';
		var Identifierdetails = [];
		var request = new Request("dbo.Userlogin", function(err, rowCount) {
			if (err) {
			  console.log(err);
			  res.status(500).json({ error: err });
			} else {
				dbConnector.closeConnection(request.__connection);
				var output=[{"details":total1,"emailtemplatedetails":Identifierdetails[0]}];
				
				res.json(output);
			}
		});
		request.on('row', function(columns) {
			Identifierdetails.push(new Email.Product2(columns));
		});	
		request.addParameter('StatementType', TYPES.VarChar, "Selectidentifieromnicane_reissue");
		request.addParameter('Identifier', TYPES.VarChar, identifier);
		dbConnector.callProcedure(request);	
	}
	function autofailed_one_time(req, res){
		var identifier = 'GROUPED_CNTRL_ASSMENT';
		var autofailed_one_timedetails = [];
		var request = new Request("dbo.Validation", function(err, rowCount) {
			if (err) {
			  console.log(err);
			  res.status(500).json({ error: err });
			} else {
				dbConnector.closeConnection(request.__connection);
				email_autofailed_one_time(req, res,autofailed_one_timedetails);
			}
		});
		request.on('row', function(columns) {
			autofailed_one_timedetails.push(new Email.autofailed_one_time(columns));
		});	
		request.addParameter('StatementType', TYPES.VarChar, "autofailed_one_time");
		
		dbConnector.callProcedure(request);	
	}
	function email_autofailed_one_time(req, res,autofailed_one_timedetails){
		var identifier = 'AUTOFAILED_ONETIME';
		var Identifierdetails = [];
		var request = new Request("dbo.Validation", function(err, rowCount) {
			if (err) {
			  console.log(err);
			  res.status(500).json({ error: err });
			} else {
				dbConnector.closeConnection(request.__connection);
				var output=[{"details":autofailed_one_timedetails,"emailtemplatedetails":Identifierdetails[0]}];
				
				res.json(output);
			}
		});
		request.on('row', function(columns) {
			Identifierdetails.push(new Email.autofailed_one_Identifier(columns));
		});	
		request.addParameter('StatementType', TYPES.VarChar, "autofailed_one_Identifier");
		request.addParameter('Identifier', TYPES.VarChar, identifier);
		dbConnector.callProcedure(request);	
	}
	var controller = {
		omnicane_reissue:function (req, res){
			console.log("schedulardetailsoutput");
			if(req.body.secretparam==config.secretparam)
			{
				omnicane_reissue(req, res);
			}
			else{
				res.send("Incorrect Secret Parameter");
			}
		},
		autofailed_one_time:function (req, res){
			console.log("schedulardetailsoutput");
			if(req.body.secretparam==config.secretparam)
			{
				autofailed_one_time(req, res);
			}
			else{
				res.send("Incorrect Secret Parameter");
			}
		}
		
	};
module.exports = controller;

*/