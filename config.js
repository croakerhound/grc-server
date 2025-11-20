var config = {
  usertypes: {
    //admin: {value: 1, name: 'Admin', desc: "Full access - can add new connections & users"},
    //manager: {value: 2, name: 'Manager', desc: "Can post, & edit and approve Author content"},
    //author: {value: 3, name: 'Author', desc: "Can create content for approval by Managers"}
  },

  token_salt: process.env.TOKEN_SALT || "656541654asdsadpgfgi",
  db_name: process.env.DB_INDEX_NAME || "bdotest",

  REDISCLOUD_URL:
    process.env.REDISCLOUD_URL ||
    "redis://h:p33beb43419dd6693c44144b3ebc8bfec0f45d5c1ff1b8e70fbda1571a8cd180f@ec2-54-158-0-180.compute-1.amazonaws.com:51409",

  api_version: "/api/v1/",
  secretparam: "djfhdjkjk32234274dssjfwjsdadnad",
  bdorisk_prefix: "R",
  bdoasset_prefix: "A",
  bdocontrol_prefix: "C",
  bdoclause_prefix: "CC",
  bdo_cm_control_prefix: "CM",
  bdo_soc_control_prefix: "SOC",
  bdo_ia_prefix: "IA",
  bdo_ea_prefix: "EA",
  bdo_im_prefix: "IM",
  bdo_cnc_prefix: "CNC",
  bdo_cc_prefix: "CC",
  maxAge: 30 * 60 * 1000,
  from_email: process.env.FROM_EMAIL || "BDO Support<grc-connect@bdo.mu>",
  to_email: process.env.TO_EMAIL || "chaitan.purmessur@bdo.mu",

  smtp_setting:
    process.env.SMTP_SETTING ||
    "smtp://grc-connect@bdo.mu:vdvzcnfjwkxsqnnm@smtp.office365.com",

  /*AWS_ACCESS_KEY_ID: 'AKIAWOVMRK6WENZPQA4Y',
    AWS_SECRET_ACCESS_KEY: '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',

	S3_BUCKET: 'bdo-app',

    S3_FILE_UPLOAD_LIMIT: '5145728',
    S3_IMAGE_UPLOAD_POST_LIMIT: '5145728',
*/

  url: process.env.API_URL || "http://192.168.3.41:2244/api/v1",

  //fileuploadpath: '/var/www/html/bdo/public/files/',
  //fileuploadpath: '/src/public/files/',
  fileuploadpath:
    process.env.FILE_UPLOAD_PATH || "/var/www/html/bdo/public/files/",
  DB_USER: process.env.DB_USER || "sa",
  DB_PWD: process.env.DB_PWD || "essl",
  DB_SERVER: process.env.DB_SERVER || "192.168.3.42",
  DB_DBNAME: process.env.DB_DBNAME || "testingbdodb3",
  LOG_FILE_URL: process.env.LOG_PATH || "../logs/",
};

global.perpage = 20;
module.exports = config;
