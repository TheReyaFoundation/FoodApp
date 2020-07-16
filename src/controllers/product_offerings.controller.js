let AWS = require("aws-sdk");
let uuid = require('uuid');
let docClient = new AWS.DynamoDB.DocumentClient();

exports.addOffering = async (req, res) => {
    if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }
    if (!req.body.userId) {
        res.status(400).send({
            message: "UserId can not be empty!"
        });
        return;
    }
    let params = {
        TableName:"ProductOfferings",
        Item:{
            productOfferingId:uuid.v4(),
            userId:req.body.userId,
            productName:req.body.productName,
            price:req.body.price
        }
    }
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='productName' && key!=='price' && key!=='number') {
            params.Item[key] = req.body[key]
        }
    })
    await docClient.put(params, function(err, data) {
        if (err) {
            console.error("Unable to add offering", req.body.number, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "add offering unsuccessful",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("add offering succeeded:", req.body.number);
            res.status(200).send({
                message: "add offering successful",
                data: data
            });
        }
    });
}

exports.updateOffering = async (req, res) => {
    /*if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }*/
    if (!req.body.userId) {
        res.status(400).send({
            message: "UserId can not be empty!"
        });
        return;
    }
    if (!req.body.productOfferingId) {
        res.status(400).send({
            message: "productOfferingId can not be empty!"
        });
        return;
    }
    let queryExp = "set "
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='productOfferingId' && key!=='phone_number' && key!=='number') {
            queryExp+= key + "=:" + key + "," //params.Item[key] = req.body[key]
        }
    })
    queryExp = queryExp.slice(0, queryExp.lastIndexOf(","))
    let params = {
        TableName:"ProductOfferings",
        Key:{
            "productOfferingId": req.params.productOfferingId,
            "userId": req.body.userId
        },
        UpdateExpression: queryExp,
        ExpressionAttributeValues:{},
        ReturnValues:"ALL_NEW"
    };
    Object.keys(req.body).map((key, index, array) =>{
        if(key!=='userId' && key!=='productOfferingId' && key!=='phone_number' && key!=='number') {
            params.ExpressionAttributeValues[":" + key]=req.body[key]//params.Item[key] = req.body[key]
        }
    })
    await docClient.update(params, function(err, data) {
        if (err) {
            console.error("Unable to update offering", req.body.number, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "update offering unsuccessful",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("update offering succeeded:", req.body.number);
            res.status(200).send({
                message: "update offering successful",
                data: data.Attributes
            });
        }
    });
}

exports.getOffering = async (req, res) => {
    /*if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }*/
    /*if (!req.body.userId) {
        res.status(400).send({
            message: "UserId can not be empty!"
        });
        return;
    }*/
    if (!req.params.productOfferingId) {
        res.status(400).send({
            message: "productOfferingId can not be empty!"
        });
        return;
    }
    let params = {
        TableName:"ProductOfferings",
        KeyConditionExpression: "#productOfferingId = :productOfferingId",
        ExpressionAttributeNames:{
            "#productOfferingId": "productOfferingId"
        },
        ExpressionAttributeValues: {
            ":productOfferingId": req.params.productOfferingId
        }
    };
    await docClient.query(params, function(err, data) {
        if (err) {
            console.error("Unable to update offering", req.body.productOfferingId, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "no offering exist",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("get offering succeeded:", req.body.productOfferingId);
            res.status(200).send({
                message: "get offering successful",
                data: data.Items
            });
        }
    });
}

exports.getOfferingsByUserId = async (req, res) => {
    /*if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }*/
    if (!req.params.userId) {
        res.status(400).send({
            message: "UserId can not be empty!"
        });
        return;
    }
    let params = {
        TableName:"ProductOfferings",
        FilterExpression: "#userId = :userId",
        ExpressionAttributeNames:{
            "#userId": "userId"
        },
        ExpressionAttributeValues: {
            ":userId": req.params.userId
        }
        /*Key:{
            "productOfferingId": req.params.productOfferingId,
            "userId": req.body.userId
        }*/
    };
    await docClient.scan(params, function(err, data) {
        if (err) {
            console.error("Unable to get offerings", req.params.userId, ". Error JSON:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "no offering exist",
                data: data
            });
        } else {
            //dataToSend = data
            console.log("get offering succeeded:", req.params.userId);
            res.status(200).send({
                message: "get offering successful",
                data: data.Items
            });
        }
    });
}