const { v4: uuidv4 } = require('uuid');
const dynamoOperations = require('./common/dynamo');
const { createResponse, isPhoneNumberValid } = require('./common/helper');
//let userToValidate;


// Create a User
module.exports.createProvider = async (event, context) => {
  let reqBody = JSON.parse(event.body);
  console.log("event is ", reqBody);
  const { phoneNumber, otpValue, type, appId, requestType } = reqBody
  if (!phoneNumber || !otpValue || !appId) {
    return createResponse(400, { "message": "phoneNumber otpValue Type , RequestType  or AppId  Missing" });
  }

  let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
  if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
    return createResponse(400, { "message": "phoneNumber not valid!" });
  }

  let userItem = await dynamoOperations.findUserByPhoneNumber(phoneNumber);
  console.log("userItm eus ", userItem);

  if (userItem.Count > 0) {
    return createResponse(200, { "message": "User Already Regstered" });
  }

  const verifyOtp = {
    phoneNumber,
    otpValue,
    requestType
  }
  console.log("req sent", verifyOtp);

  //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
  //console.log(response.data);
  //return createResponse(500, { "message": "Cant Verify OTP" });

  let user = {};
  Object.keys(reqBody).map((key, index, array) => {
    console.log("key is ", key, reqBody[key]);
    user[key] = reqBody[key];
  });

  user["type"] = 'provider'
  user["userId"] = uuidv4();
  user["createdAt"] = new Date().toISOString();
  console.log("user us "  , user);


  let updatedRecord = await dynamoOperations.saveUser(user);
  console.log("Updated user userId:", user, updatedRecord);

  return createResponse(200, { "message": "user successfully registered" });

}




//Get user by PhoneNumber 
module.exports.getUserByPhoneNumber = async (event, context) => {
  let { phoneNumber } = event.pathParameters;
  console.log("event is ", phoneNumber);
  let userItem = await dynamoOperations.findUserByPhoneNumber(phoneNumber);
  console.log("user is ", userItem);
  userItem = userItem.Items[0];

  if (userItem) {
    return createResponse(200, { "User": userItem });
  } else {
    return createResponse(200, { "message": "user Does not exists" });
  }

}


// Update a User 
module.exports.updateUser = async (event, context) => {
  let user = {};
  let reqBody = JSON.parse(event.body);
  let { userId } = event.pathParameters
  console.log("userID", userId);
  // check if user exists in the DB
  let userItem = await dynamoOperations.findUserById(userId);
  console.log("userhjskdh", userItem);
  if (userItem.Count > 0) {
    // then Update User 
    Object.keys(reqBody).map((key, index, array) => {
      console.log("key is ", key, reqBody[key]);
      user[key] = reqBody[key];
    });
    console.log("user is", user);
    let updatedRecord = await dynamoOperations.saveUser(user);
    console.log("Updated user userId:", user, updatedRecord);
    return createResponse(200, { "message": "user updated Successfully" });
  }
  else {
    return createResponse(200, { "message": "user Does not exists" });
  }
}






// this is used to RegisterConsumer
module.exports.createConsumer = async (event, context) => {
  let reqBody = JSON.parse(event.body);
  console.log("event is ", reqBody);
  const { phoneNumber, otpValue, appId  , requestType} = reqBody
  if (!phoneNumber || !otpValue || !appId) {
    return createResponse(400, { "message": "phoneNumber otpValue , RequestType  or AppId  Missing" });
  }

  let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
  if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
    return createResponse(400, { "message": "phoneNumber not valid!" });
  }

  let userItem = await dynamoOperations.findUserByPhoneNumber(phoneNumber);

  
  console.log("gfhgfhgfh", userItem);
  if (userItem.Count > 0) {
    return createResponse(200, { "message": "User Already Regstered" });
  }

  const verifyOtp = {
    phoneNumber,
    otpValue,
    requestType
  }
  console.log("req sent", verifyOtp);

  //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
  //console.log(response.data);
  //return createResponse(500, { "message": "Cant Verify OTP" });


  let user = {};
  Object.keys(reqBody).map((key, index, array) => {
    console.log("key is ", key, reqBody[key]);
    user[key] = reqBody[key];
  });

  user["type"] = 'consumer'
  user["userId"] = uuidv4();
  user["createdAt"] = new Date().toISOString();



  let updatedRecord = await dynamoOperations.saveUser(user);
  console.log("Updated user userId:", user, updatedRecord);

  return createResponse(200, { "message": "user successfully registered" });

}







// This is used to Login Consumer and Provider
module.exports.loginUser = async (event, context) => {
  let reqBody = JSON.parse(event.body);
  const { phoneNumber, otpValue, requestType } = reqBody;


  if (!phoneNumber || !otpValue) {
    return createResponse(400, { "message": "phoneNumber otpValue or  RequestType  Missing" });
  }

  let checkPhoneNumber = isPhoneNumberValid(phoneNumber);
  if (checkPhoneNumber && checkPhoneNumber.code == "PHONE_NOT_VALID") {
    return createResponse(400, { "message": "phoneNumber not valid!" });
  }

  const verifyOtp = {
    phoneNumber,
    otpValue,
    requestType
  }
  console.log("req sent", verifyOtp);
  try {
    //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
    //console.log(response.data)
    let userItem = await dynamoOperations.findUserByPhoneNumber(phoneNumber);

    if (userItem && userItem.Count > 0) {
      return createResponse(200, { "message": "Login Successfull", User:userItem.Items[0] });
    }
    else {
      return createResponse(400, { "message": "User does not exists" });
    }

  } catch (err) {
    throw err;
  }
}



