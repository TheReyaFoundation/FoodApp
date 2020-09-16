

var rp = require('request-promise');
var sha256 = require('js-sha256');
const { createResponse } = require('./common/helper');
const {placeOrder} =  require('./order/order');
const dynamoOperations = require('./common/dynamo');
const { v4: uuidv4 } = require('uuid');


//request Body will be 
// {"amount": 800, "currency": "INR","receipt": "Receipt no. 8","payment_capture": 1}

// This is used to create an OrderId
module.exports.createOrder = async (event, context) => {
    console.log("createOrder", JSON.parse(event.body));
    let requestBody = JSON.parse(event.body)
    var options = {
        method: 'POST',
        uri: 'https://api.razorpay.com/v1/orders',
        body: {amount:requestBody.amount, currency:requestBody.currency, payment_capture: 1},
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(async function (parsedBody) {
            console.log("parseBody ys " , parsedBody);
            
            requestBody["razorpayOrderId"] = parsedBody.id
            requestBody["status"] = parsedBody.status;
            requestBody["currency"] = parsedBody.currency;
            console.log("request body is "  , requestBody);
            let getOrderDetails = await placeOrder(requestBody);
            console.log("getOrderDetails are " , getOrderDetails);
            let orderResponse = await dynamoOperations.saveOrder(getOrderDetails);
            console.log("Placed Order orderId:",  orderResponse);
            // POST succeeded...
            return createResponse(200, { "orderDetails": getOrderDetails });
        })
        .catch(function (err) {
            //throw err;
            // POST failed...
            return createResponse(400, { "message": err });
        });
    return response;
}



// Used to fetch order by OrderId 
module.exports.fetchOrder = async (event, context) => {
    let { orderId } = event.pathParameters;
    var options = {
        method: 'GET',
        uri: `https://api.razorpay.com/v1/orders/${orderId}`,
        //body: JSON.parse(event.body),
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(function (parsedBody) {
            // POST succeeded...
            return createResponse(200, { "message": "Success", User: parsedBody });
        })
        .catch(function (err) {
            // POST failed...
            return createResponse(400, { "message": err });
        });
    return response;
}



// Fetch Payments for an Order
module.exports.fetchPaymentsforOrder = async (event, context) => {
    console.log("inside fetchPayments for order");
    let { orderId } = event.pathParameters;
    console.log("orderId id ", orderId);
    console.log("event path paramters", event.pathParameters);
    var options = {
        method: 'GET',
        uri: `https://api.razorpay.com/v1/orders/${orderId}/payments`,
        //body: JSON.parse(event.body),
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(function (parsedBody) {
            // POST succeeded...
            console.log("success", parsedBody.items);
            return createResponse(200, { "message": "Success", User: parsedBody });
        })
        .catch(function (err) {
            // POST failed...
            console.log("error is ", err);
            return createResponse(400, { "message": err });
        });
    return response;
}




// This is used to check whether the payment is authentic and then save order details in table
module.exports.checkPayment = async (event, context) => {
    console.log("event is ", event, event.body);
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature , userId ,   } = event.body;
    let orderDetails = [
        {"providerId1" : [{"productOfferingId" : 123 , "quantityOrdered"  : 2},{"productOfferingId" : 12344 , "quantityOrdered"  : 2}]},  
        {"providerId2" : [{"productOfferingId" : 1256 , "quantityOrdered"  : 4}]}
    ]

    console.log("details are" , razorpay_order_id , razorpay_payment_id , razorpay_signature ,orderDetails);

    //var eventBody= JSON.parse(event.body);
    //console.log("eventBody is is ", eventBody);
    //const { razorpay_order_id_1, razorpay_payment_id_1, razorpay_signature_1 } = eventBody;
    //console.log("dfdsfjsdkj", razorpay_order_id_1, razorpay_payment_id_1, razorpay_signature_1);
    //userId =  "0542366e-4e64-4c30-91cf-6bd89b19ab53";
    //razorpay_payment_id="pay_FU7IYSzr6k2I01"
    //razorpay_order_id="order_FRuxSSpKYvY0eA"
    //razorpay_signature="f57b8cead8863b51114700e894a6da0ecbfa376e9179c800bf3cc8e8c491f1b8"
    secret = "CbzLawMtGpzlS96xoJ9cAtTs"
    let generated_signature = sha256.hmac(secret, razorpay_order_id + "|" + razorpay_payment_id);
    console.log("signature is ", razorpay_signature);

    if (generated_signature == razorpay_signature) {
        //payment is successful
        //change the status from authorized to capture
        console.log("razorpay_order_id" , razorpay_order_id);
        let paymentDetails = await  fetchPaymentById(razorpay_payment_id);
        console.log("paymentDetails"  , paymentDetails);
        //console.log("dxfdfd" , paymentDetails.body.paymentDetails.id);
        paymentDetails = JSON.parse(paymentDetails.body);

        console.log("paymentDetails" , paymentDetails);
        paymentDetails.paymentDetails["userId"] = userId;
        paymentDetails.paymentDetails["paymentId"] = uuidv4();
        paymentDetails.paymentDetails["razorPayPaymentId"] = paymentDetails.paymentDetails.id;
        delete paymentDetails['message'];
        console.log("paymentDetais " , paymentDetails.paymentDetails);
        let updatedRecord = await dynamoOperations.savePaymentDetails(paymentDetails.paymentDetails);
        return createResponse(200, { "message": "Success", paymentDetails: paymentDetails.paymentDetails });
    }else {
        return createResponse(400, { "message": err });
    }

}



// Used to fetch payment by paymentId 
function fetchPaymentById(paymentId) {
    var options = {
        method: 'GET',
        uri: `https://api.razorpay.com/v1/payments/${paymentId}`,
        //body: JSON.parse(event.body),
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(function (parsedBody) {
            // POST succeeded...
            return createResponse(200, { "message": "Success", "paymentDetails": parsedBody });
        })
        .catch(function (err) {
            // POST failed...
            return createResponse(400, { "message": err });
        });
    return response;
}



// Used to fetch cardDetails for Payment 
module.exports.fetchCardDetailsforPayment = async (event, context) => {
    console.log("inside fetchCardDetailsforPayment");
    let { paymentId } = event.pathParameters;
    var options = {
        method: 'GET',
        uri: `https://api.razorpay.com/v1/payments/${paymentId}/card`,
        //body: JSON.parse(event.body),
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(function (parsedBody) {
            // POST succeeded...
            return createResponse(200, { "message": "Success", "paymentDetails": parsedBody });
        })
        .catch(function (err) {
            // POST failed...
            return createResponse(400, { message: err.error });
        });
    return response;
}




// Webhook Notification events  
module.exports.webhookNotification = async (event, context) => {
    const ipaddresses = event.headers['X-Forwarded-For'] || event.headers['x-forwarded-for'] || '127.0.0.1';
    const razorPaySignature = event.headers['X-Razorpay-Signature'] || "231a6ec16b480b23715a28af15d135e2e4053bbdb86041f715a42fcee31bf396"
    console.log("razorPaysignature" , razorPaySignature);
    console.log("webhookNotification", JSON.parse(event.body));
    // verfiy if the webhook  coming from correct resource
    let webHookSecretKey = "secret-123";
    let body = event.body // raw webhook request body
    console.log("body is " , body);
    
    
    let received_signature = razorPaySignature

    let expected_signature =  sha256.hmac(webHookSecretKey, body);
    console.log("expected signature is ", expected_signature);
    if (expected_signature !== received_signature){
        return createResponse(400, { message : "Not validate webhook" });
    }else {
        let webhookBody = JSON.parse(event.body);
        console.log("body is " , webhookBody , webhookBody.event);
        let {id,amount,currency,method,email,contact,order_id,captured} = webhookBody.payload.payment.entity;
        console.log("amount" , id,amount,currency,method,email,contact,order_id,captured);
        console.log("order_id" , order_id );
        if(webhookBody.event === "payment.captured"){
            //check the status of the payment in db 
            console.log("insde captured");
            let paymentDetails = await  dynamoOperations.fetchPaymentByRazorPayPaymentId(id);
            console.log("paymentDetails are " , paymentDetails);
            if(paymentDetails.Count > 0){
                paymentDetails  = paymentDetails.Items[0];
                let paymentId =  paymentDetails.paymentId; 
                // update the payment details in db
                //set the  status to captured  ,  captured to true  
                let record = dynamoOperations.changePaymentStatusToCapture(paymentId);
                console.log("record id " , record);
                await dynamoOperations.updateRecord(record);
            }
        }else{ // Payment Failed event 
            console.log("insde failed");
        }
        
        return createResponse(200, { message : "webhook coming from valid source" });
    }

    
}


// Used to change the status from of payment authorized to captured
module.exports.capturePayment = async (event, context) => {
    console.log("inside capturePayment");
    let { paymentId } = event.pathParameters;
    var options = {
        method: 'POST',
        uri: `https://api.razorpay.com/v1/payments/${paymentId}/capture`,
        body: JSON.parse(event.body),
        json: true, // Automatically stringifies the body to JSON
        auth: {
            user: 'rzp_test_bFTRMhLkag8wLo',
            pass: 'CbzLawMtGpzlS96xoJ9cAtTs',
        }
    };

    response = rp(options)
        .then(function (parsedBody) {
            // POST succeeded...
            return createResponse(200, { "message": "Success", "paymentDetails": parsedBody });
        })
        .catch(function (err) {
            // POST failed...
            return createResponse(400, { message: err.error });
        });
    return response;
}

