let express = require('express')
let router = express.Router()
let otpController = require("../controllers/otp.controller")
let userController = require("../controllers/user.controller")

router.use(function timeLog (req, res, next) {
    console.log('Time: ', Date.now())
    next()
})

router.post('/send_otp', otpController.sendOtp)
router.post('/registerProvider', otpController.registerProvider)
router.post('/registerConsumer', otpController.registerConsumer)
router.post('/login', otpController.loginUser)
router.get('/getUserByPhone/:phone', userController.getUser)
router.put('/updateUser/:userId', userController.updateUser)

module.exports = router