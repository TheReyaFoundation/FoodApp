const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient({ apiVersion: '2012-08-10' });
const usersTable = "Users";
const productOfferingsTable = "ProductOfferings";
const OTPTable =   "OTP";
const OrderTable =   "Orders";
const paymentTable = "Payment";
const providerOrdersTable = "ProviderOrders";
const ProductOfferingsTemplateTable = "ProductOfferingsTemplate";
const ReferralEarningsTable = "ReferralEarning";

const saveUser = profile => {
    const params = {
        TableName: usersTable,
        Item: profile
    };
    return dynamodb.put(params).promise();
}

const updateUser = user => {
    const params = {
        TableName: usersTable,
        Key: user.Key,
        UpdateExpression:user.UpdateExpression,
        ExpressionAttributeValues:user.ExpressionAttributeValues,
        ReturnValues:"ALL_NEW"
    };
    return dynamodb.update(params).promise();
}

const findUserByPhoneNumber = phoneNumber => {
    let params = {
        TableName: usersTable,
        IndexName: 'phoneNumber-Index',
        KeyConditionExpression: "phoneNumber = :phoneNumber",
        ExpressionAttributeValues: {
            ":phoneNumber": phoneNumber
        }
    };
    return dynamodb.query(params).promise();
}

const findUsersByReferredById = userId => {
    let params = {
        TableName: usersTable,
        IndexName: 'referredById-index',
        KeyConditionExpression: "referredById = :referredById",
        ExpressionAttributeValues: {
            ":referredById": userId
        }
    };
    return dynamodb.query(params).promise();
}

const findUserByPhoneNumberAndType = (phoneNumber,userType) => {
    let params = {
        TableName: usersTable,
        IndexName: 'phoneNumber-Index',
        KeyConditionExpression: "phoneNumber = :phoneNumber",
        FilterExpression : 'userType = :userType',
        ExpressionAttributeValues: {
            ":phoneNumber": phoneNumber,
            ":userType": userType
        }
    };
    return dynamodb.query(params).promise();
}


const findUserById = userId => {
    var params = {
        TableName: usersTable,
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
            ':userId': userId
        }
    };
    return dynamodb.query(params).promise();
}

const findUsersByType = userType => {
    console.log("type" , userType);
    let queryParams = {
        TableName : usersTable,
        IndexName: 'userType-Index',
        KeyConditionExpression: 'userType = :userType',
        ExpressionAttributeValues: {
            ":userType": userType
        }
    };
    console.log("queryParams", queryParams)
    return dynamodb.query(queryParams).promise();
}

const findUsersByTypeAndStatus = (userType,userStatus) => {
    let queryParams = {
        TableName : usersTable,
        IndexName: 'userStatus-Index',
        KeyConditionExpression: 'userStatus = :userStatus',
        FilterExpression : 'begins_with(userType, :userType)',
        ExpressionAttributeValues: {
            ":userType": userType,
            ":userStatus":userStatus
        }
    };
    console.log("queryParams", queryParams)
    return dynamodb.query(queryParams).promise();
}

const findUserByReferralCode = referralCode => {
    let params = {
        TableName: usersTable,
        IndexName: 'referralCode-index',
        KeyConditionExpression: "referralCode = :referralCode",
        ExpressionAttributeValues: {
            ":referralCode": referralCode
        }
    };
    return dynamodb.query(params).promise();
}


const saveProductOfferings = productOffering => {
    const params = {
        TableName: productOfferingsTable,
        Item: productOffering
    };
    return dynamodb.put(params).promise();
}

const saveProductOfferingsTemplate = productOfferingTemplate => {
    const params = {
        TableName: ProductOfferingsTemplateTable,
        Item: productOfferingTemplate
    };
    return dynamodb.put(params).promise();
}


const findProductOfferingTemplateByName = (productName,providerId) => {
    let params = {
        TableName: ProductOfferingsTemplateTable,
        IndexName: 'productName-index',
        KeyConditionExpression: "productName = :productName",
        FilterExpression : 'providerId = :providerId',
        ExpressionAttributeValues: {
            ":productName": productName,
            ":providerId": providerId
        }
    };
    return dynamodb.query(params).promise();
}

