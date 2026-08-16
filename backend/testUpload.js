const cloudinary = require("./config/cloudinary");

async function testUpload() {
  try {
    const result = await cloudinary.uploader.upload(
      "./uploads/6b71c7d55a262f8cd684b8026ea267d4"
    );

    console.log("UPLOAD SUCCESS!");
    console.log("URL:", result.secure_url);
    console.log("Public ID:", result.public_id);
  } catch (error) {
    console.log("UPLOAD FAILED");
    console.log("Message:", error.message);
    console.log("HTTP Code:", error.http_code);
    console.log("Name:", error.name);
    console.log("Full error:", error);
  }
}

testUpload();