'use strict';

let dynamoOperations = require('../common/dynamo')
var FCM = require('fcm-node');

let SendMessage = async function (messageBody, deviceToken, screen) {
    return new Promise((resolve) => {
        try {
            var serverKey = 'AAAAuo3JRb0:APA91bEJ3Fx2zjI4HCwVsd_WYMAuis9P0_NWtas0hOBr6aldOul1NhP8mQngp9Eg0G-FVCVWbbdhV6lAm2yxU9CJWENdS0Pl0q5d4oDx4bQQus3IZ1P_uhUD3RUwBo2LEQA-4Wwmbrzd'; //put your server key here
            var fcm = new FCM(serverKey);
            console.log(messageBody)
            // let deviceTokens = dynamoOperations.findUserById(userId)
            var message = { //this may vary according to the message type (single recipient, multicast, topic, et cetera)
                to: deviceToken,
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
                    console.log("Something has gone wrong!", err);
                    resolve('not sent message')
                } else {
                    console.log("Successfully sent with response: ", JSON.stringify(response));
                    resolve("sent")
                }
            });
        } catch (e) {
            console.log('Err in push notification', e)
            resolve('not sent message')
        }
    })
}
// SendMessage("hi", "123")
module.exports = { SendMessage };