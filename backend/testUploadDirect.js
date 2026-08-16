const fs = require("fs");
const axios = require("axios");
const FormData = require("form-data");
require("dotenv").config();

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

const filePath = "./uploads/test.jpg";

async function testUpload() {
  try {
    const form = new FormData();

    form.append("file", fs.createReadStream(filePath));

    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      form,
      {
        headers: {
          ...form.getHeaders()
        },
        auth: {
          username: apiKey,
          password: apiSecret
        }
      }
    );

    console.log("UPLOAD SUCCESS:");
    console.log(response.data);

  } catch (error) {

    console.log("UPLOAD FAILED");

    if (error.response) {
      console.log("STATUS:", error.response.status);
      console.log("HEADERS:", error.response.headers);
      console.log("DATA:", error.response.data);
    } else {
      console.log("MESSAGE:", error.message);
    }
  }
}

testUpload();