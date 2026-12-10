const express = require("express");
const taskRoutes = require("./routes/taskRoutes");

const app = express();

// Middleware to read JSON data
app.use(express.json());

// Task API routes
app.use("/api/tasks", taskRoutes);

// Error handling middleware
let errMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;

    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

app.use(errMiddleware);

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Start server
app.listen(3000, () => {
    console.log("Server started on port 3000");
});