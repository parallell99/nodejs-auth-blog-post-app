import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../utils/db.js";

const authRouter = Router();

// 🐨 Todo: Exercise #1
// ให้สร้าง API เพื่อเอาไว้ Register ตัว User แล้วเก็บข้อมูลไว้ใน Database ตามตารางที่ออกแบบไว้
authRouter.post("/register", async (req, res) => {
  try {
    const { username, password, firstName, lastName } = req.body;

    if(!username || !password || !firstName || !lastName) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const existingUser = await db.collection("users").findOne({ username: username });
    if(existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await db
      .collection("users")
      .insertOne({
        username: username,
        password: hashedPassword,
        firstName: firstName,
        lastName: lastName,
      });
    res.status(201).json("User registered successfully");
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🐨 Todo: Exercise #3
// ให้สร้าง API เพื่อเอาไว้ Login ตัว User ตามตารางที่ออกแบบไว
authRouter.post("/login", async (req,res) =>{
    try{
        const { username, password } = req.body;
        const user = await db.collection("users").findOne({ username: username });
        if(!user) {
            return res.status(400).json({ message: "User not found" });
        }
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid) {
            return res.status(400).json({ message: "Invalid password" });
        }
        if (!process.env.SECRET_KEY) {
            return res.status(500).json({ message: "Server configuration error" });
        }
        const token = jwt.sign({ userId: user._id }, process.env.SECRET_KEY);
        res.status(200).json({ token: token });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
  })

export default authRouter;
