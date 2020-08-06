
require('dotenv').config()


const { createResponse, isPhoneNumberValid } = require('../common/helper');
const API_KEY = process.env.MSG91_API_KEY;
const SENDER_ID = process.env.MSG91_SENDER_ID;
const tokenSecret = process.env.MSG91_tokenSecret;
const msg91 = require("msg91")(API_KEY, SENDER_ID, "4");
const otpGenerator = require("otp-generator");
const jwt = require('jsonwebtoken');
const dynamoOperations = require('../common/dynamo');
// Send OTP
module.exports.sendOTP = async (event, context) => {
    let providerName = "msg91";
    let reqBody = JSON.parse(event.body);
    let { phoneNumber } = reqBody;
    console.log("event is ", reqBody);
    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }
    if (!phoneNumber) {
        return createResponse(400, { "message": "phoneNumber cannot be empty!" });
    }

    
        let otpToSend = otpGenerator.generate(4, { digits: true, upperCase: false, specialChars: false, alphabets: false });
        console.log("otptosEND",otpToSend);
        let appName = "FoodApp"
        let messageToSend = `<#> Your ${appName} Verification Code is ${otpToSend}.`;
        let token = jwt.sign({ otp: otpToSend }, tokenSecret, { expiresIn: 3000 });
        console.log("token is ", token);
        try {
            let otpRes = await new Promise((resolve, reject) => {
                msg91.send(phoneNumber, messageToSend, function (err, response) {
                    if(err){
                        reject(err)
                    }
                    resolve(response)
                });
            });

            console.log("otpRes", otpRes);
            await dynamoOperations.saveToken(phoneNumber, token, providerName, "sent");
            return createResponse(200, { "message": "OTP Sent" });
        } catch (error) {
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
    console.log("data is ", data);
    let token = data.Item && data.Item.token;
    console.log("token is ", token, tokenSecret);
    let decoded;
    try {
        decoded = jwt.verify(token, tokenSecret);
        let isMatch = decoded && decoded.otp && decoded.otp == otpValue;
        console.log("decoded is ", decoded, otpValue);
        if (isMatch) {
            return createResponse(200, { "message": "OTP Verified" });
        } else {
            return createResponse(400, { "message": "Cannot verify OTP" });
        }
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return { statusCode: 400, errorCode: "TokenExpiredError" };
        } else {
            return { statusCode: 400, errorCode: error, message: error.message };
        }

    }
};