// const express = require("express")
import express from "express";
import mongoose from "mongoose";
import UserAuth from "./userModel.js";
import bcrypt from "bcryptjs";
import sendMailSignUp from "./lib/sendMailSignUp.js";
import sendMailLoginIn from "./lib/sendMailLogin.js";
import sendMailForgotPassword from "./lib/sendForgotPassword.js";

const app = express();
app.use(express.json());

const PORT = 3000;

mongoose
  .connect(MONGODB_URL)
  .then(() => {
    console.log("MONGO_DB connected 💻");
    app.listen(PORT, () => {
      console.log("server is running on 🏃🏼‍♂️‍➡️🏃🏼‍♂️‍➡️", PORT);
    });
  })
  .catch((err) => {
    console.log(err);
  });

app.get("/", async (request, response) => {
  response.status(200).json({
    message: "project is running......",
  });
});

app.post("/sign-up", async (req, res) => {
  const { username, password, email, mobileNo, role, nin } = req.body;

  if (!username || !password || !email) {
    return res.status(400).json({
      message: "All field are required",
    });
  }

  if (password.length < 4) {
    return res.status(400).json({
      message: "Password should be me more than 4",
    });
  }
  const existingEmail = await UserAuth.findOne({ email });
  if (existingEmail) {
    return res.status(400).json({
      message: "user already exist",
    });
  }

  const generateRandom = Math.random() * 1000000000000;
  const nin9 = parseInt(generateRandom);

  const hashPassword = await bcrypt.hash(password, 12);

  const newUser = new UserAuth({
    username,
    email,
    password: hashPassword,
    role,
    mobileNo,
    nin: nin9,
  });

  console.log(sendMailLoginIn);

  sendMailSignUp(email);

  await newUser.save();
  return res.status(201).json({
    message: "user successfully create",
    newUser,
  });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({
      message: "All field are required",
    });
  }

  const user = await UserAuth.findOne({ email });

  if (!user) {
    return res.status(400).json({
      message: "user does not exist",
    });
  }
  const isMatch = bcrypt.compare(user?.password, password);

  if (!isMatch) {
    return res.status(400).json({
      message: "login details is incorrect",
    });
  }

  //! send email notification

  sendMailLoginIn(user);

  res.status(200).json({
    message: "success",
    userDetails: {
      email: user?.email,
      nin: user?.nin,
      role: user?.role,
      username: user?.username,
      mobile: user?.mobileNo,
    },
  });
});


app.post("/forget-password", async (req,res)=>{
  const {email} = req.body;
  if(!email) {
    return res.status(400).json({
      message: "All field are required"
    })
  }

  const findUser = await UserAuth.findOne({email})
  if(!findUser){
    return res.status(404).json({
      message: "user does not exist"
    })
  }

  sendMailForgotPassword(findUser?.email)

  return res.status(200).json({
    message: "email successfull sent",
    email: findUser?.email
  })

})





