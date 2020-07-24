const axios = require("axios")
let userController = require("./user.controller")

exports.sendOtp = async (req, res) =>{
    if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }
    const sendOtp ={
        phone:req.body.number,
        requestType:"send"
    }
    console.log("req sent", sendOtp)
    try {
        let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", sendOtp)
        console.log(response.data)
        res.status(200).send({
            message: response.data.message
        });
    }catch (e) {
        res.status(500).send({
            message: "can't send otp"
        });
        console.log(e)
    }
};

exports.registerProvider = async (req, res) =>{
    if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }
    /*if (!req.body.otp) {
        res.status(400).send({
            message: "Otp can not be empty!"
        });
        return;
    }*/
    const verifyOtp ={
        phone:req.body.number,
        otpValue:req.body.otp,
        requestType:"verify"
    }
    console.log("req sent", verifyOtp)
    try {
        //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
        //console.log(response.data)
        let userRes = await userController.registerUser(req, res, "provider")
    }catch (e) {
        res.status(500).send({
            message: "can't verify otp"
        });
        console.log(e)
    }
};

exports.registerConsumer = async (req, res) =>{
    if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }
    /*if (!req.body.otp) {
        res.status(400).send({
            message: "Otp can not be empty!"
        });
        return;
    }*/
    const verifyOtp ={
        phone:req.body.number,
        otpValue:req.body.otp,
        requestType:"verify"
    }
    console.log("req sent", verifyOtp)
    try {
        //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
        //console.log(response.data)
        let userRes = await userController.registerUser(req, res, "consumer")
    }catch (e) {
        res.status(500).send({
            message: "can't send otp"
        });
        console.log(e)
    }
};

exports.loginUser = async (req, res) =>{
    if (!req.body.number) {
        res.status(400).send({
            message: "Number can not be empty!"
        });
        return;
    }
    /*if (!req.body.otp) {
        res.status(400).send({
            message: "Otp can not be empty!"
        });
        return;
    }*/
    const verifyOtp ={
        phone:req.body.number,
        otpValue:req.body.otp,
        requestType:"verify"
    }
    console.log("req sent", verifyOtp)
    try {
        //let response = await axios.post("https://wasavivax8.execute-api.us-east-1.amazonaws.com/dev/auth/identity", verifyOtp)
        //console.log(response.data)
        let userRes = await userController.getUser(req, res)
    }catch (e) {
        res.status(500).send({
            message: "can't verify otp"
        });
        console.log(e)
    }
};