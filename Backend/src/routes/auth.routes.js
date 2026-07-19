const express = require('express');
const authController = require('../controllers/auth.controller');
const authMiddleware = require('../middlewares/auth.middleware');


const authRouter = express.Router();

/** jsDocComment
 * @routes POST /api/auth/register
 * @description register a new user
 * @access public
 */

authRouter.post('/register', authController.registerNewUser); // register api

/**
 * @routes POST /api/auth/login
 * @description login a new user
 * @access public
 */
authRouter.post('/login', authController.loginUser);

/**
 * @routes GET /api/auth/logout
 * @description logout user
 * @access public
 */
authRouter.get('/logout', authController.logoutUser);

/**
 * @routes GET /api/auth/get-me
 * @description get the current logged in user
 * @access private
 */
authRouter.get('/get-me', authMiddleware.authUser, authController.getMeUser);


module.exports = authRouter;