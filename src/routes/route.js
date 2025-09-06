const { QueryTypes } = require('sequelize');
const sequelize  = require('../databases/connection.js');
const Joi = require('joi').extend(require("@joi/date"));
const jwt = require('jsonwebtoken');
const { func } = require('joi');
const express = require('express');

const {
    addUsers,loginUsers,middleware,addProducts,addItem,CHECKOUT,getLog,getHistory
} = require('../controller/controller.js');


const router = express.Router();

router.post('/users/register',addUsers);
router.post('/users/login',loginUsers);
// router.post('/products',middleware,addProducts);
router.post('/products', [middleware(1, "Role tidak sesuai"), addProducts]);
router.post('/customers/add-items', [middleware(3, "Role tidak sesuai"), addItem]);
router.post('/checkout',CHECKOUT);
router.get('/logs',[middleware(1, "Role tidak sesuai"),getLog]);
router.get('/customers/history',getHistory);

module.exports = router;