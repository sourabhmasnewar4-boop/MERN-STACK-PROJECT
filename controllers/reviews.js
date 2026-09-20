const Listing = require("../models/listing.js");
const Review = require("../models/review.js");
const ExpressError = require("../utils/ExpressError.js");

module.exports.createreview = async (req, res) => {

    const listing = await Listing.findById(req.params.id);

    if (!listing) {
        throw new ExpressError(404, "Listing not found");
    }

    // Create review
    const newReview = new Review(req.body.review);

    // Set logged-in user as author
    newReview.author = req.user._id;

    // Save review
    await newReview.save();

    // Add review to listing
    listing.reviews.push(newReview._id);

    await listing.save();

    req.flash("success", "Review added successfully!");

    console.log("New review added:", newReview);

    res.redirect("/listings/" + listing._id);
};


module.exports.destroyReviews = async (req, res) => {

    const { id, reviewId } = req.params;

    // Remove review ID from listing
    await Listing.findByIdAndUpdate(
        id,
        {
            $pull: {
                reviews: reviewId
            }
        }
    );

    // Delete review document
    await Review.findByIdAndDelete(reviewId);

    req.flash("success", "Review deleted successfully!");

    res.redirect("/listings/" + id);
};