const findProviderProductOfferingTemplates = (providerId) => {
    let params = {
        TableName: ProductOfferingsTemplateTable,
        IndexName: 'providerId-index',
        KeyConditionExpression: "providerId = :providerId",
        ExpressionAttributeValues: {
            ":providerId": providerId
        }
    };
    return dynamodb.query(params).promise();
}

const updateProductOfferings = productOffering => {
    const params = {
        TableName: productOfferingsTable,
        Key: productOffering.Key,
        UpdateExpression:productOffering.UpdateExpression,
        ExpressionAttributeValues:productOffering.ExpressionAttributeValues,
        ReturnValues:"ALL_NEW"
    };
    return dynamodb.update(params).promise();
}


const findProductsOfferingByUserId = userId => {
    var params = {
        TableName: productOfferingsTable,
        IndexName: 'userId-productName-index',
        KeyConditionExpression: 'userId = :userId',
        FilterExpression : 'productStatus <> :productStatus',
        ExpressionAttributeValues: {
            ':userId': userId,
            ':productStatus': 'disabled'
        }
    };
    return dynamodb.query(params).promise();
}




const findProductsOfferingById = productOfferingId => {
    var params = {
        TableName: productOfferingsTable,
        KeyConditionExpression: 'productOfferingId = :productOfferingId',
        ExpressionAttributeValues: {
            ':productOfferingId': productOfferingId
        }
    };
    return dynamodb.query(params).promise();
}


const findAllProductsOfferings = (pickUpLocationId) => {
    var params = {
        TableName: productOfferingsTable,
        IndexName: 'pickUpLocationId-index',
        KeyConditionExpression: 'pickUpLocationId = :pickUpLocationId',
        FilterExpression : 'productStatus <> :productStatus',
        ExpressionAttributeValues: {
            ':productStatus': 'disabled',
            ':pickUpLocationId' : pickUpLocationId
        }
    };
    return dynamodb.query(params).promise();
}


function saveToken(phoneNumber, token, providerName, msgStatus) {
    var params = {
        TableName: OTPTable,
        Item:{
            phoneNumber,
            token,
            providerName,
            msgStatus
        }
    };
    return dynamodb.put(params).promise();   
}

function getToken(phoneNumber) {
    var params = {
        TableName:OTPTable,
        Key : {
            phoneNumber : phoneNumber
        }
    };
    return dynamodb.get(params).promise();
}

function saveOrder(order){
    let params = {
        TableName:OrderTable,
        Item: order
    }

    return dynamodb.put(params).promise()
}

function updateOrder(userOrderId , providerId , orderStatus){
    const params = {
        TableName: providerOrdersTable,
        Key: {
            "orderId" : userOrderId,
            "providerId" : providerId
        },
        UpdateExpression:'set orderStatus = :orderStatus',
        ExpressionAttributeValues:{
            ':orderStatus': orderStatus,
        },
        ReturnValues:"ALL_NEW"
    };

    return dynamodb.update(params).promise()
}

const findOrderById = orderId => {
    var params = {
        TableName: OrderTable,
        KeyConditionExpression: 'orderId = :orderId',
        ExpressionAttributeValues: {
            ':orderId': orderId
        }
    };
    return dynamodb.query(params).promise();
}


const findOrderByRazorPayOrderId = razorpayOrderId => {
    var params = {
        TableName: OrderTable,
        IndexName: 'razorpayOrderId-index',
        KeyConditionExpression: 'razorpayOrderId = :razorpayOrderId',
        ExpressionAttributeValues: {
            ':razorpayOrderId': razorpayOrderId
        }
    };
    return dynamodb.query(params).promise();
}

