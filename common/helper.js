const phoneVerification = require('awesome-phonenumber');
function createResponse(statusCode, message) {
    return {
        statusCode: statusCode,
        body: JSON.stringify(message)
    };
}



function isPhoneNumberValid(phoneNumber) {
    let isPhoneValid = new phoneVerification(phoneNumber);
    if (!isPhoneValid.isValid()) {
        return { 'code': 'PHONE_NOT_VALID', 'error': 'Please Enter a Valid Phone Number' };
    }
}

function randomString(length, chars) {
    let result = '';
    for (let i = length; i > 0; --i) result += chars[Math.round(Math.random() * (chars.length - 1))];
    return result;
}


module.exports = {
    createResponse,
    isPhoneNumberValid,
    randomString
}
