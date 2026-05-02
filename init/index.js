const mongoose = require("mongoose");
const initdata = require("./data");
const Listing = require("../models/listing");

const Mongo_url = "mongodb://127.0.0.1:27017/wanderlust";

async function main() {
    await mongoose.connect(Mongo_url);
}

// Connect to database
main()
.then(() => {
    console.log("Connected to database");
    initDB();   // call database initialization
})
.catch((err) => {
    console.log("Error connecting to database", err);
});


// Initialize DB
const initDB = async () => {
    try {
        await Listing.deleteMany({});
        await Listing.insertMany(initdata.data);
        console.log("Database initialized with sample data");
    } catch (err) {
        console.log("Error initializing DB:", err);
    }
};