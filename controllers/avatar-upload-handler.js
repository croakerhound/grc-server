/* eslint-disable */
function AvatarUploadHandler(app, db) {

    var AWS = require('aws-sdk'),

    config = require('../config'),

        //validator = require('validator'),

        crypto = require('crypto'),

        moment = require('moment-timezone'),

        uuid = require('node-uuid'),

        _generateSignature = function (req, res, next) {

            var object_name = uuid.v4() + '_' + req.body.file_name;

            if (req.body.file_name) {

                var mime_type = req.body.mime_type,

                    expire = moment().utc().add('m', 10).toJSON("YYYY-MM-DDTHH:mm:ss Z");

                console.log('unique file name', object_name);

                if (!req.body.bucket_name) {

                    return next({status: false, message: 'Bucket name field bucket_name missing'});

                }

                var bucket_name_req = req.body.bucket_name;

                var policy = JSON.stringify({

                    "expiration": expire,

                    "conditions": [

                        {"bucket": bucket_name_req},

                        ["starts-with", "$key", object_name],

                        {"success_action_status": "201"},

                        ["starts-with", "$Content-Type", mime_type],

                        ["content-length-range", 0, config.S3_FILE_UPLOAD_LIMIT]

                    ]

                });

                var base64policy = new Buffer(policy).toString('base64');

                var signature = crypto.createHmac('sha1',

                    config.AWS_SECRET_ACCESS_KEY).update(base64policy).digest('base64');

                var credentials = {

                    key: object_name,

                    aws_access_key_id: config.AWS_ACCESS_KEY_ID,

                    base64policy: base64policy,

                    siganture: signature

                };

                res.json(credentials);

            } else {

                return next({status: false, message: 'Invalid file name'});

            }

        },

        _imageUploadSignature = function (req, res, next) {

            var object_name = uuid.v4() + '_' + req.body.file_name;

			console.log("req.body.file_name",req.body.file_name);

            if (req.body.file_name) {

                var mime_type = req.body.mime_type,

                    expire = moment().utc().add('m', 10).toJSON("YYYY-MM-DDTHH:mm:ss Z");

                if (!req.body.bucket_name) {

                    return next({status: false, message: 'Bucket name field bucket_name missing'});

                }

                var bucket_name_req = req.body.bucket_name;

                var policy = JSON.stringify({

                    "expiration": expire,

                    "conditions": [

                        {"bucket": bucket_name_req},

                        ["starts-with", "$key", object_name],

                        {"success_action_status": "201"},

                        ["starts-with", "$Content-Type", mime_type],

                        ["content-length-range", 0, config.S3_IMAGE_UPLOAD_POST_LIMIT]

                    ]

                });

                var base64policy = new Buffer(policy).toString('base64');

                var signature = crypto.createHmac('sha1',

                    config.AWS_SECRET_ACCESS_KEY).update(base64policy).digest('base64');

                var credentials = {

                    key: object_name,

                    aws_access_key_id: config.AWS_ACCESS_KEY_ID,

                    base64policy: base64policy,

                    siganture: signature

                };

                res.json(credentials);

            } else {

                return next({status: false, message: 'Invalid file name'});

            }

        },

        _viewAvatar = function (req, res, next) {

            var params = {

                Bucket: req.body.bucket_name, // required

                Key: req.body.key

            },

                s3 = new AWS.S3();

            var output_val = {};

            output_val.avatar_url = s3.getSignedUrl('getObject', params, null);

            res.json(output_val);

        };

    /**

     *  Generate Signature S3 signature Amazon

     */

    this.generateSignature = function (req, res, next) {

        _generateSignature(req, res, function (err, resp) {

            if (err) {

                return next(err);

            } else {

                res.json(resp);

            }

        });

    };

    // View s3 uploaded image in browser

    this.viewAvatar = function (req, res, next) {

        _viewAvatar(req, res, function (err2, resp) {

            if (err2) {

                return next(err2);

            } else {

                res.json(resp);

            }

        });

    };

    /**

     *  Generate Signature S3 signature Amazon - Image Upload From Desktop

     */

    this.imageUploadSignature = function (req, res, next) {

        _imageUploadSignature(req, res, function (err3, resp) {

            if (err3) {

                return next(err3);

            } else {

                res.json(resp);

            }

        });

    };



}

module.exports = AvatarUploadHandler;