function updateOrderStatusInOrdersTable(orderId , orderStatus){
    const params = {
        TableName: OrderTable,
        Key: {
            "orderId" : orderId
        },
        UpdateExpression:'set  #status = :status , orderStatus = :orderStatus',
        ExpressionAttributeValues:{
            ':orderStatus': orderStatus,
            ':status'  : orderStatus
        },
        ExpressionAttributeNames: {
            '#status': 'status'
        },
          
        ReturnValues:"ALL_NEW"
    };

    return dynamodb.update(params).promise()
}

function getProviderOrders(chefId){
    var params = {
        TableName: OrderTable,
        IndexName: 'productOfferingUserId-index',
        KeyConditionExpression: 'productOfferingUserId = :chefId',
        FilterExpression : 'orderStatus <> :orderStatus',
        ExpressionAttributeValues: {
            ':orderStatus': 'canceled',
            ':chefId' : chefId
        }
    };

    return dynamodb.query(params).promise()
}

function getUserOrders(userId){
    var params = {
        TableName: OrderTable,
        IndexName: 'userId-index',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
            ':userId' : userId
        }
    };

    return dynamodb.query(params).promise()
}

function getAllUserOrderByUserOrderId(userOrderId){
    var params = {
        TableName: providerOrdersTable,
        IndexName: 'userOrder-index',
        KeyConditionExpression: 'userOrderId = :userOrderId ',
        ExpressionAttributeValues: {
            ':userOrderId' : userOrderId
        }
    };
    return dynamodb.query(params).promise()
}

function getAllOrderByOrderId(orderId){
    var params = {
        TableName: providerOrdersTable,
        IndexName: 'orderId-index',
        KeyConditionExpression: 'orderId = :orderId ',
        ExpressionAttributeValues: {
            ':orderId' : orderId
        }
    };
    return dynamodb.query(params).promise()
}

function getUserOrderByUserOrderId(userOrderId , providerId){
    var params = {
        TableName: providerOrdersTable,
        IndexName: 'userOrderId-index',
        KeyConditionExpression: 'userOrderId = :userOrderId and providerId = :providerId ',
        ExpressionAttributeValues: {
            ':providerId'  : providerId,
            ':userOrderId' : userOrderId
        }
    };
    return dynamodb.query(params).promise()
}


function savePaymentDetails(paymentDetails){
    let params = {
        TableName:paymentTable,
        Item: paymentDetails
    }

    return dynamodb.put(params).promise()
}





function fetchPaymentByRazorPayPaymentId(razorPayPaymentId){
    var params = {
        TableName: paymentTable,
        IndexName: 'razorPayPaymentId-index',
        KeyConditionExpression: 'razorPayPaymentId = :razorPayPaymentId',
        ExpressionAttributeValues: {
            ':razorPayPaymentId' : razorPayPaymentId
        }
    };

    return dynamodb.query(params).promise()
}


const changePaymentStatusToCapture = (paymentId) => {
    let paymentStatusChangeRecord = {
       TableName: paymentTable,
       Key: {
        paymentId
        },
       UpdateExpression: 'set #status = :status , captured = :captured',
       ExpressionAttributeValues: {
         ':status': 'captured',
         ':captured' : 'true'
       },
       ExpressionAttributeNames: {
        '#status': 'status'
      },
       ReturnValues: 'UPDATED_NEW'
     };
   
     return paymentStatusChangeRecord;
   }


   const changePaymentStatusToFail = (paymentId) => {
    let paymentStatusChangeRecord = {
       TableName: paymentTable,
       Key: {
        paymentId
        },
       UpdateExpression: 'set #status = :status , captured = :captured',
       ExpressionAttributeValues: {
         ':status': 'failed',
         ':captured' : 'false'
       },
       ExpressionAttributeNames: {
        '#status': 'status'
      },
       ReturnValues: 'UPDATED_NEW'
     };
   
     return paymentStatusChangeRecord;
   }   



const updateRecord = (item) =>{
console.log("inside update record",item);
return (new Promise((resolve,reject)=>{
        
    dynamodb.update(item,function(err,data){
    if(err){
        reject(err);
    }else{
        resolve(item);
        }
    });
}));
}

