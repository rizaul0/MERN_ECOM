const  Product = require("../model/products.js");
const cloudinary = require("../config/cloudinary.js");

const getProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const createProduct = async (req, res) => {
  try {
    // console.log("BODY:", req.body);
    // console.log("FILE:", req.file);

    const { name, price, description, category, stock } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Image is required"
      });
    }

    // Upload image to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "products"
    });

    // console.log("Cloudinary upload successful:");
    // console.log(result.secure_url);

    // IMPORTANT: use lowercase `product`
    const newProduct = new Product({
      name,
      price: Number(price),
      description,
      category,
      stock: Number(stock),
      image: result.secure_url
    });

    await newProduct.save();

    res.status(201).json(newProduct);

  } catch (error) {
    // console.error("CREATE PRODUCT ERROR:", error);

    res.status(500).json({
      message: error.message
    });
  }
};


// const createProduct = async (req, res) => {
//   try {
//     const { name, price, description, category, stock } = req.body;

//     console.log("BODY:", req.body);
//     console.log("FILE:", req.file);

//     if (!req.file) {
//       return res.status(400).json({
//         message: "Image is required",
//       });
//     }

//     console.log("Uploading image:", req.file.path);

//     const result = await cloudinary.uploader.upload(req.file.path);

//     console.log("CLOUDINARY RESULT:", result);

//     const newProduct = new product({
//       name,
//       price,
//       description,
//       category,
//       stock,
//       image: result.secure_url,
//     });

//     await newProduct.save();

//     res.status(201).json(newProduct);

//   } catch (error) {
//     console.error("CREATE PRODUCT ERROR:", error);
//     console.error("ERROR MESSAGE:", error.message);
//     console.error("ERROR HTTP CODE:", error.http_code);
//     console.error("ERROR RESPONSE:", error.error);

//     res.status(500).json({
//       message: error.message,
//       cloudinaryError: error.error || null,
//     });
//   }
// };
const getProductById = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const { name, price, description, category, stock } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Update product fields
    product.name = name || product.name;
    product.price = price || product.price;
    product.description = description || product.description;
    product.category = category || product.category;
    product.stock = stock || product.stock;
    if (req.file) {
      const result = await cloudinary.uploader.upload(req.file.path);
      // console.log("CLOUDINARY RESULT:", result);
      product.image = result.secure_url;
    }

    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    await product.remove();
    res.json({ message: "Product removed" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProducts,
  createProduct,
  getProductById,
  updateProduct,
  deleteProduct
};


