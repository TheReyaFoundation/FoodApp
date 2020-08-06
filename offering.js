const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('./common/dynamo');
const { createResponse, isPhoneNumberValid } = require('./common/helper');

module.exports.addOffering = async (event, context) => {
    console.log("sdfdskjfhksdhfkshfkjfhksdhfkfhksd");
    let reqBody = JSON.parse(event.body);
    let { phoneNumber, userId, productName, price } = reqBody;

    if (!phoneNumber || !userId || !price || !productName) {
        return createResponse(400, { "message": "phoneNumber ,  UserId , price or ProductName Missing" });
    }

    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }


    let userItem = await dynamoOperations.findUserById(userId);
    console.log("userhjskdh", userItem);
    if (userItem.Count > 0) {
        let productOffering = {
            productOfferingId: uuidv4(),
            userId,
            productName,
            price
        }

        Object.keys(reqBody).map((key, index, array) => {
            productOffering[key] = reqBody[key]
        });
        productOffering["productStatus"] = "new"

        await dynamoOperations.saveProductOfferings(productOffering);
        return createResponse(200, { "message": "Product offering successfully added" });

    } else {
        return createResponse(400, { "message": "User Does not exists" });
    }
}



module.exports.updateOffering = async (event, context) => {
    console.log("sdfdskjfhksdhfkshfkjfhksdhfkfhksd");
    let reqBody = JSON.parse(event.body);
    let { phoneNumber, userId , productName,price } = reqBody;
    let { productOfferingId } = event.pathParameters

    if (!phoneNumber || !userId || !productName || !price) {
        return createResponse(400, { "message": "phoneNumber ,  UserId  Missing" });
    }

    let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
    if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
        return createResponse(400, { "message": "phoneNumber not valid!" });
    }


    let productOfferingItem = await dynamoOperations.findProductsOfferingById(productOfferingId);
    
    console.log("userhjskdh", productOfferingItem , productOfferingItem.Items[0].userId);
    if (userId === productOfferingItem.Items[0].userId && productOfferingItem.Count > 0) {
        let productOffering = {
            productOfferingId,
            userId,
            productName,
            price
        }

        Object.keys(reqBody).map((key, index, array) => {
            productOffering[key] = reqBody[key]
        });

        await dynamoOperations.saveProductOfferings(productOffering);
        return createResponse(200, { "message": "Product offering successfully Updated" });

    } else {
        return createResponse(400, { "message": "Product Offering does  not exists" });
    }
}

module.exports.getOffering = async (event, context) => {

    let { productOfferingId } = event.pathParameters

    if (!productOfferingId) {
        return createResponse(400, { "message": "productOfferingId  Missing" });
    }


    let productOfferingItem = await dynamoOperations.findProductsOfferingById(productOfferingId);

    console.log("userhjskdh", productOfferingItem , productOfferingItem.Items);
    if (productOfferingItem && productOfferingItem.Count > 0) {
        return createResponse(200, { "offering": productOfferingItem.Items[0] });

    } else {
        return createResponse(400, { "message": "Product Offering does  not exists" });
    }
}










// Get Product offers using userId

module.exports.getOfferingByUserId = async (event, context) => {
    let { userId } = event.pathParameters;
    console.log("event is ", userId);
    if (!userId) {
        return createResponse(400, { "message": "userId Missing" });
    }
    let user = await dynamoOperations.findUserById(userId)
    if(!user || user.Count===0){
        return createResponse(400, { "message": "User does not exist" });
    }
    else {
        let productOfferingItem = await dynamoOperations.findProductsOfferingByUserId(userId);
        return createResponse(200, productOfferingItem.Items);

    }
}
