let AWS = require('aws-sdk');

let smsAttributes = {
    attributes: {
        'DefaultSMSType': 'Transactional', /* highest reliability */
    }
};

const createSNSClient = () => {
    let smsAWSAttr = new AWS.SNS({apiVersion: '2020-03-31'});
    return smsAWSAttr;
}
// Handle promise's fulfilled/rejected states
/*smsAWSAttr.setSMSAttributes(smsAttributes).promise().then(
    function(data) {
        console.log(data);
    }).catch(
    function(err) {
        console.error(err, err.stack);
    });*/

module.exports = {
    createSNSClient
}