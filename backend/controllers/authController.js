// const User=require('../models/User') // Temporarily disabled
const jwt=require("jsonwebtoken");

//generate JWT token
const generateToken=(id)=>{
    return jwt.sign({id},process.env.JWT_SECRET, {expiresIn: "1h"});

};

// Mock user storage (in memory - for demo purposes only)
const mockUsers = [];

//Controller functions
//Register User
exports.registerUser=async(req,res)=>{
    const {fullName,email,password,profileImageUrl}=req.body;

    //checking for missing fields
    if(!fullName ||!email ||!password){
        return res.status(400).json({message: "All fields are required"});
    }
    try{
        //checking if email aready exists
        console.log('Current mockUsers:', mockUsers.map(u => u.email));
        console.log('Attempting to register email:', email);
        
        const existingUser = mockUsers.find(user => user.email === email);
        if(existingUser){
            return res.status(400).json({message:"Email already in use"});
        }
        
        //create mock user
        const userId = Date.now().toString(); // Simple ID generation
        const user = {
            _id: userId,
            fullName,
            email,
            password, // In real app, this should be hashed
            profileImageUrl,
            createdAt: new Date()
        };
        
        // Add to mock storage
        mockUsers.push(user);
        
        console.log('User registered successfully:', user.email);
        console.log('Total users now:', mockUsers.length);
        
        res.status(201).json({
            success: true,
            id: user._id,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                profileImageUrl: user.profileImageUrl
            },
            token: generateToken(user._id),
        });

    }catch(err){
        res
        .status(500)
        .json({message:"Error registering user",error:err.message});
    }
};

//Login User
exports.loginUser=async(req,res)=>{
    const {email,password}= req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        const user = mockUsers.find(user => user.email === email);
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        // Simple password check (in real app, you'd compare hashed passwords)
        if (user.password !== password) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        console.log('User logged in successfully:', user.email);

        res.status(200).json({
            success: true,
            id: user._id,
            user: {
                _id: user._id,
                fullName: user.fullName,
                email: user.email,
                profileImageUrl: user.profileImageUrl
            },
            token: generateToken(user._id),
        });
    } catch (err) {
        res.status(500).json({ message: "Error logging in", error: err.message });
    }
};
//Get User Info
exports.getUserInfo=async(req,res)=>{
    try{
        const user = mockUsers.find(user => user._id === req.user.id);
        if(!user){
            return res.status(404).json({message:"User not found"});
        }
        
        // Remove password from response
        const userWithoutPassword = { ...user };
        delete userWithoutPassword.password;
        
        res.status(200).json(userWithoutPassword);
    }catch(err){
        res.status(500).json({message:"Error fetching user info",error:err.message});
    }
};

// Debug endpoint to check current users
exports.getDebugUsers = async(req, res) => {
    res.status(200).json({
        count: mockUsers.length,
        users: mockUsers.map(u => ({ id: u._id, email: u.email, fullName: u.fullName }))
    });
};