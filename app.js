const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const WrapAsync = require("./utils/WrapAsync.js");

const Listing = require("./models/listing.js");

const Mongo_url = "mongodb://127.0.0.1:27017/wanderlust";

// ================= DATABASE =================
async function main() {
    await mongoose.connect(Mongo_url);
}

main()
.then(() => console.log("connected to database"))
.catch((err) => console.log("error connecting to database", err));


// ================= VIEW ENGINE (FIXED ORDER) =================
app.engine("ejs", ejsMate);   // 
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));


// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));


// ================= ROUTES =================

// Home
app.get("/", (req, res) => {
    res.send("hello");
});

// Index
app.get("/listings", async (req, res) => {
    const alllistings = await Listing.find({});
    res.render("listings/index.ejs", { alllistings });
});

// New
app.get("/listings/new", (req, res) => {
    res.render("listings/new.ejs");
});

// Show (FIXED NULL CHECK)
app.get("/listings/:id", async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        return res.send("Listing not found");
    }

    res.render("listings/show.ejs", { listing });
});

// Create
app.post("/listings", async (req, res) => {
    try {
        console.log("BODY:", req.body);

        let newlisting = new Listing(req.body.listing);

        await newlisting.save();

        res.redirect("/listings");
    } catch (err) {
      next(err);
    }
});

// Edit
app.get("/listings/:id/edit", async (req, res) => {
    let { id } = req.params;

    const listing = await Listing.findById(id);

    if (!listing) {
        return res.send("Listing not found");
    }

    res.render("listings/edit.ejs", { listing });
});

// Update
app.put("/listings/:id", async (req, res) => {
    let { id } = req.params;

    await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    res.redirect(`/listings/${id}`);
});

// Delete
app.delete("/listings/:id", async (req, res) => {
    let { id } = req.params;

    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log("Deleted listing:", deletedListing);

    res.redirect("/listings");
});

app.use((err, req, res, next) => {
    res.send("An error occurred: " + err.message);

});

// ================= SERVER =================
app.listen(8080, () => {
    console.log("Server is running on port 8080");
});