const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('../common/dynamo');
const { createResponse } = require('../common/helper')


module.exports.updateOrderEarnings = async (event, context) => {
    //console.log("inside getUserEarnings ");
    let reqBody = JSON.parse(event.body);
    console.log("reqBody",reqBody)
    const {orders, userId} = reqBody
    if (!userId || !orders) {
        return createResponse(400, { "message": "userId or providerId  Missing" });
    }
    try {
        orders.forEach((order)=>{
            dynamoOperations.updateProviderOrderPaidStatus(order.orderId, userId)
        })
        return createResponse(200, {"message": "paid status updated successfully"});
    }catch(e){
        return createResponse(500, { "message": e, error:true });
    }
}

module.exports.getEarningsAndPaid = async (event, context) => {
    console.log("insde get providerOrders");
    let reqBody = JSON.parse(event.body);
    //let { providerId } = event.pathParameters;

    let { providerId, startDate , endDate , date } = reqBody;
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
    let totalPaidToProviderArray = [];
    for (const providerOrderList of providerOrderLists.Items) {
        //console.log("providerOrderListttt" , providerOrderList);
        //console.log("productOfferingDetail" , providerOrderList.productOfferingIds);
        Object.keys(providerOrderList.productOfferingIds).map((productOfferingIdsList, index, array) => {
            console.log(" get productOfferingId " , productOfferingIdsList);
            console.log(" get productOffering details from Id " , providerOrderList.productOfferingIds[productOfferingIdsList]);
            let count  =  providerOrderList.productOfferingIds[productOfferingIdsList].count;
            let price =   providerOrderList.productOfferingIds[productOfferingIdsList].price;

            totalEarningOfProviderArray.push(price);
            totalCountOfOfferSoldForfProviderArray.push(count);
            if(providerOrderList.paidStatus && providerOrderList.paidStatus==='paid'){
                totalPaidToProviderArray.push(price)
            }
        });
    }
    console.log("Total Orders Provider has got" , providerOrderLists.Count);
    let totalEarningOfProvider = totalEarningOfProviderArray.reduce(function(a, b){return a + b;}, 0);
    let totalCountOfOfferSoldForfProvider = totalCountOfOfferSoldForfProviderArray.reduce(function(a, b){return a + b;}, 0);
    let totalPaidToProvider = totalPaidToProviderArray.reduce(function(a, b){return a + b;}, 0);
    console.log("Total earning  the provider has done for all orders" , totalEarningOfProvider)
    console.log("Total product offerings the Provider has sold" , totalCountOfOfferSoldForfProvider );

    return createResponse(200, {"message": "Provider Orders List",
        "providerOrderLists": providerOrderLists ,
        "totalEarningOfProvider" : totalEarningOfProvider,
        "totalCountOfProductOfferingSoldByfProvider" : totalCountOfOfferSoldForfProvider,
        "totalPaidToProvider"  :  totalPaidToProvider,
        "totalProviderOrdersCount"  :  providerOrderLists.Count
    });

}