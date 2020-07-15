let AWS = require("aws-sdk");
//let credentials = new AWS.SharedIniFileCredentials({profile: 'nexgen-account'});
//AWS.config.credentials = credentials;
AWS.config.update({
    region: "us-west-2",
    //endpoint: "http://localhost:8000"
});

let dynamoDB = new AWS.DynamoDB();

let params = {
    TableName : "UserOtp",
    KeySchema: [
        { AttributeName: "phone_number", KeyType: "HASH"},  //Partition key
        { AttributeName: "otp", KeyType: "RANGE"},  //Sort key
    ],
    AttributeDefinitions: [
        { AttributeName: "phone_number", AttributeType: "S" },
        { AttributeName: "otp", AttributeType: "S" },
    ],
    ProvisionedThroughput: {
        ReadCapacityUnits: 10,
        WriteCapacityUnits: 10
    }
};

dynamoDB.createTable(params, function(err, data) {
    if (err) {
        console.error("Unable to create table. Error JSON:", JSON.stringify(err, null, 2));
    } else {
        console.log("Created table. Table description JSON:", JSON.stringify(data, null, 2));
    }
});