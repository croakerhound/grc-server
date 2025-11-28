var ConnectionPool = require("tedious-connection-pool");
var Connection = require("tedious").Connection;
var config = require("../config/db")();

var pool = new ConnectionPool(config.poolConfig, config.connectionConfig);
var connector = {
  executeRequest: function (request) {
    console.log("EXECUTE REQ");
    pool.acquire(function (err, connection) {
      if (!err) {
        request.__connection = connection;
        connection.execSql(request);
      } else {
        console.log(
          "An error has ocurred while connecting to SQL Server. %s",
          err,
        );
        request.callback(err);
      }
    });
  },
  // callProcedure: function (request) {
  //   console.log("CALL PROCEDURE");
  //   pool.acquire(function (err, connection) {
  //     if (!err) {
  //       request.__connection = connection;
  //       connection.callProcedure(request);
  //     } else {
  //       console.log(
  //         "An error has ocurred while connecting to SQL Server. %s",
  //         err,
  //       );
  //       request.callback(err);
  //     }
  //   });
  // },
  callProcedure: function (request) {
    console.log("CALL PROCEDURE");

    pool.acquire(function (err, connection) {
      if (err) {
        console.error("❌ SQL CONNECTION ERROR:");
        console.error("Message:", err.message);
        console.error("Code:", err.code);
        console.error("Stack:", err.stack);
        return request.callback(err);
      }

      console.log("✔ Connected — calling procedure:", request.parameters);

      request.__connection = connection;
      connection.callProcedure(request);
    });
  },
  closeConnection: function (connection) {
    connection.release();
  },
};

process.once("SIGINT", function () {
  console.log("Closing SQL connections.");
  pool.drain();
});
module.exports = connector;
