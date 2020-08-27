const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('../common/dynamo');
const { createResponse } = require('../common/helper');

module.exports.placeOrder = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    const {productOfferingIds, userId, productOfferingUserIds } = reqBody
    if (!productOfferingIds || !userId) {
        return createResponse(400, { "message": "userId or productOfferingIds  Missing" });
    }
    try {
        let order = {};
        Object.keys(reqBody).map((key, index, array) => {
            //console.log("key is ", key, reqBody[key]);
            order[key] = reqBody[key];
        });
        order["orderStatus"] = "New"
        order["orderId"] = uuidv4();
        let orderResponse = await dynamoOperations.saveOrder(order);
        console.log("Placed Order orderId:", order, orderResponse);

        return createResponse(200, {"message": "order created successfully", order: order});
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