function saveProviderOrders(order){
    let params = {
        TableName:providerOrdersTable,
        Item: order
    }

    return dynamodb.put(params).promise()
}
  
function getProviderOrdersListBasedonDateRange(providerId ,startDate , endDate){
    var params = {
        TableName: providerOrdersTable,
        IndexName: "providerId-index",
        KeyConditionExpression: 'providerId = :providerId',
        FilterExpression : 'createdAt between :startDate and :endDate',
        ExpressionAttributeValues: {
            ':providerId' : providerId,
            ':startDate' : startDate,
            ':endDate'  : endDate
        }
    };

    return dynamodb.query(params).promise()
}

function getProviderOrdersListonlyByDate(providerId ,createdAt){
    console.log("dsfsdfdf" , createdAt , providerId)
    var params = {
        TableName: providerOrdersTable,
        IndexName: "providerId-index",
        KeyConditionExpression: 'providerId = :providerId',
        FilterExpression : 'createdAt = :createdAt', 
        ExpressionAttributeValues: {
            ':providerId' : providerId,
            ':createdAt' : createdAt
         
        }
    };

    return dynamodb.query(params).promise()
}



function getProviderOrdersList(providerId){
    var params = {
        TableName: providerOrdersTable,
        IndexName: "providerId-index",
        KeyConditionExpression: 'providerId = :providerId',
        ExpressionAttributeValues: {
            ':providerId' : providerId
        }
    };

    return dynamodb.query(params).promise()
}

function getProviderOrder(providerId, orderId){
    var params = {
        TableName: providerOrdersTable,
        KeyConditionExpression: 'providerId = :providerId and orderId:orderId',
        ExpressionAttributeValues: {
            ':providerId' : providerId,
            ':orderId' : orderId
        }
    };

    return dynamodb.query(params).promise()
}

function updateProviderOrderPaidStatus(orderId , providerId ){
    const params = {
        TableName: providerOrdersTable,
        Key: {
            "orderId" : orderId,
            "providerId" : providerId
        },
        UpdateExpression:'set paidStatus = :paidStatus',
        ExpressionAttributeValues:{
            ':paidStatus': 'paid',
        },
        ReturnValues:"ALL_NEW"
    };

    return dynamodb.update(params).promise()
}

function deleteUserByPhoneNumber(userId){
    var params = {
        TableName: usersTable,
        Key: {
            userId:userId
        }
        };
    return dynamodb.delete(params).promise()
}


function getAllOrders(){
    var params = {
        TableName: OrderTable,
    };

    return dynamodb.scan(params).promise()
}


function getAllOrdersListBasedonDateRange(startDate , endDate){
    var params = {
        TableName: OrderTable,
        FilterExpression : 'createdAt between :startDate and :endDate',
        ExpressionAttributeValues: {
            ':startDate' : startDate,
            ':endDate'  : endDate
        }
    };

    return dynamodb.scan(params).promise()
}

function getAllOrdersListonlyByDate(createdAt){
    console.log("dsfsdfdf" , createdAt)
    var params = {
        TableName: OrderTable,
        FilterExpression : 'createdAt = :createdAt', 
        ExpressionAttributeValues: {
            ':createdAt' : createdAt
        }
    };

    return dynamodb.scan(params).promise()
}


function saveReferralEarnings(referralEarnings){
    let params = {
        TableName:ReferralEarningsTable,
        Item: referralEarnings
    }

    return dynamodb.put(params).promise()
}

function updateReferralOrderStatus(userOrderId , referralEarningId , orderStatus){
    const params = {
        TableName: ReferralEarningsTable,
        Key: {
            "referralEarningId" : referralEarningId,
        },
        UpdateExpression:'set orderStatus = :orderStatus',
        ExpressionAttributeValues:{
            ':orderStatus': orderStatus,
        },
        ReturnValues:"ALL_NEW"
    };

    return dynamodb.update(params).promise()
}

