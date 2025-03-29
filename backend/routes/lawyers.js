const express = require("express");
const Lawyer = require("../models/Lawyer");

const router = express.Router();

// Get all lawyers
router.get("/", async (req, res) => {
    try {
        const lawyers = await Lawyer.find();
        res.json(lawyers);
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
});

// Add a lawyer
router.post("/", async (req, res) => {
    try {
        const { name, specialization, location, fee } = req.body;
        const newLawyer = new Lawyer({ name, specialization, location, fee });
        await newLawyer.save();
        res.status(201).json(newLawyer);
    } catch (error) {
        res.status(400).json({ message: "Error adding lawyer" });
    }
});

module.exports = router;
