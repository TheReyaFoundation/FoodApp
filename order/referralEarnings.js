const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('../common/dynamo');
const { createResponse } = require('../common/helper')

module.exports.getUserEarnings = async (event, context) => {
    console.log("inside getUserEarnings ");
    let reqBody = JSON.parse(event.body);
    let { userId } = event.pathParameters;
    if (!userId) {
        return createResponse(400, { "message": "userId or providerId  Missing" });
    }
    try {
        let earnings = await dynamoOperations.getReferralEarningsByUser(userId);
        console.log("get user referral earnings:", earnings);

        return createResponse(200, {"message": "get earnings successful", orders: earnings.Items});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}


module.exports.getUserEarningsByDateAndUser = async (event, context) => {
    //console.log("inside getUserEarnings ");
    let reqBody = JSON.parse(event.body);
    console.log("reqBody",reqBody)
    const {startDate, endDate, userId} = reqBody
    if (!userId) {
        return createResponse(400, { "message": "userId or providerId  Missing" });
    }
    try {
        let earnings = await dynamoOperations.getReferralEarningsByDate(startDate, endDate, userId);
        console.log("get user referral earnings:", earnings);

        return createResponse(200, {"message": "get earnings successful", earnings: earnings.Items});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}