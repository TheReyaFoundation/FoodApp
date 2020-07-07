let AWS = require("aws-sdk");
const config = require("./src/config/config")
//let credentials = new AWS.SharedIniFileCredentials({profile: 'nexgen-account'});
//AWS.config.credentials = credentials;
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
//process.env.NODE_ENV = 'development';
AWS.config.update(global.gConfig.dynamoDBConfig)
const app = express();

var corsOptions = {
    origin: global.gConfig.corsOptions
};

app.use(cors(corsOptions));

// parse requests of content-type - application/json
app.use(bodyParser.json());

// parse requests of content-type - application/x-www-form-urlencoded
app.use(bodyParser.urlencoded({ extended: true }));


// simple route
app.get("/", (req, res) => {
    res.json({ message: "Welcome to foody application." });
});

var router = require("./src/routes/router");
app.use('/api/v1', router);
// set port, listen for requests
const PORT = global.gConfig.node_port;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}.`);
});
