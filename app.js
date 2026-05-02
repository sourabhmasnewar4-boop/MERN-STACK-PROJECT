const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const Listing = require("./models/listing.js");

const Mongo_url = "mongodb://127.0.0.1:27017/wanderlust";


// Connect MongoDB

async function main() {
    await mongoose.connect(Mongo_url);
}

main()
.then(() => {
    console.log("connected to database");
})
.catch((err) => {
    console.log("error connecting to database", err);
});


// View Engine Setup


app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// Middleware (VERY IMPORTANT)


app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, "public")));




// Home Route
app.get("/", (req, res) => {
    res.send("hello");
});

// Index Route
app.get("/listings", async (req, res) => {
    const alllistings = await Listing.find({});
    res.render("listings/index.ejs", { alllistings });
});

// New Route
app.get("/listings/new", (req, res) => {
    res.render("listings/new.ejs");
});

// Show Route
app.get("/listings/:id", async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id);

    res.render("listings/show.ejs", { listing });
});

// Create Route
app.post("/listings", async (req, res) => {

    console.log("BODY:", req.body);

    let newlisting = new Listing(req.body.listing);

    await newlisting.save();

    res.redirect("/listings");
});

// Edit Route
app.get("/listings/:id/edit", async (req, res) => {

    let { id } = req.params;

    const listing = await Listing.findById(id);

    res.render("listings/edit.ejs", { listing });

});

// Update Route
app.put("/listings/:id", async (req, res) => {

    let { id } = req.params;

    await Listing.findByIdAndUpdate(
        id,
        { ...req.body.listing }
    );

    res.redirect(`/listings/${id}`);

});

// delete route

app.delete("/listings/:id", async (req, res) => {
    let { id } = req.params;

   let deletedListing = await Listing.findByIdAndDelete(id);
   console.log("Deleted listing:", deletedListing);

   res.redirect("/listings");
});


app.listen(8080, () => {
    console.log("Server is running on port 8080");
});