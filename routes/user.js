const express = require("express");
const router = express.Router();

const User = require("../models/user");
const wrapAsync = require("../utils/WrapAsync");
const passport = require("passport");

const { savedRedirectUrl } = require("../middleware");
const userController = require("../controllers/users");


// ================= SIGNUP =================

router.route("/signup")
.get(userController.rendersignup )
.post( wrapAsync(userController.signup));


// ================= LOGIN =================

router.route("/login")
.get(userController.renderloginForm )
.post(
    savedRedirectUrl,
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true
    }),userController.login
   
);


// ================= LOGOUT =================

router.get("/logout",userController.logout );


module.exports = router;