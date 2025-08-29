"use strict";
/** Database setup for jobworx. */
const pg = require("pg");
require("dotenv").config();

const dbConfig = {
  host: process.env.PGHOST || "localhost",
  user: process.env.PGUSER || "jean-philippbruehwiler",
  port: process.env.PGPORT || 5432,
  database: process.env.PGDATABASE || "jobworx",
  password: process.env.PGPASSWORD || "",
  ssl: false, // or remove this entirely for local dev
};


const db = new pg.Client(dbConfig);

// Connect to the database
db.connect((err) => {
  if (err) {
    console.error("DB connection error:", err.stack);
  } else {
    console.log("✅ Connected to DB successfully");
  }
});

module.exports = db;
