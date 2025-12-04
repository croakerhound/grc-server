process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
var dbConnector = require("../repository/tediousconnector");
var Request = require("tedious").Request;
var TYPES = require("tedious").TYPES;
var Logindetails = require("../models/login");
var Email = require("../models/email");
var redis = require("redis");
var User = require("../models/user");
var crypto = require("crypto");
var signature = require("cookie-signature");
var generator = require("generate-password");
var recordcount = require("../models/recordcount");
var config = require("../config");
var nodemailer = require("nodemailer");

crypto.randomBytes(4).toString("hex");
var client = redis.createClient(config.REDISCLOUD_URL, {
  no_ready_check: true,
});

var Commontbfields = require("../controllers/commontbfields");

client.on("connect", function () {
  console.log("connected");
});

function login(req, res, data) {
  var lastattempttime = new Date().toISOString().slice(0, 19).replace("T", " ");
  var lastlogintime = Date.now();
  var timep5 = lastlogintime - 60000 * 5;
  var loginip = req.body.ipaddress;
  var userData = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      var sessionID = encodeURIComponent(
        "s:" + signature.sign(req.sessionID, config.token_salt),
      );
      req.session.user = userData;
      req.session.sessionID = sessionID;
      if (userData[0].status === 1) {
        userData.push({ sessionID: sessionID });
      } else {
        userData.push({ sessionID: "" });
      }
      req.session.perpage = 20;
      global.perpage = 20;
      req.session.ipaddress = req.body.ipaddress;
      if (req.session.user[0].organisation_id) {
        Commontbfields.noofrecords(req, res, function (count) {
          if (count !== "") {
            global.perpage = count.id;
            global.prefix = count.prefix;
            global.filename = count.filename;
            req.session.perpage = count.id;
            req.session.prefix = count.prefix;
            req.session.appetiteby = count.appetiteby;
            req.session.emailnotification = count.emailnotification;
            userData[0].no_of_license = count.no_of_license;
            userData[0].managedby = count.managedby;
            userData[0].license_erm = count.license_erm;
            userData[0].license_rt = count.license_rt;
            userData[0].license_bcm = count.license_bcm;
            userData[0].license_gdpr = count.license_gdpr;
            userData[0].license_cm = count.license_cm;
            userData[0].email_setting = count.email_setting;
            userData[0].boardreporting = count.boardreporting;
            userData[0].clusterreporting = count.clusterreporting;
            userData[0].organisationsettings = count.organisationsettings;

            if (count.logo) {
              userData[0].logo =
                "files/org_logo/" +
                req.session.user[0].organisation_id +
                "/" +
                count.logo;
            }
          }
          res.json(userData);
        });
      } else {
        res.json(userData);
      }
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    userData.push(new Logindetails(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Login");
  request.addParameter("Username", TYPES.VarChar, data.name);
  request.addParameter("Password", TYPES.VarChar, data.password);
  request.addParameter("Useragent", TYPES.VarChar, data.useragent);
  request.addParameter("Lastlogintime", TYPES.VarChar, lastlogintime);
  request.addParameter("Lastattempttime", TYPES.VarChar, lastattempttime);
  request.addParameter("Timep5", TYPES.VarChar, timep5);
  request.addParameter("Loginip", TYPES.VarChar, loginip);
  dbConnector.callProcedure(request);
  client.hgetall("session_details", function (err, object) {
    global.username = object.username;
  });
}

function passwordchecking(req, res, data) {
  var userData = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      if (userData[0].message === "password exist") {
        res.json([{ value: true }]);
      } else {
        res.json([{ value: false }]);
      }
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    userData.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Passwordchecking");
  request.addParameter("Username", TYPES.VarChar, data.name);
  request.addParameter("Password", TYPES.VarChar, data.password);
  dbConnector.callProcedure(request);
  client.hgetall("session_details", function (err, object) {
    global.username = object.username;
  });
}
function createuser(req, res, data, statementName) {
  var products = [];
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.session.ipaddress;
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      if (products[0].message === "Added sucessfully") {
        res.json(products);
        UserCreateMail(
          req,
          res,
          products[0].message,
          req.body.passwordsend,
          req.body.email,
          req.body.firstname,
          req.body.username,
        );
      } else {
        res.json(products);
      }
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("Username", TYPES.VarChar, data.name);
  request.addParameter("Password", TYPES.VarChar, data.password);
  request.addParameter("Firstname", TYPES.VarChar, data.firstname);
  request.addParameter("Lastname", TYPES.VarChar, data.lastname);
  request.addParameter("Email", TYPES.VarChar, data.email);
  request.addParameter("Role", TYPES.VarChar, data.role);

  request.addParameter("Organisation_id", TYPES.VarChar, data.organisationid);
  request.addParameter("Active", TYPES.VarChar, data.active);
  if (statementName === "Create") {
    request.addParameter("Admin", TYPES.VarChar, data.admin);
    request.addParameter("Superuser", TYPES.VarChar, data.superuser);
    request.addParameter("Description", TYPES.VarChar, data.description);
    request.addParameter(
      "adminlibraryaccess",
      TYPES.VarChar,
      req.body.adminlibraryaccess,
    );
    if (req.body.added_by === "user") {
      request.addParameter("added_by", TYPES.VarChar, req.body.added_by);
    }
    request.addParameter("Role_id", TYPES.VarChar, data.roleid);
  } else if (statementName === "addorguser") {
    request.addParameter("Role_id", TYPES.Int, data.role_id);
  }

  request.addParameter("Createdby", TYPES.VarChar, req.session.user[0].id);
  request.addParameter("Createddate", TYPES.VarChar, isodate);
  request.addParameter("Createdip", TYPES.VarChar, ip);
  request.addParameter("settings", TYPES.VarChar, req.body.settings);

  dbConnector.callProcedure(request);
}

function editorgUser(req, res, data) {
  var products = [];
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.session.ipaddress;
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      res.json(products);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "editorgUser");
  request.addParameter("Username", TYPES.VarChar, data.name);
  request.addParameter("id", TYPES.VarChar, req.body.User_id);
  request.addParameter("Firstname", TYPES.VarChar, data.firstname);
  request.addParameter("Lastname", TYPES.VarChar, data.lastname);
  request.addParameter("Email", TYPES.VarChar, data.email);
  request.addParameter("Role", TYPES.VarChar, data.role);
  request.addParameter("Organisation_id", TYPES.VarChar, data.organisationid);
  request.addParameter("Active", TYPES.VarChar, data.active);
  request.addParameter("Updateddate", TYPES.VarChar, isodate);
  request.addParameter("Updatedby", TYPES.VarChar, req.session.user[0].id);
  request.addParameter("Updatedip", TYPES.VarChar, ip);
  request.addParameter("settings", TYPES.VarChar, req.body.settings);
  dbConnector.callProcedure(request);
}
function deleteorguser(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err2, rowCount) {
    if (err2) {
      console.log(err2);
      res.status(500).json({ error: err2 });
    } else {
      dbConnector.closeConnection(request.__connection);
      res.json(products);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "deleteorguser");
  request.addParameter("id", TYPES.VarChar, req.body.User_id);
  request.addParameter("Role_id", TYPES.VarChar, req.body.roleid);
  request.addParameter(
    "Organisation_id",
    TYPES.VarChar,
    req.body.organisationid,
  );
  dbConnector.callProcedure(request);
}

function organisationlist(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Orgdetails(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Organisationlist");
  dbConnector.callProcedure(request);
}
function roledefinition(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err3, rowCount) {
    if (err3) {
      console.log(err3);
      res.status(500).json({ error: err3 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.roledefinition(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "roledefinition");
  if (req.body.module) {
    request.addParameter("module", TYPES.VarChar, req.body.module);
  }
  dbConnector.callProcedure(request);
}
function userrolesbyorg(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err4, rowCount) {
    if (err4) {
      console.log(err4);
      res.status(500).json({ error: err4 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.userrolesbyorg(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "userrolesbyorg");
  request.addParameter(
    "orgid",
    TYPES.VarChar,
    req.session.user[0].organisation_id,
  );
  dbConnector.callProcedure(request);
}
// getEncryptedPassword = function(password, salt) {
function getEncryptedPassword(password, salt2) {
  // var salt = "";
  // salt = salt.replace("$", "");
  // var sum = require("crypto")
  //   .createHash("sha512")
  //   .update(password + salt)
  //   .digest("hex");
  // return "$6$" + salt + "$" + sum;
  return password;
}
function listusers(req, res, product, statementName) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      if (product.searchkey !== "") {
        Commontbfields.getRecordCount(
          req,
          res,
          product,
          "dbo.Userlogin",
          "Search",
          function (count) {
            // calls for getting the row count
            res.json([
              { users: products, count: count, perpage: product.perpage },
            ]); // sending the response
            dbConnector.closeConnection(request.__connection);
          },
        );
      } else {
        Commontbfields.getRecordCount(
          req,
          res,
          product,
          "dbo.Userlogin",
          "Count",
          function (count) {
            // calls for getting the row count
            res.json([
              { users: products, count: count, perpage: product.perpage },
            ]); // sending the response
            dbConnector.closeConnection(request.__connection);
          },
        );
      }
    }
  });
  request.on("row", function (columns) {
    if (statementName === "Accessattempts") {
      products.push(new User.Accessattempts(columns));
    } else {
      products.push(new User.Userlist(columns));
    }
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("Pagenumber", TYPES.VarChar, product.pageno);
  request.addParameter("Pagesize", TYPES.VarChar, product.perpage);
  request.addParameter("sort", TYPES.VarChar, product.sort);
  request.addParameter("sorder", TYPES.VarChar, product.sorder);
  request.addParameter("Searchkey", TYPES.VarChar, product.searchkey);
  dbConnector.callProcedure(request);
}
function listorgusers(req, res, product) {
  var products = [];
  var count = 0;
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      res.json([{ users: products, count: count, perpage: product.perpage }]);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Selectorguser(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Selectorguser");
  request.addParameter("Pagenumber", TYPES.VarChar, product.pageno);
  request.addParameter("Pagesize", TYPES.VarChar, product.perpage);
  request.addParameter("sort", TYPES.VarChar, product.sort);
  request.addParameter("sorder", TYPES.VarChar, product.sorder);
  request.addParameter("Searchkey", TYPES.VarChar, product.searchkey);
  request.addParameter(
    "Organisation_id",
    TYPES.VarChar,
    req.session.user[0].organisation_id,
  );
  dbConnector.callProcedure(request);
}

function loggindetails(req, res, product) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      if (product.searchkey !== "") {
        loggindetailsCountsearch(
          req,
          res,
          product,
          "loggindetailsCountsearch",
          function (count) {
            // calls for getting the row count
            res.json([
              { users: products, count: count, perpage: product.perpage },
            ]); // sending the response
            dbConnector.closeConnection(request.__connection);
          },
        );
      } else {
        loggindetailsCountsearch(
          req,
          res,
          product,
          "loggindetailsCount",
          function (count) {
            // calls for getting the row count
            res.json([
              { users: products, count: count, perpage: product.perpage },
            ]); // sending the response
            dbConnector.closeConnection(request.__connection);
          },
        );
      }
    }
  });
  request.on("row", function (columns) {
    products.push(new User.loggindetails(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "loggindetails");
  request.addParameter("Pagenumber", TYPES.VarChar, product.pageno);
  request.addParameter("Pagesize", TYPES.VarChar, product.perpage);
  request.addParameter("sort", TYPES.VarChar, product.sort);
  request.addParameter("sorder", TYPES.VarChar, product.sorder);
  request.addParameter("Searchkey", TYPES.VarChar, product.searchkey);
  dbConnector.callProcedure(request);
}
function loggindetailsCountsearch(req, res, product, statementName, cb) {
  var record = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      return cb(record[0].count);
    }
  });
  request.on("row", function (columns) {
    record.push(new recordcount(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  if (statementName === "loggindetailsCountsearch") {
    request.addParameter("Searchkey", TYPES.VarChar, product.searchkey);
  }

  dbConnector.callProcedure(request);
}
function updateuser(req, res, data) {
  var products = [];
  var myJsonString;
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.session.ipaddress;

  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      res.send(myJsonString);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
    myJsonString = JSON.stringify(products);
  });
  request.addParameter("StatementType", TYPES.VarChar, "Update");
  request.addParameter("id", TYPES.Int, data.id);
  request.addParameter("Username", TYPES.VarChar, data.name);
  request.addParameter("Firstname", TYPES.VarChar, data.firstname);
  request.addParameter("Lastname", TYPES.VarChar, data.lastname);
  request.addParameter("Email", TYPES.VarChar, data.email);
  request.addParameter("Role", TYPES.VarChar, data.role);
  request.addParameter("Organisation_id", TYPES.VarChar, data.organisationid);
  request.addParameter("Active", TYPES.VarChar, data.active);
  request.addParameter("Admin", TYPES.VarChar, data.admin);
  request.addParameter(
    "adminlibraryaccess",
    TYPES.VarChar,
    data.adminlibraryaccess,
  );
  request.addParameter("Superuser", TYPES.VarChar, data.superuser);
  request.addParameter("Description", TYPES.VarChar, data.description);
  request.addParameter("Updateddate", TYPES.VarChar, isodate);
  request.addParameter("Updatedby", TYPES.VarChar, req.session.user[0].id);
  request.addParameter("Updatedip", TYPES.VarChar, ip);
  request.addParameter("settings", TYPES.VarChar, req.body.settings);
  dbConnector.callProcedure(request);
}

function deletepopupuser(req, res, data) {
  var i;
  var riskdetails = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      res.json(riskdetails);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    riskdetails.push(new User.deleteriskassociatedwithuser(columns));
  });
  var deletingorgRiskIds = [];
  var deletingcontrolIds = [];
  var cmdeletingcontrolIds = [];
  var controlassessmentIds = [];
  var controltestIds = [];
  var cmControlassessmentIds = [];
  for (i in req.body.userpopupdetails[0]) {
    deletingorgRiskIds.push(req.body.userpopupdetails[0][i].org_risk_id);
  }
  req.body.failed = true;
  for (i in req.body.userpopupdetails[1]) {
    if (req.body.userpopupdetails[1][i].ctype === "control") {
      deletingcontrolIds.push(req.body.userpopupdetails[1][i].control_id);
    }
    if (req.body.userpopupdetails[1][i].ctype === "cm_control") {
      cmdeletingcontrolIds.push(req.body.userpopupdetails[1][i].control_id);
    }
  }
  for (i in req.body.userpopupdetails[2]) {
    if (req.body.userpopupdetails[2][i].type === "assessment") {
      controlassessmentIds.push(req.body.userpopupdetails[2][i].id);
    }
    if (req.body.userpopupdetails[2][i].type === "test") {
      controltestIds.push(req.body.userpopupdetails[2][i].id);
    }
    if (req.body.userpopupdetails[2][i].type === "cm_assessment") {
      cmControlassessmentIds.push(req.body.userpopupdetails[2][i].id);
    }
  }
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.session.ipaddress;
  request.addParameter("StatementType", TYPES.VarChar, "deletepopupuser");
  request.addParameter("id", TYPES.Int, req.body.id);
  request.addParameter(
    "deletingorg_risk_ids",
    TYPES.VarChar,
    deletingorgRiskIds,
  );
  request.addParameter(
    "deletingcontrol_ids",
    TYPES.VarChar,
    deletingcontrolIds,
  );
  request.addParameter(
    "cmdeletingcontrol_ids",
    TYPES.VarChar,
    cmdeletingcontrolIds,
  );
  request.addParameter(
    "controlassessment_ids",
    TYPES.VarChar,
    controlassessmentIds,
  );
  request.addParameter("controltest_ids", TYPES.VarChar, controltestIds);
  request.addParameter(
    "cm_controlassessment_ids",
    TYPES.VarChar,
    cmControlassessmentIds,
  );
  request.addParameter("Createdby", TYPES.VarChar, req.session.user[0].id);
  request.addParameter("Createddate", TYPES.VarChar, isodate);
  request.addParameter("Createdip", TYPES.VarChar, ip);
  dbConnector.callProcedure(request);
}
function deleteuser(req, res, data) {
  var i;
  var riskdetails = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      var allriskids = [];
      var allriskdetails = [];
      var alreadyusingrisks = [];
      for (i in riskdetails) {
        if (riskdetails[i].org_risk_id) {
          allriskids.push(riskdetails[i].org_risk_id);
          allriskdetails.push(riskdetails[i]);
        }
        if (riskdetails[i].alreadyusingrisks) {
          alreadyusingrisks.push(riskdetails[i].alreadyusingrisks);
        }
      }
      allriskids = allriskids.filter(function (el) {
        return alreadyusingrisks.indexOf(el) < 0;
      });
      dbConnector.closeConnection(request.__connection);
      deletequestionuser(req, res, data, allriskids, allriskdetails);
    }
  });
  request.on("row", function (columns) {
    riskdetails.push(new User.deleteriskassociatedwithuser(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Checkingcontrolowners");
  request.addParameter("deleid", TYPES.VarChar, data.id);

  dbConnector.callProcedure(request);
}
function deletequestionuser(req, res, data, allriskids, allriskdetails) {
  var products = [];
  var j;
  var i;
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      var products2 = [];
      for (i in products) {
        if (products[i].org_risk_id) {
          products2.push(products[i].org_risk_id);
        }
      }
      allriskids = allriskids.filter(function (el) {
        return products2.indexOf(el) < 0;
      });
      var finalrisks = [];
      for (i in allriskdetails) {
        for (j in allriskids) {
          if (allriskdetails[i].org_risk_id === allriskids[j]) {
            finalrisks.push(allriskdetails[i]);
          }
        }
      }
      deletecontrolandquestionuser(req, res, data, finalrisks);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.deletecontrolchecking(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "deletecontrolchecking");
  request.addParameter("neworg_risk_ids", TYPES.VarChar, allriskids);
  request.addParameter("deleid", TYPES.VarChar, data.id);
  dbConnector.callProcedure(request);
}

function deletecontrolandquestionuser(req, res, data, finalrisks) {
  var i;
  var j;
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      var allcontrolids = [];
      var alreadyusingcontrols = [];
      var allassessmentids = [];
      var allfinalcontrols = [];
      for (i in products) {
        if (products[i].control_id) {
          allcontrolids.push(products[i].control_id);
          allfinalcontrols.push(products[i]);
        }
        if (products[i].filteredcontrolid) {
          alreadyusingcontrols.push(products[i].filteredcontrolid);
        }
        if (products[i].id) {
          allassessmentids.push(products[i]);
        }
      }
      allcontrolids = allcontrolids.filter(function (el) {
        return alreadyusingcontrols.indexOf(el) < 0;
      });

      var finalcontrols = [];
      for (i in allfinalcontrols) {
        for (j in allcontrolids) {
          if (allfinalcontrols[i].control_id === allcontrolids[j]) {
            finalcontrols.push(allfinalcontrols[i]);
          }
        }
      }
      var result = [finalrisks, finalcontrols, allassessmentids];
      res.json(result);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.deletequestionuser2(columns));
  });
  request.addParameter(
    "StatementType",
    TYPES.VarChar,
    "deletecontrolandquestionuser",
  );
  request.addParameter("deleid", TYPES.VarChar, data.id);
  dbConnector.callProcedure(request);
}
function UserCreateMail(req, res, message, password, email, name, username) {
  var identifier = "NEW_USER";
  var productsUser = [];
  var request = new Request("dbo.EmailtemplateS", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      newuserMail(res, password, message, email, name, username, productsUser);
    }
  });
  request.on("row", function (columns) {
    productsUser.push(new Email.Product2(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Selectidentifier");
  request.addParameter("Identifier", TYPES.VarChar, identifier);
  dbConnector.callProcedure(request);
}
function newuserMail(res, password, message, email, name, username, products) {
  var content = products[0].description;
  content = content.replace("[password]", password);
  content = content.replace("[name]", name);
  content = content.replace("[username]", username);

  var transporter = nodemailer.createTransport(config.smtp_setting);
  var mailOptions = {
    from: config.from_email, // sender address
    to: email, // list of receivers
    subject: products[0].subject, // Subject line
    html: content, // html body
  };
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      products[0].mailmessage = error;
      console.log("error" + error);
    } else {
      products[0].mailmessage = message;
      console.log("Message sent: " + message);
    }
  });
}

