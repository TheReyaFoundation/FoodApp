'use strict';

const AWS = require('aws-sdk');
const region = 'us-east-1';
let dynamoOperations = require('../common/dynamo')

// var title = 'Test message sent from Amazon Pinpoint.';

// // The content of the push notification.
// var message = 'This is a sample message sent from Amazon Pinpoint by using the '
//     + 'AWS SDK for JavaScript in Node.js';

// var applicationId = '2f6394f8ef4e435f91ac531f3968a01b';

// var recipient = {
//     'token': 'cCUYoPbESqS4mnygD0B4oy:APA91bHjXIOSFG3w5ZeqbE3NSJXStQzdSzNp6LHcRMYjCUX1or-nk8QOhHcLruut7JE7YSgTAKFCb3DrNhNBQ3w6JPwRvfz6gmqpNEHml_uNCT9lfmpre_pA3h1CD7FqJRh15Zm0QfO3',
//     'service': 'GCM'
// };

// // The action that should occur when the recipient taps the message. Possible
// // values are OPEN_APP (opens the app or brings it to the foreground),
// // DEEP_LINK (opens the app to a specific page or interface), or URL (opens a
// // specific URL in the device's web browser.)
// var action = 'URL';

// // This value is only required if you use the URL action. This variable contains
// // the URL that opens in the recipient's web browser.
// var url = 'https://www.example.com';

// // The priority of the push notification. If the value is 'normal', then the
// // delivery of the message is optimized for battery usage on the recipient's
// // device, and could be delayed. If the value is 'high', then the notification is
// // sent immediately, and might wake a sleeping device.
// var priority = 'high';

// // The amount of time, in seconds, that the push notification service provider
// // (such as FCM or APNS) should attempt to deliver the message before dropping
// // it. Not all providers allow you specify a TTL value.
// var ttl = 30;

// // Boolean that specifies whether the notification is sent as a silent
// // notification (a notification that doesn't display on the recipient's device).
// var silent = false;

// function CreateMessageRequest() {
//     var token = recipient['token'];
//     var service = recipient['service'];
//     if (service == 'GCM') {
//         var messageRequest = {
//             'Addresses': {
//                 [token]: {
//                     'ChannelType': 'GCM'
//                 }
//             },
//             'MessageConfiguration': {
//                 'GCMMessage': {
//                     'Action': action,
//                     'Body': message,
//                     'Priority': priority,
//                     'SilentPush': silent,
//                     'Title': title,
//                     'TimeToLive': ttl,
//                     'Url': url
//                 }
//             }
//         };
//     } else if (service == 'APNS') {
//         var messageRequest = {
//             'Addresses': {
//                 [token]: {
//                     'ChannelType': 'APNS'
//                 }
//             },
//             'MessageConfiguration': {
//                 'APNSMessage': {
//                     'Action': action,
//                     'Body': message,
//                     'Priority': priority,
//                     'SilentPush': silent,
//                     'Title': title,
//                     'TimeToLive': ttl,
//                     'Url': url
//                 }
//             }
//         };
//     } else if (service == 'BAIDU') {
//         var messageRequest = {
//             'Addresses': {
//                 [token]: {
//                     'ChannelType': 'BAIDU'
//                 }
//             },
//             'MessageConfiguration': {
//                 'BaiduMessage': {
//                     'Action': action,
//                     'Body': message,
//                     'SilentPush': silent,
//                     'Title': title,
//                     'TimeToLive': ttl,
//                     'Url': url
//                 }
//             }
//         };
//     } else if (service == 'ADM') {
//         var messageRequest = {
//             'Addresses': {
//                 [token]: {
//                     'ChannelType': 'ADM'
//                 }
//             },
//             'MessageConfiguration': {
//                 'ADMMessage': {
//                     'Action': action,
//                     'Body': message,
//                     'SilentPush': silent,
//                     'Title': title,
//                     'Url': url
//                 }
//             }
//         };
//     }

//     return messageRequest
// }

// function ShowOutput(data) {
//     if (data["MessageResponse"]["Result"][recipient["token"]]["DeliveryStatus"]
//         == "SUCCESSFUL") {
//         var status = "Message sent! Response information: ";
//     } else {
//         var status = "The message wasn't sent. Response information: ";
//     }
//     console.log(status);
//     console.dir(data, { depth: null });
// }

function SendMessage(messageBody, userId) {
    var FCM = require('fcm-node');
    var serverKey = 'AAAAuo3JRb0:APA91bEJ3Fx2zjI4HCwVsd_WYMAuis9P0_NWtas0hOBr6aldOul1NhP8mQngp9Eg0G-FVCVWbbdhV6lAm2yxU9CJWENdS0Pl0q5d4oDx4bQQus3IZ1P_uhUD3RUwBo2LEQA-4Wwmbrzd'; //put your server key here
    var fcm = new FCM(serverKey);
    let deviceTokens = dynamoOperations.findUserById(userId)
    var message = { //this may vary according to the message type (single recipient, multicast, topic, et cetera)
        to: 'cCUYoPbESqS4mnygD0B4oy:APA91bHjXIOSFG3w5ZeqbE3NSJXStQzdSzNp6LHcRMYjCUX1or-nk8QOhHcLruut7JE7YSgTAKFCb3DrNhNBQ3w6JPwRvfz6gmqpNEHml_uNCT9lfmpre_pA3h1CD7FqJRh15Zm0QfO3',

        notification: {
            title: 'Title of your push notification',
            body: 'Body of your push notification'
        },

        data: {  //you can send only notification or only data(or include both)
            my_key: 'my value',
            my_another_key: 'my another value'
        }
    };

    fcm.send(message, function (err, response) {
        if (err) {
            console.log("Something has gone wrong!");
        } else {
            console.log("Successfully sent with response: ", response);
        }
    });
}
SendMessage()
// module.exports = { SendMessage };