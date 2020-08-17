module.exports.makePayment = async (event,context)=>{
    console.log("evnet is ",event , event.body);
    const {razorpay_order_id , razorpay_payment_id , razorpay_signature} = event.body;
    //console.log("dfdsfjsdkj" , razorpay_order_id , razorpay_payment_id , razorpay_signature);

    var eventBody= JSON.parsse(event.body);
    console.log("eventBody is is " , eventBody);
    const {razorpay_order_id_1 , razorpay_payment_id_1 , razorpay_signature_1} = eventBody;
    console.log("dfdsfjsdkj" , razorpay_order_id_1 , razorpay_payment_id_1 , razorpay_signature_1);

}

