import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// ES module __dirname replacement (for controllers folder)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, "..", "data", "clients.json");

const saveClients = (clients) => {
  fs.writeFileSync(dataPath, JSON.stringify(clients, null, 2), "utf-8");
};

const getNextId = (clients) => {
  const maxId = clients.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0);
  return maxId + 1;
};

const normalizeRisk = (risk) => {
  const allowed = ["Low", "Medium", "High"];
  if (!risk) return "Low";
  const fixed = risk[0].toUpperCase() + risk.slice(1).toLowerCase();
  return allowed.includes(fixed) ? fixed : "Low";
};

const loadClients = () => {
  const raw = fs.readFileSync(dataPath, "utf-8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
};


const findClientById = (clients, id) =>
  clients.find(c => String(c.id) === String(id));

// SSR: Home
export const renderHome = (req, res) => {
  res.render("pages/home", {
    pageTitle: "Home",
    message:
      "This portal demonstrates dynamic server-side rendering using EJS layouts and partials. JSON APIs are available for an AngularJS frontend that will be added later.",
    now: new Date().toLocaleString()
  });
};

// SSR: Clients list
export const renderClientsList = (req, res) => {
  const clients = loadClients();

  res.render("pages/clients", {
    pageTitle: "Clients",
    clients,
    totalClients: clients.length,
    now: new Date().toLocaleString()
  });
};

// SSR: Client details
export const renderClientDetails = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }
  
  res.render("pages/clientDetails", {
    pageTitle: "Client Profile",
    clientt,
    now: new Date().toLocaleString()
  });
};

// SSR: Create Client
export const renderCreateClient = (req, res) => {
  res.render("pages/clientCreate", {
    pageTitle: "Create Client",
    now: new Date().toLocaleString(),
    errors: [],
    form: { fullName: "", email: "", riskCategory: "Low" }
  });
};

export const handleCreateClient = (req, res) => {
  const clients = loadClients();
  const { fullName, email, riskCategory } = req.body;

  const errors = [];
  if (!fullName || !fullName.trim()) errors.push("Full Name is required.");
  if (!email || !email.trim()) errors.push("Email is required.");

  if (errors.length) {
    return res.status(400).render("pages/clientCreate", {
      pageTitle: "Create Client",
      now: new Date().toLocaleString(),
      errors,
      form: { fullName, email, riskCategory }
    });
  }

  const newClient = {
    id: getNextId(clients),
    fullName: fullName.trim(),
    email: email.trim(),
    riskCategory: normalizeRisk(riskCategory),
    createdDate: new Date().toISOString().slice(0, 10)
  };

  clients.push(newClient);
  saveClients(clients);

  return res.redirect("/clients");
};

//SSR: Update Client
export const renderEditClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);

  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  res.render("pages/clientEdit", {
    pageTitle: "Edit Client",
    now: new Date().toLocaleString(),
    errors: [],
    clientt
  });
};

export const handleUpdateClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);

  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  const { fullName, email, riskCategory } = req.body;

  const errors = [];
  if (!fullName || !fullName.trim()) errors.push("Full Name is required.");
  if (!email || !email.trim()) errors.push("Email is required.");

  if (errors.length) {
    return res.status(400).render("pages/clientEdit", {
      pageTitle: "Edit Client",
      now: new Date().toLocaleString(),
      errors,
      clientt: { ...clientt, fullName, email, riskCategory }
    });
  }

  clientt.fullName = fullName.trim();
  clientt.email = email.trim();
  clientt.riskCategory = normalizeRisk(riskCategory);

  saveClients(clients);
  return res.redirect(`/clients/${clientt.id}`);
};

//SSR: Delete Client 
export const renderDeleteClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);

  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  res.render("pages/clientDelete", {
    pageTitle: "Delete Client",
    now: new Date().toLocaleString(),
    clientt
  });
};

export const handleDeleteClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);

  if (!clientt) {
    return res.status(404).render("pages/home", {
      pageTitle: "Client Not Found",
      message: `No client record found for id: ${req.params.id}`,
      now: new Date().toLocaleString()
    });
  }

  const updated = clients.filter(c => String(c.id) !== String(req.params.id));
  saveClients(updated);

  return res.redirect("/clients");
};

// API: all clients
export const apiGetClients = (req, res) => {
  const clients = loadClients();
  res.json({ total: clients.length, clients });
};

// API: client by id
export const apiGetClientById = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);

  if (!clientt) {
    return res.status(404).json({ error: "Client Not Found", id: req.params.id });
  }

  res.json({ clientt });
};


// API : Create Client
export const apiCreateClient = (req, res) => {
  const clients = loadClients();
  const { fullName, email, riskCategory } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ error: "fullName and email are required" });
  }

  const newClient = {
    id: getNextId(clients),
    fullName: String(fullName).trim(),
    email: String(email).trim(),
    riskCategory: normalizeRisk(riskCategory),
    createdDate: new Date().toISOString().slice(0, 10)
  };

  clients.push(newClient);
  saveClients(clients);
  return res.status(201).json({ client: newClient });
};


//API : Update Client
export const apiUpdateClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) return res.status(404).json({ error: "Client Not Found" });

  const { fullName, email, riskCategory } = req.body;

  if (fullName !== undefined) clientt.fullName = String(fullName).trim();
  if (email !== undefined) clientt.email = String(email).trim();
  if (riskCategory !== undefined) clientt.riskCategory = normalizeRisk(riskCategory);

  saveClients(clients);
  return res.json({ client: clientt });
};


//API: Delete Client
export const apiDeleteClient = (req, res) => {
  const clients = loadClients();
  const clientt = findClientById(clients, req.params.id);
  if (!clientt) return res.status(404).json({ error: "Client Not Found" });

  const updated = clients.filter(c => String(c.id) !== String(req.params.id));
  saveClients(updated);
  return res.json({ deleted: true, id: req.params.id });
};