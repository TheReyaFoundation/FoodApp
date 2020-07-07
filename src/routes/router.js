let express = require('express')
let router = express.Router()
let otpController = require("../controllers/otp.controller")
let userController = require("../controllers/user.controller")
// middleware that is specific to this router
router.use(function timeLog (req, res, next) {
    console.log('Time: ', Date.now())
    next()
})
// define the home page route
router.get('/', function (req, res) {
    res.send('App home page')
})
// define the about route
router.get('/user', function (req, res) {
    res.send('About birds')
})

router.post('/send_otp', otpController.sendOtp)
router.post('/registerProvider', otpController.registerProvider)
router.post('/registerConsumer', otpController.registerConsumer)
router.post('/login', otpController.loginUser)
router.get('/getUserByPhone', userController.getUser)
router.put('/updateUser/:userId', userController.updateUser)

module.exports = router