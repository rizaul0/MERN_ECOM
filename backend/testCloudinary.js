const cloudinary = require("./config/cloudinary");

async function testCloudinary() {
  try {
    const result = await cloudinary.api.ping();

    console.log("CLOUDINARY PING SUCCESS:");
    console.log(result);
  } catch (error) {
    console.log("CLOUDINARY PING FAILED");
    console.log("Message:", error.message);
    console.log("HTTP Code:", error.http_code);
    console.log("Error:", error.error);
  }
}

testCloudinary();