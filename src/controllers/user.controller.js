let AWS = require("aws-sdk");
let uuid = require('uuid');
const fs = require('fs');
let docClient = new AWS.DynamoDB.DocumentClient();
const s3 = new AWS.S3({
    accessKeyId: "",
    secretAccessKey: ""
});
exports.registerUser = async (req, res, type) => {
    let queryParams = {
        TableName: "User",
        FilterExpression: "#phone = :number",
        ExpressionAttributeNames: {
            "#phone": "phone_number"
        },
        ExpressionAttributeValues: {
            ":number": req.body.number
        }
    };
    console.log("queryParams", queryParams)
    docClient.scan(queryParams, function (err, data) {
        if (err) {
            console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "Unable to query",
                data: data
            });
        } else {
            console.log("Query succeeded.");
            if (data.Items && data.Items.length > 0) {
                data.Items.forEach(function (item) {
                    console.log(" -", item);
                });
                res.status(400).send({
                    message: "user already exist",
                    data: data
                });
            } else {
                createUser(req, res, type)
            }
        }
    });
}

exports.getUser = async (req, res) => {
    let queryParams = {
        TableName: "User",
        FilterExpression: "#phone = :number",
        ExpressionAttributeNames: {
            "#phone": "phone_number"
        },
        ExpressionAttributeValues: {
            ":number": req.body.number ? req.body.number : req.params.phone
        }
    };
    console.log("queryParams", queryParams)
    docClient.scan(queryParams, function (err, data) {
        if (err) {
            console.error("Unable to query. Error:", JSON.stringify(err, null, 2));
            res.status(500).send({
                message: "Unable to query",
                data: data
            });
        } else {
            console.log("Query succeeded.");
            if (data.Items && data.Items.length > 0) {
                data.Items.forEach(function (item) {
                    console.log(" -", item);
                });
                res.status(200).send({
                    message: "login successful",
                    data: data.Items[0]
                });
            } else {
                res.status(400).send({
                    message: "user does not exist",
                    data: data
                });
            }
        }
    });
}

createUser = async (req, res, type) => {
    console.log("inside createUser");

    /*if (req.body.userProfilePhoto) {
        uploadFile(req.body.number, req.body.userProfilePhoto, "userProfile");
        userProfilePhoto = getNameofPhoto(req.body.number, req.body.userProfilePhoto, "user_profile");
        console.log("userProfile Photo", userProfilePhoto);
    }
    if (req.body.documentPhoto) {
        uploadFile(req.body.number, req.body.documentPhoto, req.body.documentType);
        documentPhoto = getNameofPhoto(req.body.number, req.body.documentPhoto, req.body.documentType);
        console.log("documentPhoto is ", documentPhoto);
    }

    if (req.body.kitchenVideo) {
        uploadFile(req.body.number, req.body.kitchenVideo, "kitchen_video");
        kitchenVideo = getNameofPhoto(req.body.number, req.body.kitchenVideo, "kitchen_video");
        console.log("Kitche Video is ", documentPhoto);
    }*/
 
    let params = {
        TableName: "User",
        Item: {
            "userId": uuid.v4(),
            "phone_number": req.body.number,
            "type": req.body.type,
            "appId": req.body.appId,
            /*"email": (req.body.email) ? req.body.email.toLowerCase().trim() : null,
            "address": req.body.address,
            "country": req.body.country,
            "state": req.body.state,
            "pinCode": req.body.pincode,
            "profilePhoto": userProfilePhoto,
            "documentType": req.body.documentType,
            "userDocumentPhoto": documentPhoto,
            "kitchenVideo" : kitchenVideo*/
        }
    };
    Object.keys(req.body).map((key, index, array) => {
        if (key !== 'userId' && key !== 'phone_number' && key !== 'type' && key !== 'appId' && key !== 'otp' && key !== 'number') {
           // params.Item[key] = req.body[key]
        }
    })
    //let dataToSend
    await docClient.put(params, function (err, data) {
        console.log("params ar ");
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

exports.updateUser = async (req, res) => {
    let queryExp = "set "
    Object.keys(req.body).map((key, index, array) => {
        if (key !== 'userId' && key !== 'phone_number' && key !== 'type' && key !== 'appId' && key !== 'otp' && key !== 'number') {
            queryExp += key + "=:" + key + "," //params.Item[key] = req.body[key]
        }
    })
    queryExp = queryExp.slice(0, queryExp.lastIndexOf(","))
    let params = {
        TableName: "User",
        Key: {
            "userId": req.params.userId,
            "phone_number": req.body.number
        },
        UpdateExpression: queryExp,
        ExpressionAttributeValues: {},
        ReturnValues: "ALL_NEW"
    };
    Object.keys(req.body).map((key, index, array) => {
        if (key !== 'userId' && key !== 'phone_number' && key !== 'type' && key !== 'appId' && key !== 'otp' && key !== 'number') {
            params.ExpressionAttributeValues[":" + key] = req.body[key]//params.Item[key] = req.body[key]
        }
    })
    console.log("updated params", params)
    //let dataToSend
    await docClient.update(params, function (err, data) {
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



// photo  -  url of the image 
// type  - Type of image (userProfile , aadhaar , voterId , driving License etc )
function getNameofPhoto(phoneNumber, photo, type) {
    console.log("name", photo, type, phoneNumber);
    var parts = photo.split("/");
    var photoName = parts[parts.length - 1];
    photoName = phoneNumber + "_" + type + "_" + photoName;   // +918860433868_voterId_voter.jpeg
    //console.log("0dfdslfjd" , photoName);
    return photoName;
}




const uploadFile = (phoneNumber, fileName, type) => {
    console.log("fileName is", fileName);
    const nameOfPhoto = getNameofPhoto(phoneNumber, fileName, type);
    // Read content from the file
    console.log("name of Photo", nameOfPhoto);
    const fileContent = fs.readFileSync(fileName);
    //console.log("vxdkjfhkdshfkjdhsfhksdj", fileContent);
    let BUCKET_NAME = "foodappimageupload";
    // Setting up S3 upload parameters
    const params = {
        Bucket: BUCKET_NAME,
        Key: nameOfPhoto, // File name you want to save as in S3
        Body: fileContent
    };
    // Uploading files to the bucket
    s3.upload(params, function (err, data) {
        //console.log("data is ", data);
        if (err) {
            throw err;
        }
        //console.log("dta is ", data);
    });

};