if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");

const listingRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");


// ================= DATABASE =================

const dbUrl = process.env.ATLASDB_URL;

async function main() {
    await mongoose.connect(dbUrl);
    console.log("Connected to database");

    app.listen(process.env.PORT || 8080, "0.0.0.0", () => {
        console.log("Server is running");
    });
}

main().catch((err) => {
    console.error("Database connection error:", err);
    process.exit(1);
});


// ================= VIEW ENGINE =================

app.engine("ejs", ejsMate);

app.set("view engine", "ejs");

app.set(
    "views",
    path.join(__dirname, "views")
);


// ================= MIDDLEWARE =================

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(express.json());

app.use(methodOverride("_method"));

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);


// ================= SESSION =================

const store = MongoStore.create({
    mongoUrl: dbUrl,

    crypto: {
        secret: "mysupersecretcode"
    },

    touchAfter: 24 * 3600
});

store.on("error", (err) => {
    console.log("ERROR IN MONGO SESSION STORE:", err);
});


const sessionOptions = {
    store: store,

    secret: "mysupersecretcode",

    resave: false,

    saveUninitialized: true,

    cookie: {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000
    }
};

app.use(
    session(sessionOptions)
);

app.use(flash());


// ================= PASSPORT =================

app.use(passport.initialize());

app.use(passport.session());

passport.use(
    new LocalStrategy(
        User.authenticate()
    )
);

passport.serializeUser(
    User.serializeUser()
);

passport.deserializeUser(
    User.deserializeUser()
);


// ================= LOCALS =================

app.use((req, res, next) => {

    res.locals.success = req.flash("success");

    res.locals.error = req.flash("error");

    // Current logged-in user
    res.locals.curruser = req.user || null;

    next();
});


// ================= ROUTES =================

app.use(
    "/listings",
    listingRouter
);

app.use(
    "/listings/:id/reviews",
    reviewsRouter
);

app.use(
    "/",
    userRouter
);


// ================= 404 ERROR =================

app.all(/(.*)/, (req, res, next) => {

    next(
        new ExpressError(
            404,
            "Page Not Found"
        )
    );

});


// ================= ERROR HANDLING =================

app.use((err, req, res, next) => {

    const {
        statusCode = 500,
        message = "Something went wrong"
    } = err;

    res.status(statusCode).render(
        "listings/error.ejs",
        {
            err
        }
    );

});


// ================= SERVER =================

app.listen(process.env.PORT || 8080, "0.0.0.0", () => {
    console.log(`Server is running on port ${process.env.PORT || 8080}`);
});

module.exports = app;
