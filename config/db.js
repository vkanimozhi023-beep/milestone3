const mongoose=require("mongoose");

const connectDB=async()=>{
    try{
        await mongoose.connect("mongodb://localhost:27017/mytasks");
        console.log("mongoDB connect sucessfully");
    }
    catch(error){
        console.log("MongoDB connection error:",error.message);
        process.exit(1);
    }
};

module.exports=connectDB;