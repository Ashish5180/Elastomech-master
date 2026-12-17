import "dotenv/config";
import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import cors from "cors";
import connectDB from "./database/connect.js";
import Inventory from "./models/inventoryModal.js";
import Formula from "./models/formulaModal.js";
import orderRoutes from "./router/orderRouter.js";
import itemRoutes from "./router/inventory.js";
import dispatchRoutes from "./router/dispatch.js";
import authRouter from "./router/login.js";
import productRouter from "./router/productRouter.js";
import notesRouter from "./router/notesRouter.js";
import formulaRouter from "./router/formula.js";

const app = express();
const __dirname = path.resolve();
const PORT = process.env.PORT || 5001;
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:3000,http://localhost:3001")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Connect to database
if (process.env.NODE_ENV !== "test") {
  connectDB();
}

// Middleware
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, "public")));

// Health / root route
app.get("/", (req, res) => res.json({ status: "ok", service: "ElastoMech API" }));

// API Routes
app.use("/api/orders", orderRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/formulas", formulaRouter);
app.use("/api/dispatch", dispatchRoutes);
app.use("/api/notes", notesRouter);

// Existing Routes

// Get all materials
app.get("/api/materials", async (req, res) => {
  try {
    const materials = await Inventory.find();
    res.json(materials);
  } catch (error) {
    res.status(500).json({ message: "Error fetching materials", error });
  }
});

// Get material logs
app.get("/api/materials/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const material = await Inventory.findById(id);
    if (material) {
      res.json({ logs: material.logs });
    } else {
      res.status(404).json({ message: "Material not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Error fetching material logs", error });
  }
});

// Log inventory transaction
app.post("/api/materials/:id/update", async (req, res) => {
  const { id } = req.params;
  const { particulars, inward, outward, remarks } = req.body;

  if (!particulars || (!inward && !outward)) {
    return res.status(400).json({ message: "Invalid transaction data" });
  }

  try {
    const material = await Inventory.findById(id);
    if (!material) {
      return res.status(404).json({ message: "Material not found" });
    }

    // Calculate new balance
    const inwardQty = Number(inward) || 0;
    const outwardQty = Number(outward) || 0;
    const lastBalance = material.logs.length
      ? material.logs[material.logs.length - 1].balance
      : 0;
    const newBalance = lastBalance + inwardQty - outwardQty;

    // Add new log entry
    const newLog = {
      date: new Date(),
      particulars,
      inward: inwardQty,
      outward: outwardQty,
      balance: newBalance,
      remarks,
    };
    material.logs.push(newLog);

    // Update material quantity
    material.quantity = newBalance;
    await material.save();

    res.json({ logs: material.logs });
  } catch (error) {
    res.status(500).json({ message: "Error updating inventory", error });
  }
});

// Formula Routes
app.get("/api/formulas", async (req, res) => {
  try {
    const formulas = await Formula.find();
    res.json(formulas);
  } catch (err) {
    res.status(500).json({ message: "Error retrieving formulas", error: err });
  }
});

app.get("/api/formulas/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const formula = await Formula.findById(id);
    if (formula) {
      res.json(formula);
    } else {
      res.status(404).json({ message: "Formula not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error retrieving formula", error: err });
  }
});

app.post("/api/formulas", async (req, res) => {
  const { name, lotMultiplier, ingredients, totalWeight } = req.body;

  if (!name || name.trim() === "") {
    return res.status(400).json({ message: "Formula name is required" });
  }

  if (!ingredients || ingredients.length === 0) {
    return res.status(400).json({ message: "Ingredients are required" });
  }

  if (totalWeight == null || totalWeight <= 0) {
    return res
      .status(400)
      .json({ message: "Total weight is required and must be greater than 0" });
  }

  try {
    const existingFormula = await Formula.findOne({ name });
    if (existingFormula) {
      return res.status(400).json({ message: "Formula already exists" });
    }

    const newFormula = new Formula({
      name,
      lotMultiplier,
      ingredients,
      totalWeight,
    });
    await newFormula.save();
    res.status(201).json({
      message: "Formula added successfully",
      formula: newFormula,
    });
  } catch (err) {
    res.status(500).json({ message: "Error adding formula", error: err });
  }
});

app.put("/api/formulas/:id", async (req, res) => {
  const { id } = req.params;
  const { name, lotMultiplier, ingredients, totalWeight } = req.body;
  if (!name || !ingredients || ingredients.length === 0) {
    return res.status(400).json({ message: "Invalid formula data" });
  }

  try {
    const updatePayload = { name, ingredients };
    if (lotMultiplier !== undefined) updatePayload.lotMultiplier = lotMultiplier;
    if (totalWeight !== undefined) updatePayload.totalWeight = totalWeight;

    const updatedFormula = await Formula.findByIdAndUpdate(
      id,
      updatePayload,
      { new: true }
    );
    if (updatedFormula) {
      res.json({
        message: "Formula updated successfully",
        formula: updatedFormula,
      });
    } else {
      res.status(404).json({ message: "Formula not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error updating formula", error: err });
  }
});

app.delete("/api/formulas/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const deletedFormula = await Formula.findByIdAndDelete(id);
    if (deletedFormula) {
      res.json({
        message: "Formula deleted successfully",
        formula: deletedFormula,
      });
    } else {
      res.status(404).json({ message: "Formula not found" });
    }
  } catch (err) {
    res.status(500).json({ message: "Error deleting formula", error: err });
  }
});

// Error handler middleware (must be registered after all routes)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

export default app;