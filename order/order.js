const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('../common/dynamo');
const { createResponse } = require('../common/helper');

module.exports.placeOrder = async (reqBody) => {
    console.log("event us " , reqBody);
    //console.log(reqBody.orderId);
    const {razorpayOrderId, status  } = reqBody
    const {products, productOfferingIds, userId  } = reqBody

    if (!products || !userId) {
        return createResponse(400, { "message": "userId or products  Missing" });
    }
    try {
        let order = {};
        Object.keys(reqBody).map((key, index, array) => {
            //console.log("key is ", key, reqBody[key]);
            order[key] = reqBody[key];
        });
        order["orderStatus"] = status;
        order["orderId"] = uuidv4();
        order['userId'] = userId;
        console.log("id",razorpayOrderId)
        order['userOrderId'] = razorpayOrderId.split("").reverse().join("");
        console.log("order is " , order);
        Object.keys(products).map((key, index, array) => {
            let providersProducts = {}
            //console.log("key is ", key, reqBody[key]);
            providersProducts['providerId'] = key;
            providersProducts['productOfferingIds'] = products[key];
            providersProducts['orderId'] = order["orderId"];
            providersProducts['userId'] =  userId;
            providersProducts['userOrderId'] = order['userOrderId'];
            providersProducts['razorPayOrderID'] = razorpayOrderId;
            providersProducts['orderStatus'] = "created";
            providersProducts['createdAt'] =  new Date().toISOString().substr(0,10);
            dynamoOperations.saveProviderOrders(providersProducts);
        });
        //return true ;
        return  order;
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.updateOrder = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    const {productOfferingIds, userId, productOfferingUserIds } = reqBody
    const reqOrderId = reqBody.orderId
    let { orderId } = event.pathParameters
    if (!reqOrderId || !userId) {
        return createResponse(400, { "message": "userId is Missing" });
    }
    try {
        console.log("orderId", orderId)
        let orderItem = await dynamoOperations.findOrderById(orderId);
        console.log("orderItem", orderItem)
        if (userId === orderItem.Items[0].userId && orderItem.Count > 0) {
            console.log("inside ");
            let queryExp = "set "
            Object.keys(reqBody).map((key, index, array) => {
                if(key!="orderId") {
                    queryExp += key + "=:" + key + "," //params.Item[key] = req.body[key]
                }
            })
            queryExp = queryExp.slice(0, queryExp.lastIndexOf(","))
            let params = {
                Key: {
                    "orderId": orderId
                },
                UpdateExpression: queryExp,
                ExpressionAttributeValues: {},
            };
            Object.keys(reqBody).map((key, index, array) => {
                if(key!="orderId") {
                    params.ExpressionAttributeValues[":" + key] = reqBody[key]//params.Item[key] = req.body[key]
                }
            })
            console.log("params are " , params);
            let orderResponse = await dynamoOperations.updateOrder(params);
            console.log("Update Order orderId:", orderResponse);

            return createResponse(200, {"message": "order updated successfully", order: orderResponse.Attributes});
        }else{
            return createResponse(400, { "message": "Order does  not exists" });
        }
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.getOrderByUsertype = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    let { userType } = event.pathParameters;
    //const {productOfferingIds, userId, productOfferingUserIds } = reqBody
    if (!userType) {
        return createResponse(400, { "message": "userType Missing" });
    }
    try {
        let orderResponse
        if(userType==='consumer') {
            orderResponse = await dynamoOperations.getUserOrders(reqBody.userId);
        }
        if(userType==='provider'){
            orderResponse = await dynamoOperations.getProviderOrders(reqBody.providerId);
        }
        console.log("get orders:", orderResponse);

        return createResponse(200, {"message": "all orders of provider", orders: orderResponse.Items});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.getOrderById = async (event, context) => {
    //let reqBody = JSON.parse(event.body);
    let { orderId } = event.pathParameters;
    //const {productOfferingIds, userId, productOfferingUserIds } = reqBody
    if (!orderId) {
        return createResponse(400, { "message": "userId or productOfferingIds  Missing" });
    }
    try {
        let orderResponse = await dynamoOperations.findOrderById(orderId);
        console.log("get chef orders:", orderResponse);

        return createResponse(200, {"message": "get order successful", orders: orderResponse.Items});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.getUserOrderByUserOrderId = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    let { userOrderId } = event.pathParameters;
    const { providerId } = reqBody
    if (!userOrderId && !providerId) {
        return createResponse(400, { "message": "userId or providerId  Missing" });
    }
    try {
        let orderResponse = await dynamoOperations.getUserOrderByUserOrderId(userOrderId , providerId);
        console.log("get chef orders:", orderResponse);

        return createResponse(200, {"message": "get order successful", orders: orderResponse.Items});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}



module.exports.getProviderOrderList = async (event, context) => {
    console.log("insdei get providerOrders");

    let { providerId } = event.pathParameters;
    
    let { startDate , endDate , date } = event.queryStringParameters || {};
    let providerOrderLists;

    console.log("providerId" ,  providerId  , startDate , endDate , date);
    if (!providerId) {
        return createResponse(400, { "message": "providerId Missing" });
    }

    if(!date && !startDate && !endDate ){
         providerOrderLists = await dynamoOperations.getProviderOrdersList(providerId);
        console.log("providerOrderList1", providerOrderLists);     
    }

    if(startDate && endDate) {  // if there is start date and end date filter based on that 
         providerOrderLists = await dynamoOperations.getProviderOrdersListBasedonDateRange(providerId , startDate , endDate);
        console.log("providerOrderList2", providerOrderLists);
    }


    if(date){
         providerOrderLists = await dynamoOperations.getProviderOrdersListonlyByDate(providerId , date);
        console.log("providerOrderList3", providerOrderLists); 
    }
    

    let totalEarningOfProviderArray = [];
    let totalCountOfOfferSoldForfProviderArray = [];
    for (const providerOrderList of providerOrderLists.Items) {
        console.log("providerOrderListttt" , providerOrderList);
        console.log("productOfferingDetail" , providerOrderList.productOfferingIds);
        Object.keys(providerOrderList.productOfferingIds).map((productOfferingIdsList, index, array) => {
        console.log(" get productOfferingId " , productOfferingIdsList);
        console.log(" get productOffering details from Id " , providerOrderList.productOfferingIds[productOfferingIdsList]);
        let count  =  providerOrderList.productOfferingIds[productOfferingIdsList].count;
        let price =   providerOrderList.productOfferingIds[productOfferingIdsList].price;

        totalEarningOfProviderArray.push(price); 
        totalCountOfOfferSoldForfProviderArray.push(count);
    });
}
    console.log("Total Orders Provider has got" , providerOrderLists.Count);
    let totalEarningOfProvider = totalEarningOfProviderArray.reduce(function(a, b){return a + b;}, 0);
    let totalCountOfOfferSoldForfProvider = totalCountOfOfferSoldForfProviderArray.reduce(function(a, b){return a + b;}, 0);
    console.log("Total earning  the provider has done for all orders" , totalEarningOfProvider)
    console.log("Total product offerings the Provider has sold" , totalCountOfOfferSoldForfProvider );    

    return createResponse(200, {"message": "Provider Orders List", 
            "providerOrderLists": providerOrderLists ,
            "totalEarningOfProvider" : totalEarningOfProvider,
            "totalCountOfProductOfferingSoldByfProvider" : totalCountOfOfferSoldForfProvider,
            "totalProviderOrdersCount"  :  providerOrderLists.Count
        });

}




module.exports.getAllOrdersAndEarning = async (event, context) => {
    console.log("insdei get getAll orders ");

    let { startDate , endDate , date } = event.queryStringParameters || {};
    let allOrdersLists;

    console.log("startDate" ,    startDate , endDate , date);
    
    if(!date && !startDate && !endDate ){
        allOrdersLists = await dynamoOperations.getAllOrders();
        console.log("providerOrderList1", allOrdersLists);     
    }

    

    if(startDate && endDate) {  // if there is start date and end date filter based on that 
        allOrdersLists = await dynamoOperations.getAllOrdersListBasedonDateRange(startDate , endDate);
        console.log("allOrdersLists2", allOrdersLists);
    }


    if(date){
        allOrdersLists = await dynamoOperations.getAllOrdersListonlyByDate(providerId , date);
        console.log("allOrdersLists3", allOrdersLists); 
    }
    

    let totalEarningOfProviderArray = [];
    for (const allOrdersList of allOrdersLists.Items) {
        //console.log("allOrdersList" , allOrdersList);
        let price  = allOrdersList.amount;
         totalEarningOfProviderArray.push(price); 
    }

    console.log("Total Orders Provider has got" , allOrdersLists.Count);
    let totalEarningOfProvider = totalEarningOfProviderArray.reduce(function(a, b){return a + b;}, 0);
    console.log("Total earning  the provider has done for all orders" , totalEarningOfProvider/100)
    return createResponse(200, {"message": "Provider Orders List", 
            "allOrdersLists": allOrdersLists ,
            "totalEarningOfProvider" : totalEarningOfProvider/100,
            "totalProviderOrdersCount"  :  allOrdersLists.Count
        });
}