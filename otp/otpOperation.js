
const axios = require("axios");
const { createResponse, isPhoneNumberValid } = require('../common/helper');
const API_KEY = "336719AH0LHqoWGG5f1a59daP1";
const SENDER_ID = "Food-App";
const tokenSecret = "token-123";
const msg91 = require("msg91")(API_KEY, SENDER_ID, "4");
const otpGenerator = require("otp-generator");
const jwt = require('jsonwebtoken');
const dynamoOperations = require('../common/dynamo');
// Send OTP
module.exports.sendOTP = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    let { phoneNumber, requestType } = reqBody;
    console.log("event is ", reqBody);
    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }
    if (!phoneNumber) {
        return createResponse(400, { "message": "phoneNumber cannot be empty!" });
    }

    try {
        var otpToSend = otpGenerator.generate(4, { digits: true, upperCase: false, specialChars: false, alphabets: false });
        console.log("OTP to send", otpToSend);
        var token = jwt.sign({ otp: otpToSend }, tokenSecret, { expiresIn: 300 });
        console.log("token is ", token);
        msg91.send(phoneNumber, otpToSend, function (err, response) {
            console.log(response);
        });

        await dynamoOperations.saveToken(phoneNumber, token, "msg91", "sent");
        return createResponse(200, { "message": "OTP Sent" });
    } catch (e) {
        return createResponse(500, { "message": "OTP Not Sent" });
    }
};


// Verify OTP 

module.exports.verifyOTP = async (phoneNumber, otpValue) => {
    console.log("inside verifyOTP");
    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    console.log("checkphonenUMBER", checkPhoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }
    let data = await dynamoOperations.getToken(phoneNumber);
    console.log("dats ts ", data);
    let token = data.Item && data.Item.token;
    console.log("toke nis ", token);
    let decoded;
    try {
        decoded = jwt.verify(token, tokenSecret);
        let isMatch = decoded && decoded.otp && decoded.otp == otpValue;
        console.log("decoded is " , decoded , otpValue);
        if (isMatch) {
            return createResponse(200, { "message": "OTP Verified" });
        }
    } catch (e) {
        return createResponse(200, { "message": "Cannot verify OTP" });
    }
};