function getReferralEarningsByUser(userId){
    var params = {
        TableName: ReferralEarningsTable,
        IndexName: "userId-index",
        KeyConditionExpression:'userId = :userId',
        ExpressionAttributeValues: {
            ':userId':userId,
        }
    };
    //console.log("referral params", params)
    return dynamodb.query(params).promise()
}

function getReferralEarningsByDate(startDate, endDate, userId){
    var params = {
        TableName: ReferralEarningsTable,
        IndexName: "userId-index",
        KeyConditionExpression:'userId = :userId',
        FilterExpression : 'commissionDate between :startDate and :endDate',
        ExpressionAttributeValues: {
            ':userId':userId,
            ':startDate' : startDate,
            ':endDate'  : endDate
        }
    };
    //console.log("referral params", params)
    return dynamodb.query(params).promise()
}

function getReferralByOrderId(orderId){
    var params = {
        TableName: ReferralEarningsTable,
        IndexName: 'orderId-index',
        KeyConditionExpression: 'orderId = :orderId ',
        ExpressionAttributeValues: {
            ':orderId' : orderId
        }
    };
    return dynamodb.query(params).promise()
}


const updateQunatityofProductOffering = (productOfferingId , servingCount,totalQuantitySold) => {
    const params = {
    TableName: productOfferingsTable,
        Key: {
          "productOfferingId" : productOfferingId
        },
        UpdateExpression: 'set servingCount = :servingCount , totalQuantitySold = :totalQuantitySold',
        ExpressionAttributeValues: {
         ':servingCount': servingCount,
         ':totalQuantitySold' : totalQuantitySold
        },
       ReturnValues: 'UPDATED_NEW'
     };
   
     return dynamodb.update(params).promise()
}

const updatePickedQunatityofProductOffering = (productOfferingId , pickedQuantity) => {
    const params = {
        TableName: productOfferingsTable,
        Key: {
            "productOfferingId" : productOfferingId
        },
        UpdateExpression: 'set pickedQuantity = :pickedQuantity',
        ExpressionAttributeValues: {
            ':pickedQuantity': pickedQuantity
        },
        ReturnValues: 'UPDATED_NEW'
    };

    return dynamodb.update(params).promise()
}



// module.exports = {
//     saveUser,
//     updateUser,
//     findUserByPhoneNumber,
//     findUserByPhoneNumberAndType,
//     findUserById,
//     findUserByReferralCode,
//     saveProductOfferings,
//     findProductsOfferingById,
//     findProductsOfferingByUserId,
//     findProviderProductOfferingTemplates,
//     saveToken,
//     getToken,
//     findUsersByType,
//     findUsersByTypeAndStatus,
//     findAllProductsOfferings,
//     saveOrder,
//     getProviderOrders,
//     getUserOrders,
//     updateProductOfferings,
//     updateOrder,
//     findOrderById,
//     getUserOrderByUserOrderId,
//     getAllUserOrderByUserOrderId,
//     getAllOrderByOrderId,
//     savePaymentDetails,
//     fetchPaymentByRazorPayPaymentId,
//     changePaymentStatusToCapture,
//     updateRecord,
//     saveProviderOrders,
//     saveProductOfferingsTemplate,
//     findProductOfferingTemplateByName,
//     getProviderOrdersList,
//     getProviderOrdersListonlyByDate,
//     getProviderOrdersListBasedonDateRange,
//     deleteUserByPhoneNumber,
//     getAllOrders,
//     getAllOrdersListonlyByDate,
//     getAllOrdersListBasedonDateRange,
//     changePaymentStatusToFail,
//     findOrderByRazorPayOrderId,
//     updateOrderStatusInOrdersTable,
//     saveReferralEarnings,
//     getReferralEarningsByUser,
//     getReferralEarningsByDate,
//     getReferralByOrderId,
//     updateReferralOrderStatus,
//     updateQunatityofProductOffering,
//     findUsersByReferredById,
//     getProviderOrder,
//     updateProviderOrderPaidStatus,
//     updatePickedQunatityofProductOffering
// }
findUserById("3715421a-055f-4c32-878c-ef1be17d7cbc")