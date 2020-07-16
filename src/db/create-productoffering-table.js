let AWS = require("aws-sdk");
//let credentials = new AWS.SharedIniFileCredentials({profile: 'nexgen-account'});
//AWS.config.credentials = credentials;
AWS.config.update({
    region: "us-west-2",
    //endpoint: "http://localhost:8000"
});

let dynamoDB = new AWS.DynamoDB();

let params = {
    TableName : "ProductOfferings",
    KeySchema: [
        { AttributeName: "productOfferingId", KeyType: "HASH"},  //Partition key
        { AttributeName: "userId", KeyType: "RANGE"},  //Sort key
        //{ AttributeName: "type", KeyType: "RANGE"},  //Sort key
        //{ AttributeName: "appId", KeyType: "RANGE"}  //Sort key
    ],
    GlobalSecondaryIndexes: [
        {
            IndexName: "userId_name",
            KeySchema: [
                {
                    AttributeName: "userId",
                    KeyType: "HASH"
                },
                {
                    AttributeName: "productName",
                    KeyType: "RANGE"
                }
            ],
            Projection: {
                NonKeyAttributes: [ "price"],
                ProjectionType: "INCLUDE"
            },
            ProvisionedThroughput: {
                ReadCapacityUnits: 10,
                WriteCapacityUnits: 10
            }
        },
        {
            IndexName: "userId_price",
            KeySchema: [
                {
                    AttributeName: "userId",
                    KeyType: "HASH"
                },
                {
                    AttributeName: "price",
                    KeyType: "RANGE"
                }
            ],
            Projection: {
                NonKeyAttributes: [ "productName"],
                ProjectionType: "INCLUDE"
            },
            ProvisionedThroughput: {
                ReadCapacityUnits: 10,
                WriteCapacityUnits: 10
            }
        }
    ],
    AttributeDefinitions: [
        { AttributeName: "productOfferingId", AttributeType: "S" },
        { AttributeName: "userId", AttributeType: "S" },
        { AttributeName: "productName", AttributeType: "S" },
        { AttributeName: "price", AttributeType: "S" }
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