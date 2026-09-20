const express = require("express");
const router = express.Router();

const WrapAsync = require("../utils/WrapAsync.js");
const listingController = require("../controllers/listings.js");
const multer  = require('multer')
const {storage}= require("../cloudConfig.js");
const upload = multer({ storage })


const {
    isLoggedIn,
    isOwner,
    validateListing
} = require("../middleware.js");


router.route("/")
    .get(
        WrapAsync(listingController.index)
    )
    .post(
        isLoggedIn,
        upload.single("listingimage"),
        validateListing,
        WrapAsync(listingController.createListing)
    );
   




// ================= NEW LISTING =================

router.get(
    "/new",
    isLoggedIn,
    listingController.renderNewForm
);


// ================= SHOW / UPDATE / DELETE =================

router.route("/:id")
    .get(
        WrapAsync(listingController.showListing)
    )
    .put(
        isLoggedIn,
        isOwner,
        upload.single("listingimage"),
        validateListing,
        WrapAsync(listingController.updateListing)
    )
    .delete(
        isLoggedIn,
        isOwner,
        WrapAsync(listingController.destroyListing)
    );


// ================= EDIT LISTING =================

router.get(
    "/:id/edit",
    isLoggedIn,
    isOwner,
    WrapAsync(listingController.renderEditForm)
);


module.exports = router;