function resetPwdmail(req, res, password, message, email, products, name) {
  var identifier = "PWD_FORGOT";
  var productsPwd = [];
  var request = new Request("dbo.EmailtemplateS", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      sendPwdMail(req, res, password, message, email, name, productsPwd);
    }
  });
  request.on("row", function (columns) {
    productsPwd.push(new Email.Product2(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Selectidentifier");
  request.addParameter("Identifier", TYPES.VarChar, identifier);
  dbConnector.callProcedure(request);
}
function sendPwdMail(req, res, password, message, email, name, products) {
  var content = products[0].description;
  content = content.replace("[password]", password);
  content = content.replace("[name]", name);
  var transporter = nodemailer.createTransport(config.smtp_setting);
  var mailOptions = {
    from: config.from_email, // sender address
    to: email, // list of receivers
    subject: products[0].subject, // Subject line
    html: content, // html body
  };
  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
    } else {
      products[0].message = message;
    }
    res.json(products);
  });
}
function usernamechecking(req, res, data, statementName) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      if (products[0].message === "Username not exist") {
        res.json([{ value: true }]);
      } else {
        res.json([{ value: false }]);
      }
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  if (statementName === "Usernamechecking") {
    request.addParameter("UserName", TYPES.VarChar, data.username);
  } else {
    request.addParameter("Email", TYPES.VarChar, data.email);
  }

  dbConnector.callProcedure(request);
}
function resetpassword(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      if (products[0].message === "Username not exist") {
        res.json(products);
      } else {
        resetpassword1(req, res, products[0].message, products[0].messge2);
      }
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Productg(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Username");
  request.addParameter("Email", TYPES.VarChar, req.body.email);
  dbConnector.callProcedure(request);
}

function resetpassword1(req, res, data, name) {
  var password = generator.generate({
    length: 8,
    numbers: true,
  });
  var salt = data;
  var encripted = getEncryptedPassword(password, salt);
  var products = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      resetPwdmail(
        req,
        res,
        password,
        products[0].message,
        req.body.email,
        products,
        name,
      );
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "resetpassword");
  request.addParameter("Email", TYPES.VarChar, req.body.email);
  request.addParameter("Password", TYPES.VarChar, encripted);
  dbConnector.callProcedure(request);
}
function updatepassword(req, res, data) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err5, rowCount) {
    if (err5) {
      console.log(err5);
      res.status(500).json({ error: err5 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Profile(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "updatepassword");
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("username", TYPES.VarChar, req.body.username);
  request.addParameter("Firstname", TYPES.VarChar, req.body.first);
  request.addParameter("Lastname", TYPES.VarChar, req.body.last);
  request.addParameter("type", TYPES.VarChar, req.body.type);
  if (req.body.newpassword) {
    request.addParameter("Password", TYPES.VarChar, req.body.password);
  }
  dbConnector.callProcedure(request);
}
/** Calenderlist api start***/

function listtrackdetails(req, res) {
  var j;
  var start;
  var enddate;
  var riskdetails = [];
  var request = new Request("dbo.Managerisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      for (var k in riskdetails) {
        if (riskdetails[k].riskreviewfrequency) {
          var i;
          var now = new Date();
          now.setUTCHours(0, 0, 0, 0);
          var now2 = new Date(riskdetails[k].riskreviewdate);
          if (riskdetails[k].riskreviewfrequency === "Monthly") {
            i = 30;
          }
          if (riskdetails[k].riskreviewfrequency === "Quarterly") {
            i = 90;
          }
          if (riskdetails[k].riskreviewfrequency === "Half-yearly") {
            i = 180;
          }
          if (riskdetails[k].riskreviewfrequency === "Yearly") {
            i = 365;
          }

          riskdetails[k].riskreviewdatearray = [];
          riskdetails[k].riskreviewdate1array = [];
          riskdetails[k].riskreviewdateformatedarray = [];

          for (
            var d = now2;
            d <= now;
            d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)
          ) {
            var dd = d.getDate();
            var mm = d.getMonth() + 1; // January is 0!
            var yyyy = d.getFullYear();
            if (dd < 10) {
              dd = "0" + dd;
            }
            if (mm < 10) {
              mm = "0" + mm;
            }

            var questiondate2 = yyyy + "-" + mm + "-" + dd;

            var questiondate = mm + "/" + dd + "/" + yyyy;
            var questiondateformated = dd + "/" + mm + "/" + yyyy;

            if (now >= new Date(questiondate)) {
              riskdetails[k].riskreviewdatearray.push(questiondate2);
              riskdetails[k].riskreviewdate1array.push(questiondate);
              riskdetails[k].riskreviewdateformatedarray.push(
                questiondateformated,
              );
              riskdetails[k].refrequency = true;
            }
          }
        } else {
          riskdetails[k].refrequency = false;
        }
      }
      var riskdetailsreview = [];
      for (i in riskdetails) {
        if (riskdetails[i].refrequency === true) {
          for (j in riskdetails[i].riskreviewdatearray) {
            riskdetails[i].riskreviewdate =
              riskdetails[i].riskreviewdatearray[j];
          }
          for (j in riskdetails[i].riskreviewdate1array) {
            riskdetails[i].riskreviewdate1 =
              riskdetails[i].riskreviewdate1array[j];
          }
          for (j in riskdetails[i].riskreviewdateformatedarray) {
            riskdetails[i].riskreviewdateformated =
              riskdetails[i].riskreviewdateformatedarray[j];
          }
        }
      }
      if (req.body.monthperiod) {
        start = new Date(req.body.monthperiod.start);
        start.setUTCHours(0, 0, 0, 0);
        enddate = new Date(req.body.monthperiod.enddate);
        enddate.setUTCHours(0, 0, 0, 0);
      } else {
        start = "";
        enddate = "";
      }
      for (i in riskdetails) {
        if (
          riskdetails[i].refrequency === true ||
          riskdetails[i].refrequency === false
        ) {
          if (req.body.monthperiod) {
            if (
              start <= new Date(riskdetails[i].riskreviewdate) &&
              enddate >= new Date(riskdetails[i].riskreviewdate)
            ) {
              riskdetailsreview.push(riskdetails[i]);
            }
          } else {
            if (req.body.date == riskdetails[i].riskreviewdate1) {
              riskdetailsreview.push(riskdetails[i]);
            }
          }
        }
      }
      treatmentscheduleriskreview(req, res, riskdetailsreview);
    }
  });
  request.on("row", function (columns) {
    riskdetails.push(new User.calendarriskreview(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "calendarriskreview");
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  request.addParameter("userid", TYPES.VarChar, req.body.id);
  dbConnector.callProcedure(request);
}
function treatmentscheduleriskreview(req, res, riskdetailsreview) {
  var products = [];
  var request = new Request("dbo.Managerisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      riskdetailsreview = riskdetailsreview.concat(products);
      riskdetailsreview = riskdetailsreview.reduce(function (p, c) {
        c.type = "risk_review";
        if (
          !p.some(function (el) {
            return el.descript === c.descript;
          })
        )
          p.push(c);
        return p;
      }, []);
      res.json(riskdetailsreview);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.calendarriskreview(columns));
  });
  request.addParameter(
    "StatementType",
    TYPES.VarChar,
    "treatmentscheduleriskreview",
  );
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  request.addParameter("userid", TYPES.VarChar, req.body.id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }
  dbConnector.callProcedure(request);
}
function listcalendertreatmentrisk(req, res, spName, statementName) {
  var products = [];
  var request = new Request(spName, function (err6, rowCount) {
    if (err6) {
      console.log(err6);
      res.status(500).json({ error: err6 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.listtratmentdetails(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }
  dbConnector.callProcedure(request);
}
function listcalenderquery(req, res, spName, statementName) {
  var products = [];
  var request = new Request(spName, function (err8, rowCount) {
    if (err8) {
      console.log(err8);
      res.status(500).json({ error: err8 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.listcalenderquery(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }
  dbConnector.callProcedure(request);
}

function answeredquestions(req, res, output, statementName, cb) {
  var answered = [];
  var request = new Request("dbo.Managerisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      for (var i in output) {
        for (var m in answered) {
          if (output[i] && answered[m]) {
            if (
              output[i].control_id === answered[m].control_id &&
              output[i].controlassessmentid ===
                answered[m].controlassessmentid &&
              output[i].startson === answered[m].questioncreateddate &&
              output[i].controltype === answered[m].controltype
            ) {
              output[i].answerstatus = true;
            }
          }
        }
      }
      return cb(output);
    }
  });
  request.on("row", function (columns) {
    answered.push(new User.Answeredquestions(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Module", TYPES.VarChar, req.body.module);
  dbConnector.callProcedure(request);
}
function cmansweredquestions(req, res, output, statementName, cb) {
  var answered = [];
  var request = new Request("dbo.CM_Calendar", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      for (var i in output) {
        for (var m in answered) {
          if (output[i] && answered[m]) {
            if (statementName === "cmtestansweredquestions") {
              if (output[i].type === "issue") {
                if (
                  output[i].control_id === answered[m].control_id &&
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].type === answered[m].type
                ) {
                  output[i].answerstatus = true;
                }
              } else {
                if (
                  output[i].control_id === answered[m].control_id &&
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].startson === answered[m].questioncreateddate &&
                  output[i].type === answered[m].type
                ) {
                  output[i].answerstatus = true;
                }
              }
            } else if (statementName === "taskansweredquestions") {
              if (output[i].type === "issue") {
                if (
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].controltype === answered[m].controltype
                ) {
                  output[i].answerstatus = true;
                }
              } else {
                if (
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].startson === answered[m].questioncreateddate &&
                  output[i].controltype === answered[m].controltype
                ) {
                  output[i].answerstatus = true;
                }
              }
            } else {
              if (output[i].type === "issue") {
                if (
                  output[i].control_id === answered[m].control_id &&
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].controltype === answered[m].controltype
                ) {
                  output[i].answerstatus = true;
                }
              } else {
                if (
                  output[i].control_id === answered[m].control_id &&
                  output[i].controlassessmentid ===
                    answered[m].controlassessmentid &&
                  output[i].startson === answered[m].questioncreateddate &&
                  output[i].controltype === answered[m].controltype
                ) {
                  output[i].answerstatus = true;
                }
              }
            }
          }
        }
      }
      return cb(output);
    }
  });
  request.on("row", function (columns) {
    answered.push(new User.Answeredquestions(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Module", TYPES.VarChar, req.body.module);
  dbConnector.callProcedure(request);
}
function listcalenderriskdetails(req, res, spName, statementName) {
  var products = [];
  var request = new Request(spName, function (err9, rowCount) {
    if (err9) {
      console.log(err9);
      res.status(500).json({ error: err9 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.listcalenderriskdetails(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.control_id);
  if (req.body.controltype) {
    request.addParameter("controltype", TYPES.VarChar, req.body.controltype);
  }
  dbConnector.callProcedure(request);
}
function listcalendercontrols(req, res, statementName) {
  var i;
  var products = [];
  if (
    statementName === "cmlistcalenderpolicies" ||
    statementName === "cmtestlistcalendercontrols" ||
    statementName === "tasklistcalendercontrols" ||
    statementName === "cmlistcalendercontrols"
  ) {
    var spName = "dbo.CM_Calendar";
  } else {
    spName = "dbo.Managerisk";
  }
  var request = new Request(spName, function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      if (statementName === "cmtestlistcalendercontrols") {
        var response = products.reduce(function (p, c) {
          if (
            !p.some(function (el) {
              return (
                el.control_id === c.control_id &&
                el.controlassessmentid === c.controlassessmentid &&
                el.type === c.type &&
                el.startson === c.startson
              );
            })
          ) {
            p.push(c);
          }
          return p;
        }, []);
      } else if (statementName === "tasklistcalendercontrols") {
        response = products;
      } else {
        response = products.reduce(function (p, c) {
          if (
            !p.some(function (el) {
              return (
                el.control_id === c.control_id &&
                el.controlassessmentid === c.controlassessmentid &&
                el.controltype === c.controltype &&
                el.startson === c.startson
              );
            })
          ) {
            p.push(c);
          }
          return p;
        }, []);
      }
      var result = [];
      for (var k in response) {
        var startsondate = new Date(response[k].startsondate);
        var endsondate = new Date(response[k].endsondate);
        if (response[k].repeatfrequency === "Daily") {
          i = 1;
          if (response[k].repeatsnum) {
            i = 1 * response[k].repeatsnum;
          }
        }
        if (response[k].repeatfrequency === "Weekly") {
          i = 7;
          if (response[k].repeatsnum) {
            i = 7 * response[k].repeatsnum;
          }
        }
        if (response[k].repeatfrequency === "Monthly") {
          i = 30;
          if (response[k].repeatsnum) {
            i = 30 * response[k].repeatsnum;
          }
        }
        if (response[k].repeatfrequency === "Yearly") {
          i = 365;
          if (response[k].repeatsnum) {
            i = 365 * response[k].repeatsnum;
          }
        }
        if (response[k].type === "issue") {
          if (statementName === "cmlistcalenderpolicies") {
            result.push({
              id: response[k].id,
              title: response[k].title,
              question: response[k].question,
              endson: response[k].endson,
              startson: response[k].startson,
              startonformated: response[k].startonformated,
              descript: response[k].descript,
              controlassessmentid: response[k].controlassessmentid,
              control_id: response[k].control_id,
              type: response[k].type,
              controltype: response[k].controltype,
              clause_id: response[k].clause_id,
            });
          } else if (statementName === "tasklistcalendercontrols") {
            result.push({
              id: response[k].id,
              title: response[k].title,
              question: response[k].question,
              endson: response[k].endson,
              startson: response[k].startson,
              startonformated: response[k].startonformated,
              descript: response[k].descript,
              controlassessmentid: response[k].controlassessmentid,
              clause_id: response[k].clause_id,
              type: response[k].type,
              controltype: response[k].controltype,
            });
          } else if (statementName === "cmtestlistcalendercontrols") {
            result.push({
              id: response[k].id,
              title: response[k].title,
              question: response[k].question,
              endson: response[k].endson,
              startson: response[k].startson,
              startonformated: response[k].startonformated,
              descript: response[k].descript,
              controlassessmentid: response[k].controlassessmentid,
              control_id: response[k].control_id,
              type: response[k].type,
            });
          } else {
            result.push({
              id: response[k].id,
              title: response[k].title,
              question: response[k].question,
              endson: response[k].endson,
              startson: response[k].startson,
              startonformated: response[k].startonformated,
              descript: response[k].descript,
              controlassessmentid: response[k].controlassessmentid,
              control_id: response[k].control_id,
              type: response[k].type,
              controltype: response[k].controltype,
            });
          }
        } else {
          if (response[k].ends === "Never") {
            var d1 = new Date();
            var year1 = d1.getFullYear();
            var month1 = d1.getMonth();
            var day1 = d1.getDate();
            var endsondateof2years = new Date(year1 + 2, month1, day1);
          } else {
            endsondateof2years = endsondate;
          }
          for (
            var d = startsondate;
            d <= endsondateof2years;
            d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i)
          ) {
            var dd = d.getDate();
            var mm = d.getMonth() + 1; // January is 0!
            var yyyy = d.getFullYear();
            if (dd < 10) {
              dd = "0" + dd;
            }
            if (mm < 10) {
              mm = "0" + mm;
            }
            var questiondate = mm + "/" + dd + "/" + yyyy;
            if (statementName === "cmlistcalenderpolicies") {
              result.push({
                id: response[k].id,
                title: response[k].title,
                question: response[k].question,
                endson: response[k].endson,
                startson: questiondate,
                startonformated: dd + "/" + mm + "/" + yyyy,
                descript: response[k].descript,
                controlassessmentid: response[k].controlassessmentid,
                control_id: response[k].control_id,
                type: response[k].type,
                openfor: response[k].openfor,
                controltype: response[k].controltype,
                clause_id: response[k].clause_id,
              });
            } else if (statementName === "tasklistcalendercontrols") {
              result.push({
                id: response[k].id,
                title: response[k].title,
                question: response[k].question,
                endson: response[k].endson,
                startson: questiondate,
                startonformated: dd + "/" + mm + "/" + yyyy,
                descript: response[k].descript,
                controlassessmentid: response[k].controlassessmentid,
                clause_id: response[k].clause_id,
                type: response[k].type,
                openfor: response[k].openfor,
                controltype: response[k].controltype,
              });
            } else if (statementName === "cmtestlistcalendercontrols") {
              result.push({
                id: response[k].id,
                title: response[k].title,
                question: response[k].question,
                endson: response[k].endson,
                startson: questiondate,
                startonformated: dd + "/" + mm + "/" + yyyy,
                descript: response[k].descript,
                controlassessmentid: response[k].controlassessmentid,
                control_id: response[k].control_id,
                type: response[k].type,
                openfor: response[k].openfor,
              });
            } else {
              result.push({
                id: response[k].id,
                title: response[k].title,
                question: response[k].question,
                endson: response[k].endson,
                startson: questiondate,
                startonformated: dd + "/" + mm + "/" + yyyy,
                descript: response[k].descript,
                controlassessmentid: response[k].controlassessmentid,
                control_id: response[k].control_id,
                type: response[k].type,
                openfor: response[k].openfor,
                controltype: response[k].controltype,
              });
            }
          }
        }
      }
      if (statementName === "testlistcalendercontrols") {
        answeredquestions(
          req,
          res,
          result,
          "testansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "Soc_controlelistcalender") {
        answeredquestions(
          req,
          res,
          result,
          "socansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "soctestlistcalendercontrols") {
        answeredquestions(
          req,
          res,
          result,
          "soctestansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "cmlistcalendercontrols") {
        cmansweredquestions(
          req,
          res,
          result,
          "cmansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "cmlistcalenderpolicies") {
        cmansweredquestions(
          req,
          res,
          result,
          "cmansweredpolicies",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "cmtestlistcalendercontrols") {
        cmansweredquestions(
          req,
          res,
          result,
          "cmtestansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else if (statementName === "tasklistcalendercontrols") {
        cmansweredquestions(
          req,
          res,
          result,
          "taskansweredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      } else {
        answeredquestions(
          req,
          res,
          result,
          "Answeredquestions",
          function (controlwithstatus) {
            res.json(controlwithstatus);
          },
        );
      }
    }
  });
  request.on("row", function (columns) {
    if (statementName === "cmlistcalenderpolicies") {
      products.push(
        new User.listcalendercontrolesdetails(columns, "cmpolicies"),
      );
    } else if (statementName === "tasklistcalendercontrols") {
      products.push(
        new User.listcalendercontrolesdetails(columns, "taskcalender"),
      );
    } else {
      products.push(
        new User.listcalendercontrolesdetails(columns, "ermcalender"),
      );
    }
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Module", TYPES.VarChar, req.body.module);
  dbConnector.callProcedure(request);
}
function helpdeskSubmit(req, res) {
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.body.ipaddress;
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      res.json([{ result: "success" }]);
      helpdeskMail(req, res);
    }
  });
  request.on("row", function (columns) {
    // This is intentional
  });
  request.addParameter("StatementType", TYPES.VarChar, "helpdesk_submit");
  request.addParameter("createddate", TYPES.VarChar, isodate);
  request.addParameter("createdip", TYPES.VarChar, ip);
  request.addParameter("Name", TYPES.VarChar, req.body.name);
  request.addParameter("Email", TYPES.VarChar, req.body.email);
  request.addParameter("Subject", TYPES.VarChar, req.body.subject);
  request.addParameter("Issues", TYPES.VarChar, req.body.issues);
  dbConnector.callProcedure(request);
}

function helpdeskMail(req, res) {
  var identifier = "HELP_DESK";
  var products = [];
  var request = new Request("dbo.EmailtemplateS", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      HelpdeskMailsent(req, res, products[0].description);
    }
  });
  request.on("row", function (columns) {
    products.push(new Email.Product2(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "Selectidentifier");
  request.addParameter("Identifier", TYPES.VarChar, identifier);
  dbConnector.callProcedure(request);
}
function HelpdeskMailsent(req, res, description) {
  var name = req.body.name;
  var email = req.body.email;
  var issues = req.body.issues;
  var subject = req.body.subject;
  var toMailid = config.to_email; // receiver mail id
  var content = description;
  content = content.replace("[email]", email);
  content = content.replace("[name]", name);
  content = content.replace("[issues]", issues);

  var transporter = nodemailer.createTransport(config.smtp_setting);
  if (req.file) {
    var path = req.file.path;
    var mailOptions = {
      from: config.from_email,
      to: toMailid,
      subject: subject,
      html: content,
      attachments: [{ path: path }],
    };
  } else {
    mailOptions = {
      from: config.from_email,
      to: toMailid,
      subject: subject,
      html: content,
    };
  }

  transporter.sendMail(mailOptions, function (error, info) {
    if (error) {
      console.log(error);
    } else {
      console.log("Issue Submitted successfully: ");
    }
  });
}
function profileFileUpload(req, res) {
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      profilePic(req, res, function (profilePic2) {
        res.json(profilePic2);
      });
      dbConnector.closeConnection(request.__connection);
    }
  });

  request.addParameter("StatementType", TYPES.VarChar, "profile_fileUpload");
  request.addParameter("filename", TYPES.VarChar, req.file.filename);
  request.addParameter("File", TYPES.VarChar, req.file.originalname);
  request.addParameter("id", TYPES.Int, req.body.userid);
  dbConnector.callProcedure(request);
}

function profilePic(req, res, cb) {
  var controls = [];
  var request = new Request("dbo.Userlogin", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      return cb(controls);
    }
  });
  request.on("row", function (columns) {
    controls.push(new User.profile_pic(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "profile_pic");
  request.addParameter("id", TYPES.VarChar, req.body.userid);
  dbConnector.callProcedure(request);
}

function notificationCount(req, res) {
  var products = [];
  var request = new Request("dbo.Managerisk", function (err10, rowCount) {
    if (err10) {
      console.log(err10);
      res.status(500).json({ error: err10 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.notification_count(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "notification_count");
  request.addParameter("id", TYPES.VarChar, req.body.id);
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  dbConnector.callProcedure(request);
}
function controlsProposed(req, res) {
  var products = [];
  var request = new Request("dbo.Managerisk", function (err11, rowCount) {
    if (err11) {
      console.log(err11);
      res.status(500).json({ error: err11 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.controls_proposed(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "controls_proposed");
  request.addParameter("id", TYPES.VarChar, req.body.id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }

  dbConnector.callProcedure(request);
}
function linktoermDetails(req, res, spName, statementName) {
  var products = [];
  var request = new Request(spName, function (err7, rowCount) {
    if (err7) {
      console.log(err7);
      res.status(500).json({ error: err7 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.linktoerm_details(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, statementName);
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  request.addParameter("risk_moderator", TYPES.VarChar, req.body.id);
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }

  dbConnector.callProcedure(request);
}
function newriskaddedDetails(req, res) {
  var products = [];
  var request = new Request("dbo.Managerisk", function (error6, rowCount) {
    if (error6) {
      console.log(error6);
      res.status(500).json({ error: error6 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.newriskadded_details(columns));
  });
  request.addParameter("StatementType", TYPES.VarChar, "newriskadded_details");
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);

  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }

  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }

  dbConnector.callProcedure(request);
}
function approvedControlsDetails(req, res) {
  var products = [];
  var request = new Request("dbo.Managerisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      assessmentaddedornot(req, res, products);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.approved_controls_details(columns));
  });
  request.addParameter(
    "StatementType",
    TYPES.VarChar,
    "approved_controls_details",
  );
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);

  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }

  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }
  request.addParameter("id", TYPES.VarChar, req.body.id);
  dbConnector.callProcedure(request);
}
function assessmentaddedornot(req, res, products) {
  var j;
  var i;
  var assessment = [];
  var request = new Request("dbo.Organisationrisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      for (i in products) {
        for (j in assessment) {
          if (
            products[i].control_id === assessment[j].control_id &&
            products[i].controltype === assessment[j].type
          ) {
            if (assessment[j].id) {
              products[i].assessmentaddedornot = true;
            }
          }
        }
      }
      var products2 = [];
      for (i in products) {
        if (products[i].assessmentaddedornot !== true) {
          products2.push(products[i]);
        }
      }
      res.json(products2);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    assessment.push(new User.assessmentaddedornot(columns));
  });
  var ermcontrolarray = [];
  var cmcontrolarray = [];
  for (i in products) {
    if (products[i].controltype === "cccontrol") {
      cmcontrolarray.push(products[i].control_id);
    } else if (products[i].controltype === "ermcontrol") {
      ermcontrolarray.push(products[i].control_id);
    }
  }
  var cmcontrolarraytoString;
  var ermcontrolarraytoString;
  if (ermcontrolarray == "") {
    ermcontrolarraytoString = "0";
  } else {
    ermcontrolarraytoString = ermcontrolarray.toString();
  }
  if (cmcontrolarray == "") {
    cmcontrolarraytoString = "0";
  } else {
    cmcontrolarraytoString = cmcontrolarray.toString();
  }
  request.addParameter("StatementType", TYPES.VarChar, "assessmentaddedornot");
  request.addParameter(
    "ermcontrolarray",
    TYPES.VarChar,
    ermcontrolarraytoString,
  );
  request.addParameter("cmcontrolarray", TYPES.VarChar, cmcontrolarraytoString);

  dbConnector.callProcedure(request);
}
function adminlibraryaccessusers(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (error5, rowCount) {
    if (error5) {
      console.log(error5);
      res.status(500).json({ error: error5 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.adminlibraryaccessusers(columns));
  });
  request.addParameter(
    "StatementType",
    TYPES.VarChar,
    "adminlibraryaccessusers",
  );
  dbConnector.callProcedure(request);
}

function insertadminlibraryaccess(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (error4, rowCount) {
    if (error4) {
      console.log(error4);
      res.status(500).json({ error: error4 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.Product(columns));
  });
  var isodate = new Date().toISOString().slice(0, 19).replace("T", " ");
  var ip = req.session.ipaddress;
  request.addParameter(
    "StatementType",
    TYPES.VarChar,
    "insertadminlibraryaccess",
  );
  request.addParameter("Userid", TYPES.VarChar, req.body.userid);
  request.addParameter("Organisation_id", TYPES.VarChar, req.body.org_id);
  request.addParameter("Createdby", TYPES.VarChar, req.session.user[0].id);
  request.addParameter("Createddate", TYPES.VarChar, isodate);
  request.addParameter("Createdip", TYPES.VarChar, ip);
  dbConnector.callProcedure(request);
}

function getOrgdetailsbyuser(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (error3, rowCount) {
    if (error3) {
      console.log(error3);
      res.status(500).json({ error: error3 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.get_orgdetailsbyuser(columns));
  });

  request.addParameter("StatementType", TYPES.VarChar, "get_orgdetailsbyuser");
  request.addParameter("Userid", TYPES.VarChar, req.body.Userid);
  dbConnector.callProcedure(request);
}
function roleofuser(req, res) {
  var products = [];
  var request = new Request("dbo.Userlogin", function (err2, rowCount) {
    if (err2) {
      console.log(err2);
      res.status(500).json({ error: err2 });
    } else {
      res.json(products);
      dbConnector.closeConnection(request.__connection);
    }
  });
  request.on("row", function (columns) {
    products.push(new User.roleofuser(columns));
  });

  request.addParameter("StatementType", TYPES.VarChar, "roleofuser");
  request.addParameter("roleid", TYPES.VarChar, req.body.roleid);
  dbConnector.callProcedure(request);
}

function proposedriskdetails(req, res) {
  var riskdetails = [];
  var request = new Request("dbo.Managerisk", function (err, rowCount) {
    if (err) {
      console.log(err);
      res.status(500).json({ error: err });
    } else {
      dbConnector.closeConnection(request.__connection);
      res.json(riskdetails);
    }
  });

  request.on("row", function (columns) {
    riskdetails.push(new User.proposedriskdetails(columns));
  });
  if (req.body.date) {
    request.addParameter("date", TYPES.VarChar, req.body.date);
  }
  if (req.body.monthperiod) {
    request.addParameter(
      "startdate",
      TYPES.VarChar,
      req.body.monthperiod.start,
    );
    request.addParameter(
      "enddate",
      TYPES.VarChar,
      req.body.monthperiod.enddate,
    );
  }
  request.addParameter("StatementType", TYPES.VarChar, "proposedriskdetails");
  request.addParameter("Orgid", TYPES.VarChar, req.body.org_id);
  request.addParameter("userid", TYPES.VarChar, req.body.id);
  dbConnector.callProcedure(request);
}

/** Calenderlist api end***/
var controller = {
  login: function (req, res) {
    var salt = req.body.username;
    var encripted = getEncryptedPassword(req.body.password, salt);
    var data = {
      name: req.body.username,
      password: encripted,
      useragent: req.body.useragent,
    };

    client.hmset("session_details", {
      username: req.body.username,
      password: req.body.password,
    });

    login(req, res, data);
  },
  resetpassword: function (req, res) {
    resetpassword(req, res);
  },
  createuser: function (req, res) {
    var salt = req.body.username;
    var encripted = getEncryptedPassword(req.body.password, salt);
    var data = {
      name: req.body.username,
      password: encripted,
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      email: req.body.email,
      role: req.body.role,
      active: true,
      admin: true,
      superuser: true,
    };
    console.log("HOLYYYYY");
    if (req.body.secretparam == config.secretparam) {
      createuser(req, res, data, "Create");
    } else {
      res.send("Incorrect Secret Parameter");
    }
  },
  checkSession: function (req, res) {
    var maintenancestatus = [];
    var request = new Request("dbo.Userlogin", function (err, rowCount) {
      if (err) {
        console.log(err);
        res.status(500).json({ error: err });
      } else {
        dbConnector.closeConnection(request.__connection);
        if (req.headers.sessionid == req.session.sessionID) {
          if (req.session.user) {
            if (req.session.user[0].active != "false") {
              req.session.cookie.maxAge = config.maxAge;
              res.json([
                {
                  status: true,
                  sessionID: req.session.sessionID,
                  maintenance: maintenancestatus[0].status,
                },
              ]);
            } else {
              res.json([
                {
                  status: false,
                  message: "NO_SESSION_EXISTS",
                  maintenance: maintenancestatus[0].status,
                },
              ]);
            }
          } else {
            res.json([
              {
                status: false,
                message: "NO_SESSION_EXISTS",
                maintenance: maintenancestatus[0].status,
              },
            ]);
          }
        } else {
          res.json([
            {
              status: false,
              message: "NO_SESSION_EXISTS",
              maintenance: maintenancestatus[0].status,
            },
          ]);
        }
      }
    });
    request.on("row", function (columns) {
      maintenancestatus.push(new User.Maintenance(columns));
    });
    request.addParameter("StatementType", TYPES.VarChar, "Maintenance");
    dbConnector.callProcedure(request);
  },
  logout: function (req, res) {
    req.session.destroy();
    res.send([{ status: true, message: "SESSION_END" }]);
  },
  createuserfrompage: function (req, res) {
    var salt = req.body.username;
    var password = generator.generate({
      length: 8,
      numbers: true,
    });
    req.body.passwordsend = password;
    var encripted = getEncryptedPassword(password, salt);
    var data = {
      name: req.body.username,
      password: encripted,
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      email: req.body.email,
      role: req.body.role,
      roleid: req.body.roleid,
      organisationid: req.body.organisationid,
      active: req.body.active,
      admin: req.body.admin,
      superuser: req.body.superuser,
      description: req.body.description,
      adminlibraryaccess: req.body.adminlibraryaccess,
    };
    createuser(req, res, data, "Create");
  },
  addorguser: function (req, res) {
    var salt = req.body.username;
    var password = generator.generate({
      length: 8,
      numbers: true,
    });
    req.body.passwordsend = password;
    var encripted = getEncryptedPassword(password, salt);
    var data = {
      name: req.body.username,
      password: encripted,
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      email: req.body.email,
      role: req.body.role,
      role_id: req.body.role_id,
      organisationid: req.body.organisationid,
      active: req.body.active,
    };
    if (req.body.User_id) {
      editorgUser(req, res, data);
    } else {
      createuser(req, res, data, "addorguser");
    }
  },
  deleteorguser: function (req, res) {
    deleteorguser(req, res);
  },
  organisationlist: function (req, res) {
    organisationlist(req, res);
  },
  listusers: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
    };
    listusers(req, res, product, "Select");
  },
  accessattempts: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
    };
    listusers(req, res, product, "Accessattempts");
  },
  loggindetails: function (req, res) {
    var product = {
      pageno: req.body.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
    };
    loggindetails(req, res, product);
  },

  updateuser: function (req, res) {
    var data = {
      id: req.params.id,
      name: req.body.username,
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      email: req.body.email,
      role: req.body.role,
      organisationid: req.body.organisationid,
      active: req.body.active,
      admin: req.body.admin,
      superuser: req.body.superuser,
      description: req.body.description,
      adminlibraryaccess: req.body.adminlibraryaccess,
    };
    updateuser(req, res, data);
  },
  deleteuser: function (req, res) {
    var data = {
      id: req.params.id,
    };
    deleteuser(req, res, data);
  },
  usernamechecking: function (req, res) {
    var data = {
      username: req.body.username,
    };
    usernamechecking(req, res, data, "Usernamechecking");
  },
  emailchecking: function (req, res) {
    var data = {
      email: req.body.email,
    };
    usernamechecking(req, res, data, "Emailchecking");
  },
  passwordchecking: function (req, res) {
    var salt = req.body.username;
    var encripted = getEncryptedPassword(req.body.password, salt);
    var data = {
      name: req.body.username,
      password: encripted,
    };
    passwordchecking(req, res, data);
  },
  updatepassword: function (req, res) {
    var salt = req.body.username;

    req.body.password = getEncryptedPassword(req.body.newpassword, salt);

    updatepassword(req, res);
  },
  listtrackdetails: function (req, res) {
    listtrackdetails(req, res);
  },
  listcalendertreatmentrisk: function (req, res) {
    listcalendertreatmentrisk(
      req,
      res,
      "dbo.Managerisk",
      "Tracktreatmentdetails",
    );
  },
  cmlistcalendertreatmentrisk: function (req, res) {
    listcalendertreatmentrisk(
      req,
      res,
      "dbo.CM_Calendar",
      "cmlistcalendertreatmentrisk",
    );
  },
  listcalenderquery: function (req, res) {
    listcalenderquery(req, res, "dbo.Managerisk", "listcalenderquery");
  },
  cmlistcalenderquery: function (req, res) {
    listcalenderquery(req, res, "dbo.CM_Calendar", "cmlistcalenderquery");
  },
  listcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "Controlelistcalender");
  },
  cmlistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "cmlistcalendercontrols");
  },
  cmlistcalenderpolicies: function (req, res) {
    listcalendercontrols(req, res, "cmlistcalenderpolicies");
  },
  cmtestlistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "cmtestlistcalendercontrols");
  },
  tasklistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "tasklistcalendercontrols");
  },
  soclistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "Soc_controlelistcalender");
  },
  testlistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "testlistcalendercontrols");
  },
  soctestlistcalendercontrols: function (req, res) {
    listcalendercontrols(req, res, "soctestlistcalendercontrols");
  },
  roledefinition: function (req, res) {
    roledefinition(req, res);
  },
  userrolesbyorg: function (req, res) {
    userrolesbyorg(req, res);
  },
  listcalenderriskdetails: function (req, res) {
    listcalenderriskdetails(
      req,
      res,
      "dbo.Managerisk",
      "listcalenderriskdetails",
    );
  },
  cmlistcalenderriskdetails: function (req, res) {
    listcalenderriskdetails(
      req,
      res,
      "dbo.CM_Calendar",
      "cmlistcalenderriskdetails",
    );
  },
  helpdesk_submit: function (req, res) {
    helpdeskSubmit(req, res);
  },
  profile_fileUpload: function (req, res) {
    profileFileUpload(req, res);
  },
  notification_count: function (req, res) {
    notificationCount(req, res);
  },
  controls_proposed: function (req, res) {
    controlsProposed(req, res);
  },
  linktoerm_details: function (req, res) {
    linktoermDetails(req, res, "dbo.Internalaudit", "linktoerm_details");
  },
  cmlinktoerm_details: function (req, res) {
    linktoermDetails(req, res, "dbo.CM_Calendar", "cmlinktoerm_details");
  },
  newriskadded_details: function (req, res) {
    newriskaddedDetails(req, res);
  },
  approved_controls_details: function (req, res) {
    approvedControlsDetails(req, res);
  },
  listorgusers: function (req, res) {
    var product = {
      pageno: req.params.page_no,
      perpage: global.perpage,
      sort: req.body.sort,
      sorder: req.body.sorder,
      searchkey: req.body.searchkey,
    };
    listorgusers(req, res, product);
  },
  adminlibraryaccessusers: function (req, res) {
    adminlibraryaccessusers(req, res);
  },
  insertadminlibraryaccess: function (req, res) {
    insertadminlibraryaccess(req, res);
  },
  get_orgdetailsbyuser: function (req, res) {
    getOrgdetailsbyuser(req, res);
  },
  deletepopupuser: function (req, res) {
    deletepopupuser(req, res);
  },
  roleofuser: function (req, res) {
    roleofuser(req, res);
  },
  proposedriskdetails: function (req, res) {
    proposedriskdetails(req, res);
  },
};
module.exports = controller;
