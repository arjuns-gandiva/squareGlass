const appJson = require("../app.json");

const packageName: string =
  appJson.expo?.android?.package ?? "host.exp.exponent";
console.log("Android package name:", packageName);
