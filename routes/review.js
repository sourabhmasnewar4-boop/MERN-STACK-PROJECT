const express = require("express");
const router = express.Router({ mergeParams: true });

const WrapAsync = require("../utils/WrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const ReviewController = require("../controllers/reviews.js");

const {
    validateReview,
    isLoggedIn,
    isReviewAuthor
} = require("../middleware.js");


// ================= CREATE REVIEW =================

router.post(
    "/",
    isLoggedIn,
    validateReview,
    WrapAsync(ReviewController.createreview)
);


// ================= DELETE REVIEW =================

router.delete(
    "/:reviewId",
    isLoggedIn,
    isReviewAuthor,
    WrapAsync(ReviewController.destroyReviews)
);


module.exports = router;