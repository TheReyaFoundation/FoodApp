let express = require('express')
let router = express.Router()
let otpController = require("../controllers/otp.controller")
let userController = require("../controllers/user.controller")
let productOfferingsController = require("../controllers/product_offerings.controller")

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
router.post('/addOffering', productOfferingsController.addOffering)
router.put('/updateOffering/:productOfferingId', productOfferingsController.updateOffering)
router.get('/getOffering/:productOfferingId', productOfferingsController.getOffering)
router.get('/getUserOfferings/:userId', productOfferingsController.getOfferingsByUserId)

module.exports = router