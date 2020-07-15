let AWS = require("aws-sdk");
//let credentials = new AWS.SharedIniFileCredentials({profile: 'nexgen-account'});
//AWS.config.credentials = credentials;
AWS.config.update({
    region: "us-west-2",
    //endpoint: "http://localhost:8000"
});

let dynamoDB = new AWS.DynamoDB();

let params = {
    TableName : "User",
    KeySchema: [
        { AttributeName: "userId", KeyType: "HASH"},  //Partition key
        { AttributeName: "phone_number", KeyType: "RANGE"},  //Sort key
        //{ AttributeName: "type", KeyType: "RANGE"},  //Sort key
        //{ AttributeName: "appId", KeyType: "RANGE"}  //Sort key
    ],
    GlobalSecondaryIndexes: [
        {
            IndexName: "phone_number",
            KeySchema: [
                {
                    AttributeName: "phone_number",
                    KeyType: "HASH"
                }
            ],
            Projection: {
                NonKeyAttributes: [ "appId", "type", "userId" ],
                ProjectionType: "INCLUDE"
            },
            ProvisionedThroughput: {
                ReadCapacityUnits: 10,
                WriteCapacityUnits: 10
            }
        },
        {
            IndexName: "phone_number_type",
            KeySchema: [
                {
                    AttributeName: "type",
                    KeyType: "HASH"
                },
                {
                    AttributeName: "phone_number",
                    KeyType: "RANGE"
                }
            ],
            Projection: {
                NonKeyAttributes: [ "type" ],
                ProjectionType: "INCLUDE"
            },
            ProvisionedThroughput: {
                ReadCapacityUnits: 10,
                WriteCapacityUnits: 10
            }
        },
        {
            IndexName: "phone_number_appId",
            KeySchema: [
                {
                    AttributeName: "appId",
                    KeyType: "HASH"
                },
                {
                    AttributeName: "phone_number",
                    KeyType: "RANGE"
                }
            ],
            Projection: {
                NonKeyAttributes: [ "appId" ],
                ProjectionType: "INCLUDE"
            },
            ProvisionedThroughput: {
                ReadCapacityUnits: 10,
                WriteCapacityUnits: 10
            }
        }
    ],
    AttributeDefinitions: [
        { AttributeName: "userId", AttributeType: "S" },
        { AttributeName: "phone_number", AttributeType: "S" },
        { AttributeName: "type", AttributeType: "S" },
        { AttributeName: "appId", AttributeType: "S" }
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