function getEncryptedPassword(password, salt2) {
  var salt = "";
  salt = salt.replace("$", "");
  var sum = require("crypto")
    .createHash("sha512")
    .update(password + salt)
    .digest("hex");
  return "$6$" + salt + "$" + sum;
}

// Generate hash for pass@123
const hash = getEncryptedPassword("test123", "");
console.log("Hash for pass@123:");
console.log(hash);
