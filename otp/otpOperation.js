
const axios = require("axios");
const { createResponse , isPhoneNumberValid } = require('../common/helper');

// Send OTP
module.exports.sendOTP = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    let { phoneNumber, requestType } = reqBody;
    console.log("event is ", reqBody);
    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    console.log("dkjsfkdjsfh" , checkPhoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }
    if (!phoneNumber) {
        return createResponse(400, { "message": "phoneNumber cannot be empty!" });
    }
    const sendOtp = {
        phoneNumber,
        requestType
    }
    console.log("req sent", sendOtp);
    try {
        let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", sendOtp);
        console.log(response.data);
        return createResponse(200, { "message": "OTP Sent" });
    } catch (e) {
        return createResponse(500, { "message": "OTP Not Sent" });
    }
};


// Verify OTP 

module.exports.verifyOTP = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    console.log("event is ", reqBody);
    let { phoneNumber, otpValue, requestType } = reqBody;
    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    console.log("checkphonenUMBER" , checkPhoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }
    const verifyOtp = {
        phoneNumber,
        otpValue,
        requestType
    }
    console.log("req sent", verifyOtp)
    try {
        let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
        return createResponse(200, { "message": response.data });
    } catch (e) {
        return createResponse(200, { "message": "Cannot verify OTP" });
    }
};





