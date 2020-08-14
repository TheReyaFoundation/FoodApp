const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('./common/dynamo');
const { createResponse } = require('./common/helper');

module.exports.placeOrder = async (event, context) => {
    let reqBody = JSON.parse(event.body);
    const {productOfferingIds, userId, } = reqBody
}