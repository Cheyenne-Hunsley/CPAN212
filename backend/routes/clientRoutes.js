import express from "express";
import {
  renderHome,
  renderClientsList,
  renderClientDetails,
  renderCreateClient,
  handleCreateClient,
  renderEditClient,
  handleUpdateClient,
  renderDeleteClient,
  handleDeleteClient,
  apiGetClients,
  apiGetClientById,
  apiCreateClient,
  apiUpdateClient,
  apiDeleteClient
} from "../controllers/clientController.js";

const router = express.Router();

// SSR routes
router.get("/", renderHome);
router.get("/clients", renderClientsList);
router.get("/clients/new", renderCreateClient);
router.post("/clients", handleCreateClient);
router.get("/clients/:id/edit", renderEditClient);
router.post("/clients/:id", handleUpdateClient);
router.get("/clients/:id/delete", renderDeleteClient);
router.post("/clients/:id/delete", handleDeleteClient);
router.get("/clients/:id", renderClientDetails);

// API routes (AngularJS-ready)
router.get("/api/clients", apiGetClients);
router.get("/api/clients/:id", apiGetClientById);
router.post("/api/clients", apiCreateClient);
router.put("/api/clients/:id", apiUpdateClient);
router.delete("/api/clients/:id", apiDeleteClient);

export default router;
