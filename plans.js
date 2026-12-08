const express = require("express");
const router = express.Router();

// Draft prices only. Confirm resource limits and costs before accepting customers.
const plans = [
  { code: "starter", name: "Starter", priceIdr: 15000, billing: "monthly", ramMb: 512, maxServers: 1 },
  { code: "basic", name: "Basic", priceIdr: 25000, billing: "monthly", ramMb: 1024, maxServers: 2 },
  { code: "premium", name: "Premium", priceIdr: 40000, billing: "monthly", ramMb: 2048, maxServers: 5 },
  { code: "ultimate", name: "Ultimate", priceIdr: 60000, billing: "monthly", ramMb: 4096, maxServers: 10 }
];

router.get("/", (_req, res) => res.json({ plans }));
module.exports = { router, plans };
