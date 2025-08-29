import express from "express";
import { v4 as uuidv4 } from "uuid";
import fs from "fs";

const app = express();
app.use(express.json());

const config = JSON.parse(fs.readFileSync("./config.json", "utf-8"));

function alternatingCapsReverse(arr) {
  let str = arr.join("");
  str = str.split("").reverse().join("");
  return str
    .split("")
    .map((ch, i) => (i % 2 === 0 ? ch.toUpperCase() : ch.toLowerCase()))
    .join("");
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "running", uptime: process.uptime().toFixed(2) + "s" });
});

app.post("/bfhl", (req, res) => {
  try {
    const input = req.body.data;
    if (!Array.isArray(input)) {
      return res.status(400).json({ is_success: false, message: "Invalid input" });
    }

    let odd_numbers = [];
    let even_numbers = [];
    let alphabets = [];
    let special_characters = [];
    let sum = 0;

    input.forEach((item) => {
      if (!isNaN(item)) {
        let num = parseInt(item);
        if (!isNaN(num)) {
          if (num % 2 === 0) even_numbers.push(item.toString());
          else odd_numbers.push(item.toString());
          sum += num;
        }
      } else if (/^[a-zA-Z]+$/.test(item)) {
        alphabets.push(item.toUpperCase());
      } else {
        special_characters.push(item);
      }
    });

    return res.status(200).json({
      is_success: true,
      user_id: `${config.full_name}_${config.dob}`,
      email: config.email,
      roll_number: config.roll_number,
      odd_numbers,
      even_numbers,
      alphabets,
      special_characters,
      sum: sum.toString(),
      concat_string: alternatingCapsReverse(alphabets),
      timestamp: new Date().toISOString(),
      request_id: uuidv4()
    });
  } catch (error) {
    return res.status(500).json({ is_success: false, message: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
