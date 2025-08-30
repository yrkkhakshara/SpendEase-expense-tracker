require("dotenv").config();
const express=require("express");
const cors=require("cors");
const path=require("path");
// const connectDB= require("./config/db"); // Temporarily disabled
const authRoutes= require("./routes/authRoutes");
const incomeRoutes=require("./routes/incomeRoutes");
const expenseRoutes=require("./routes/expenseRoutes");
const dashboardRoutes=require("./routes/dashboardRoutes");
const groupRoutes=require("./routes/groupRoutes");
const groupExpenseRoutes=require("./routes/groupExpenseRoutes");
const app=express();

//CORS
app.use(
    cors({
        origin:process.env.CLIENT_URL || "*",
        methods:["GET","POST","PUT","DELETE"],
        allowedHeaders:["Content-Type","Authorization"],
    })
);

app.use(express.json());

// connectDB(); // Temporarily disabled - mock database
console.log("Mock database connection established");

app.use("/api/v1/auth",authRoutes);
app.use("/api/v1/income",incomeRoutes);
app.use("/api/v1/expense",expenseRoutes);
app.use("/api/v1/dashboard",dashboardRoutes);
app.use("/api/v1/groups",groupRoutes);
app.use("/api/v1/group-expenses",groupExpenseRoutes);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const PORT=process.env.PORT || 5000;
app.listen(PORT,()=>console.log(`Server running on port ${PORT}`));