const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('../common/dynamo');
const { createResponse } = require('../common/helper');

module.exports.placeOrder = async (reqBody) => {
    console.log("event us " , reqBody);
    console.log(reqBody.orderId);
    const {id, status  } = reqBody
    const {productOfferingId_1, userId  } = reqBody.notes
    if (!productOfferingId_1 || !userId) {
        return createResponse(400, { "message": "userId or productOfferingIds  Missing" });
    }
    try {
        let order = {};
        Object.keys(reqBody).map((key, index, array) => {
            //console.log("key is ", key, reqBody[key]);
            order[key] = reqBody[key];
        });
        order["orderStatus"] = status;
        order["orderId"] = id; 
        order['userId'] = userId;
        console.log("order is " , order);
        //return true ;
        return  order;
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.getProviderOrders = async (event, context) => {
    //let reqBody = JSON.parse(event.body);
    let { providerId } = event.pathParameters;
    //const {productOfferingIds, userId, productOfferingUserIds } = reqBody
    if (!chefId) {
        return createResponse(400, { "message": "userId or productOfferingIds  Missing" });
    }
    try {
        let orderResponse = await dynamoOperations.getProviderOrders(providerId);
        console.log("get chef orders:", orderResponse);

        return createResponse(200, {"message": "all orders if provider", orders: orderResponse});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}