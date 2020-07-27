const phoneVerification = require('awesome-phonenumber');
function createResponse(statusCode, message) {
    return {
        statusCode: statusCode,
        body: JSON.stringify(message)
    };
}



function isPhoneNumberValid(phoneNumber) {
    var isPhoneValid = new phoneVerification(phoneNumber);
    if (!isPhoneValid.isValid()) {
        return { 'code': 'PHONE_NOT_VALID', 'error': 'Please Enter a Valid Phone Number' };
    }
}


module.exports = {
    createResponse,
    isPhoneNumberValid
}
