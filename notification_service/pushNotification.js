'use strict';

let dynamoOperations = require('../common/dynamo')
var FCM = require('fcm-node');

let SendMessage = function (messageBody, userId,screen) {
    var serverKey = 'AAAAuo3JRb0:APA91bEJ3Fx2zjI4HCwVsd_WYMAuis9P0_NWtas0hOBr6aldOul1NhP8mQngp9Eg0G-FVCVWbbdhV6lAm2yxU9CJWENdS0Pl0q5d4oDx4bQQus3IZ1P_uhUD3RUwBo2LEQA-4Wwmbrzd'; //put your server key here
    var fcm = new FCM(serverKey);
    console.log(messageBody)
    // let deviceTokens = dynamoOperations.findUserById(userId)
    var message = { //this may vary according to the message type (single recipient, multicast, topic, et cetera)
        to: 'cCUYoPbESqS4mnygD0B4oy:APA91bHjXIOSFG3w5ZeqbE3NSJXStQzdSzNp6LHcRMYjCUX1or-nk8QOhHcLruut7JE7YSgTAKFCb3DrNhNBQ3w6JPwRvfz6gmqpNEHml_uNCT9lfmpre_pA3h1CD7FqJRh15Zm0QfO3',

        notification: {
            title: 'Title of your push notification',
            body: messageBody
        },

        data: {  //you can send only notification or only data(or include both)
            click_action: "FLUTTER_NOTIFICATION_CLICK",
            screen: screen 
        }
    };

    fcm.send(message, function (err, response) {
        if (err) {
            console.log("Something has gone wrong!",err);
        } else {
            console.log("Successfully sent with response: ", response);
        }
    });
}
// SendMessage("hi","123")
module.exports = { SendMessage };