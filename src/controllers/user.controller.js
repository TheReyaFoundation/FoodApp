let AWS = require("aws-sdk");
let uuid = require('uuid');
let docClient = new AWS.DynamoDB.DocumentClient();
exports.registerUser = async (req, res, type) => {
    let queryParams = {
        TableName : "User",
        FilterExpression: "#phone = :number",
        ExpressionAttributeNames:{
            "#phone": "phone_number"
        },
        ExpressionAttributeValues: {
            ":number": req.body.number
        }
    };
    console.log("queryParams", queryParams)
    docClient.scan(queryParams, function(err, data) {
        if (err) {
            console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "Unable to query",
                data: data
            });
        } else {
            console.log("Query succeeded.");
            if (data.Items && data.Items.length>0) {
                data.Items.forEach(function (item) {
                    console.log(" -", item);
                });
                res.status(400).send({
                    message: "user already exist",
                    data: data
                });
            }else{
                createUser(req, res, type)
            }
        }
    });
}

exports.getUser = async (req, res) => {
    let queryParams = {
        TableName : "User",
        FilterExpression: "#phone = :number",
        ExpressionAttributeNames:{
            "#phone": "phone_number"
        },
        ExpressionAttributeValues: {
            ":number": req.body.number?req.body.number:req.params.phone
        }
    };
    console.log("queryParams", queryParams)
    docClient.scan(queryParams, function(err, data) {
        if (err) {
            console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "Unable to query",
                data: data
            });
        } else {
            console.log("Query succeeded.");
            if (data.Items && data.Items.length>0) {
                data.Items.forEach(function (item) {
                    console.log(" -", item);
                });
                res.status(200).send({
                    message: "login successful",
                    data: data.Items[0]
                });
            }else{
                res.status(400).send({
                    message: "user does not exist",
                    data: data
                });
            }
        }
    });
}

createUser = async(req, res, type) =>{
    let params = {
        TableName: "User",
        Item: {
            "userId": uuid.v4(),
            "phone_number":  req.body.number,
            "type": type,
            "appId":req.body.appId
        }
    };
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='phone_number' && key!=='type' && key!=='appId' && key!=='otp' && key!=='number') {
            params.Item[key] = req.body[key]
        }
    })
    //let dataToSend
    await docClient.put(params, function(err, data) {
        if (err) {
            console.error("Unable to add service provider", req.body.number, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "registration unsuccessful",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("PutItem succeeded:", req.body.number);
            res.status(200).send({
                message: "registration successful",
                data: data
            });
        }
    });
}

exports.updateUser = async(req, res) =>{
    let queryExp = "set "
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='phone_number' && key!=='type' && key!=='appId' && key!=='otp' && key!=='number') {
            queryExp+= key + "=:" + key + "," //params.Item[key] = req.body[key]
        }
    })
    queryExp = queryExp.slice(0, queryExp.lastIndexOf(","))
    let params = {
        TableName: "User",
        Key:{
            "userId": req.params.userId,
            "phone_number": req.body.number
        },
        UpdateExpression: queryExp,
        ExpressionAttributeValues:{},
        ReturnValues:"ALL_NEW"
    };
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='phone_number' && key!=='type' && key!=='appId' && key!=='otp' && key!=='number') {
            params.ExpressionAttributeValues[":" + key]=req.body[key]//params.Item[key] = req.body[key]
        }
    })
    console.log("updated params", params)
    //let dataToSend
    await docClient.update(params, function(err, data) {
        if (err) {
            console.error("Unable to add service provider", req.body.number, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "update unsuccessful",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("update succeeded:", req.body.number);
            res.status(200).send({
                message: "update successful",
                data: data.Attributes
            });
        }
    });
}