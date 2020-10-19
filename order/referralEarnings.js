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
        let earningsResponse = {}
        let makeEarningsResponse = {}
        let totalReferralEarning = 0
        let totalReferralPaid = 0
        let referredUsers = []
        let index = 0
        for(let Item in earnings.Items){
            totalReferralEarning = totalReferralEarning + Item.commission
            if(makeEarningsResponse[Item.commissionForUserId]){
                let i = makeEarningsResponse[Item.commissionForUserId]
                earningsResponse['referredUsers'][i]['totalReferralAmount'] = earningsResponse['referredUsers'][i]['totalReferralAmount'] + Item.commission
            }else{
                makeEarningsResponse[Item.commissionForUserId] = index
                earningsResponse['referredUsers'][index] = {
                    userName: Item.commissionForUserName,
                    userType: Item.commissionForUserType,
                    userId: Item.commissionForUserId,
                    totalReferralAmount: Item.commission,
                }
                index++
            }
        }
        earningsResponse['totalReferralEarning'] = totalReferralEarning
        earningsResponse['totalReferralPaid'] = totalReferralPaid

        return createResponse(200, {"message": "get earnings successful", earnings: earningsResponse});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}