/**
 * MongoDB Atlas Example — Employee Management System
 *
 * Install: npm install mongodb dotenv
 * Run:     node mongodbExample.js
 *
 * Set your connection string in .env as MONGODB_URI=<your_atlas_uri>
 */

require("dotenv").config();
const { MongoClient, ObjectId } = require("mongodb");

// Fall back to a local instance only if no Atlas URI is configured
const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";

const DB_NAME = "employeeManagement";
const COLLECTION = "employees";

// Realistic seed data — each document represents a real employee record
const employees = [
  { name: "Alice Nguyen",   position: "Software Engineer",   department: "Engineering",  salary: 95000, status: "active",   joinedAt: new Date("2021-03-15") },
  { name: "Brian Okafor",   position: "Product Manager",     department: "Product",      salary: 105000, status: "active",  joinedAt: new Date("2020-07-01") },
  { name: "Carmen Silva",   position: "UX Designer",         department: "Design",       salary: 88000, status: "active",   joinedAt: new Date("2022-01-10") },
  { name: "David Park",     position: "DevOps Engineer",     department: "Engineering",  salary: 98000, status: "active",   joinedAt: new Date("2019-11-20") },
  { name: "Ella Thompson",  position: "HR Specialist",       department: "HR",           salary: 72000, status: "active",   joinedAt: new Date("2023-04-05") },
  { name: "Frank Müller",   position: "Data Analyst",        department: "Analytics",    salary: 85000, status: "inactive", joinedAt: new Date("2018-06-30") },
  { name: "Grace Kim",      position: "Backend Engineer",    department: "Engineering",  salary: 97000, status: "active",   joinedAt: new Date("2022-09-12") },
  { name: "Hassan Ali",     position: "Finance Manager",     department: "Finance",      salary: 110000, status: "active",  joinedAt: new Date("2017-02-14") },
  { name: "Isla Fernandez", position: "Marketing Lead",      department: "Marketing",    salary: 91000, status: "active",   joinedAt: new Date("2023-08-22") },
  { name: "James Wright",   position: "QA Engineer",         department: "Engineering",  salary: 80000, status: "inactive", joinedAt: new Date("2021-12-01") },
];

async function main() {
  const client = new MongoClient(uri);

  try {
    console.log("⏳ Connecting to MongoDB Atlas...");
    await client.connect();
    // Ping confirms the connection is alive before doing any real work
    await client.db("admin").command({ ping: 1 });
    console.log("✅ Connected successfully\n");

    const collection = client.db(DB_NAME).collection(COLLECTION);

    // Drop existing docs so re-running the script gives clean results
    await collection.deleteMany({});
    console.log("🗑️  Cleared existing documents\n");

    // insertMany returns the inserted IDs — useful for the single-doc lookup below
    const { insertedIds } = await collection.insertMany(employees);
    console.log(`📥 Inserted ${Object.keys(insertedIds).length} employee documents\n`);

    // Sort descending on joinedAt so the newest hires appear first
    const recent = await collection
      .find()
      .sort({ joinedAt: -1 })
      .limit(5)
      .toArray();

    console.log("📋 5 Most Recently Joined Employees:");
    recent.forEach((emp) => {
      console.log(
        `  • ${emp.name.padEnd(18)} | ${emp.position.padEnd(22)} | Joined: ${emp.joinedAt.toISOString().slice(0, 10)}`
      );
    });

    // Pick the first inserted ID to demonstrate a targeted _id lookup
    const firstId = insertedIds[0];
    const single = await collection.findOne({ _id: firstId });

    console.log("\n🔍 Single Document Lookup by _id:");
    console.log(JSON.stringify(single, null, 2));

  } catch (err) {
    // Surface the real error message so beginners know exactly what went wrong
    console.error("❌ MongoDB error:", err.message);
    process.exit(1);
  } finally {
    // Always close the connection — leaving it open keeps the process alive
    await client.close();
    console.log("\n🔌 Connection closed");
  }
}

main();
