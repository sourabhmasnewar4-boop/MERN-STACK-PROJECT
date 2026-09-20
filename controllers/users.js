const User = require("../models/user.js");

module.exports.rendersignup = (req, res) => {
    res.render("users/signup.ejs");
};

module.exports.signup = async (req, res, next) => {

    try {
        let { username, email, password } = req.body;

        const newUser = new User({
            username: username,
            email: email
        });

        let registerUser = await User.register(newUser, password);

        console.log(registerUser);

        req.login(registerUser, (err) => {

            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to Wanderlust");
            res.redirect("/listings");
        });

    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
};


module.exports.login = async (req, res) => {

    req.flash("success", "Welcome back to Wanderlust!");

    let redirectUrl = res.locals.redirectUrl || "/listings";

    delete req.session.redirectUrl;

    res.redirect(redirectUrl);
};


module.exports.renderloginForm = (req, res) => {
    res.render("users/login.ejs");
};


module.exports.logout = (req, res, next) => {

    req.logout((err) => {

        if (err) {
            return next(err);
        }

        req.flash("success", "You are logged out!");

        res.redirect("/listings");
    });

};