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

module.exports.updateOrder = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    const {productOfferingIds, userId, productOfferingUserIds, reqOrderId } = reqBody
    let { orderId } = event.pathParameters
    if (!reqOrderId || !userId) {
        return createResponse(400, { "message": "userId is Missing" });
    }
    try {
        let orderItem = await dynamoOperations.findOrderById(orderId);
        if (userId === orderItem.Items[0].userId && orderItem.Count > 0) {
            let queryExp = "set "
            Object.keys(reqBody).map((key, index, array) => {
                queryExp += key + "=:" + key + "," //params.Item[key] = req.body[key]
            })
            queryExp = queryExp.slice(0, queryExp.lastIndexOf(","))
            let params = {
                Key: {
                    "orderId": orderId,
                },
                UpdateExpression: queryExp,
                ExpressionAttributeValues: {},
            };
            Object.keys(reqBody).map((key, index, array) => {
                params.ExpressionAttributeValues[":" + key] = reqBody[key]//params.Item[key] = req.body[key]
            })
            let orderResponse = await dynamoOperations.updateOrder(params);
            console.log("Placed Order orderId:", order, orderResponse);

            return createResponse(200, {"message": "order updated successfully", order: orderResponse.Attributes});
        }else{
            return createResponse(400, { "message": "Order does  not exists" });
        }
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