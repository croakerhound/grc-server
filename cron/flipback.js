	process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"; // Avoids DEPTH_ZERO_SELF_SIGNED_CERT error for self-signed certs
	var request = require("request"),
	config = require('./config'),
	express = require('express');

	
	
	var nodemailer = require('nodemailer');
	var postData = {
		"secretparam": config.secretparam,
		"orgid":1
	};
    var  url = config.url;
	var opt = {
		body: postData,
		json: true,
		url: url+ '/flipbackscore'
	};
	request.post(opt, function (err, resp, body) {
		 // This is intentional
	});
	

	
