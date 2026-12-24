import express from "express";
import http from "http";
import cors from "cors";
import { initializeSocket } from "./config/socket.js";
import dotenv from "dotenv";
import pool from "./connection/db.js";  
import productsRoute from "./routes/productsRoute/index.js";
import categoryRoute from "./routes/categoryRoute/index.js";
import authRoute from "./routes/authRoute/index.js";
import subcategoryRoute from "./routes/subcategoryRoute/index.js";
import userAddressesRoute from "./routes/useraddressesRoute/index.js";
import ordersRoute from "./routes/ordersRoute/index.js";
import { clerkMiddleware, getAuth } from "@clerk/express";

const app = express();


app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Clerk middleware must run before protected routes
app.use(clerkMiddleware());

app.get("/", (req, res) => {
  res.send("Hello World");
});
app.use("/api/products", productsRoute);
app.use("/api/categories", categoryRoute);
app.use("/api/auth", authRoute);
app.use("/api/subcategories", subcategoryRoute);
app.use("/api/user-addresses", userAddressesRoute);
app.use("/api/orders", ordersRoute);

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = initializeSocket(server);


const port = process.env.PORT || 5000;

server.listen(port, "0.0.0.0", () => {
  console.log(`🚀 Server is running on port ${port}`);
});

pool.query("SELECT 1").then(()=>{
  console.log("👌 Database connection established successfully");
}).catch((error) => {
  console.error("❌Database connection failed:", error.message);
});