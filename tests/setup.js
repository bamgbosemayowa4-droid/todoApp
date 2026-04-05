const path = require("path");

process.env.MONGOMS_PREFER_GLOBAL_PATH = "0";
process.env.MONGOMS_DOWNLOAD_DIR = path.join(__dirname, ".cache", "mongodb-binaries");
process.env.MONGOMS_TMP_DIR = path.join(__dirname, ".cache", "mongodb-tmp");

jest.setTimeout(30000);
