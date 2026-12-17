const User = require("../../models/User");
const Role = require("../../models/Role");
const UserActivity = require("../../models/UserActivity");

const getErrorStatus = (error) => {
  if (error.code === 11000) return 409;
  return ["ValidationError", "CastError", "TypeError"].includes(error.name) ? 400 : 500;
};

const defaultRoles = [
  ["Administrator", "Full access to all inventory modules and system settings."],
  ["Inventory Manager", "Manage products, stock movements, counts and adjustments."],
  ["Purchase Executive", "Create purchase orders and manage vendor transactions."],
  ["Sales Executive", "Manage customer orders and sales-related stock operations."],
  ["Warehouse Staff", "Perform assigned stock-in, stock-out and transfer tasks."],
  ["Accountant", "View financial reports, invoices and transaction summaries."],
  ["Viewer", "Read-only access to permitted inventory information."],
  ["Billing Executive", "Create and update customer orders and billing records."],
  ["Inventory Executive", "Manage products, stock, inventory maintenance, and inventory reports."],
  ["Other Employee", "Access the employee dashboard only."],
  ["Admin", "Administrator access for existing accounts."],
  ["Manager", "Oversee operational modules across inventory, billing, and purchasing."],
  ["Staff", "Standard staff access for existing accounts."],
];
const permissionsVersion = 6;
const modules = [
  "Dashboard", "Product Management", "Stock Management", "Purchase Orders",
  "Vendors & Procurement", "Inventory Maintenance", "Inventory Audit",
  "Customer & Order Management", "Reports & Analytics", "User & Role Management",
];
const actions = ["View", "Create", "Edit", "Delete", "Approve", "Export"];

const permissionsForRole = (roleName) => {
  if (["Administrator", "Admin"].includes(roleName)) {
    return modules.map((module) => ({ module, actions: [...actions] }));
  }

  if (roleName === "Manager") {
    return modules.map((module) => ({
      module,
      actions: module === "User & Role Management" ? [] : [...actions],
    }));
  }

  const roleModules = {
    "Billing Executive": {
      "Dashboard": ["View"],
      "Product Management": ["View"],
      "Stock Management": ["View", "Create"],
      "Customer & Order Management": ["View", "Create", "Edit"],
    },
    "Inventory Executive": {
      "Dashboard": ["View"],
      "Product Management": ["View", "Create"],
      "Stock Management": ["View", "Create", "Edit"],
      "Purchase Orders": ["View"],
      "Inventory Maintenance": ["View", "Create", "Edit"],
      "Inventory Audit": ["View", "Create", "Edit"],
      "Reports & Analytics": ["View"],
    },
    "Purchase Executive": {
      "Dashboard": ["View"],
      "Purchase Orders": ["View", "Create", "Edit", "Delete", "Approve"],
      "Vendors & Procurement": ["View", "Create", "Edit"],
      "Reports & Analytics": ["View"],
    },
    "Other Employee": {
      "Dashboard": ["View"],
    },
  };
  if (roleModules[roleName]) {
    return modules.map((module) => ({
      module,
      actions: roleModules[roleName][module] || [],
    }));
  }

  const writeModules = {
    "Inventory Manager": ["Product Management", "Stock Management", "Inventory Maintenance", "Inventory Audit"],
    Manager: ["Product Management", "Stock Management", "Inventory Maintenance", "Inventory Audit"],
    "Purchase Executive": ["Purchase Orders", "Vendors & Procurement"],
    "Sales Executive": ["Customer & Order Management"],
    "Warehouse Staff": ["Stock Management", "Inventory Maintenance"],
  };
  const moduleWrites = writeModules[roleName] || [];

  return modules.map((module) => {
    if (module === "User & Role Management") {
      return { module, actions: [] };
    }

    const allowedActions = ["View"];
    if (moduleWrites.includes(module)) {
      allowedActions.push("Create", "Edit", "Delete");
    }
    if (
      (module === "Purchase Orders" && roleName === "Purchase Executive") ||
      (module === "Inventory Audit" && ["Inventory Manager", "Manager"].includes(roleName)) ||
      (module === "Stock Management" && ["Inventory Manager", "Manager"].includes(roleName))
    ) {
      allowedActions.push("Approve");
    }
    if (roleName === "Accountant" && module === "Reports & Analytics") {
      allowedActions.push("Export");
    }
    return { module, actions: allowedActions };
  });
};

const recordActivity = (actor, action, target, type) =>
  UserActivity.create({ actor, action, target, type });

const ensureDefaultRoles = async () => {
  const operations = defaultRoles.map(([name, desc]) => ({
    updateOne: {
      filter: { name },
      update: {
        $setOnInsert: {
          name,
          desc,
          isSystem: true,
          permissions: permissionsForRole(name),
          permissionsVersion,
        },
      },
      upsert: true,
    },
  }));
  await Role.bulkWrite(operations);
  await Role.bulkWrite(defaultRoles.map(([name]) => ({
    updateOne: {
      filter: {
        name,
        $or: [
          { permissionsVersion: { $lt: permissionsVersion } },
          { permissionsVersion: { $exists: false } },
        ],
      },
      update: {
        $set: {
          permissions: permissionsForRole(name),
          permissionsVersion,
        },
      },
    },
  })));
  const customerOrderPermissions = defaultRoles.map(([name]) => ({
    updateOne: {
      filter: { name, "permissions.module": { $ne: "Customer & Order Management" } },
      update: {
        $push: {
          permissions: permissionsForRole(name).find(
            (permission) => permission.module === "Customer & Order Management",
          ),
        },
      },
    },
  }));
  await Role.bulkWrite(customerOrderPermissions);
};

const getUsers = async (req, res) => {
  try {
    const { search = "", status } = req.query;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const query = {};
    if (status && ["Active", "Inactive"].includes(status)) query.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      query.$or = [{ name: regex }, { email: regex }, { role: regex }, { department: regex }];
    }
    const [users, total, active, inactive] = await Promise.all([
      User.find(query).select("-password").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(query),
      User.countDocuments({ $or: [{ status: "Active" }, { status: { $exists: false } }] }),
      User.countDocuments({ status: "Inactive" }),
    ]);
    res.json({
      success: true,
      users: users.map((user) => ({
        ...user,
        status: user.status || "Active",
        department: user.department || "Operations",
      })),
      total,
      active,
      inactive,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, phone } = req.body;
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim() ||
      typeof password !== "string" ||
      !password ||
      typeof role !== "string" ||
      !role
    ) {
      return res.status(400).json({ success: false, message: "Name, email, password, and role are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (!(await Role.exists({ name: role }))) {
      return res.status(400).json({ success: false, message: "Select a valid role" });
    }
    const user = await User.create({
      name: name.trim(), email: email.trim().toLowerCase(), password, role,
      department: department?.trim() || "Operations", phone,
    });
    await recordActivity(req.user._id, "Created a user", user.name, "User");
    res.status(201).json({ success: true, user: user.toObject({ transform: (_, value) => { delete value.password; return value; } }) });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.code === 11000 ? "A user with this email already exists" : error.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    const { name, email, password, role, department, phone, status } = req.body;
    if (role && !(await Role.exists({ name: role }))) {
      return res.status(400).json({ success: false, message: "Select a valid role" });
    }
    if (password && password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (name !== undefined) user.name = name.trim();
    if (email !== undefined) user.email = email.trim().toLowerCase();
    if (password) user.password = password;
    if (role !== undefined) user.role = role;
    if (department !== undefined) user.department = department.trim();
    if (phone !== undefined) user.phone = phone;
    if (status !== undefined) {
      if (!["Active", "Inactive"].includes(status)) {
        return res.status(400).json({ success: false, message: "Status must be Active or Inactive" });
      }
      if (user._id.equals(req.user._id) && status === "Inactive") {
        return res.status(400).json({ success: false, message: "You cannot deactivate your own account" });
      }
      user.status = status;
    }
    await user.save();
    await recordActivity(req.user._id, "Updated a user", user.name, "User");
    const safeUser = user.toObject();
    delete safeUser.password;
    res.json({ success: true, user: safeUser });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.code === 11000 ? "A user with this email already exists" : error.message,
    });
  }
};

const deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "You cannot remove your own account" });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    await user.deleteOne();
    await recordActivity(req.user._id, "Removed a user", user.name, "User");
    res.json({ success: true, message: "User removed" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getRoles = async (req, res) => {
  try {
    await ensureDefaultRoles();
    const [roles, counts] = await Promise.all([
      Role.find().sort({ name: 1 }).lean(),
      User.aggregate([{ $group: { _id: "$role", users: { $sum: 1 } } }]),
    ]);
    const userCounts = new Map(counts.map(({ _id, users }) => [_id, users]));
    res.json({
      success: true,
      roles: roles.map((role) => ({ ...role, users: userCounts.get(role.name) || 0 })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createRole = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name) return res.status(400).json({ success: false, message: "Role name is required" });
    const role = await Role.create({
      name,
      desc: req.body.desc?.trim() || "",
      permissions: req.body.permissions || [],
    });
    await recordActivity(req.user._id, "Created a role", role.name, "Security");
    res.status(201).json({ success: true, role: { ...role.toObject(), users: 0 } });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.code === 11000 ? "A role with this name already exists" : error.message,
    });
  }
};

const updateRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: "Role not found" });
    const previousName = role.name;
    if (role.isSystem && req.body.name && req.body.name !== role.name) {
      return res.status(400).json({ success: false, message: "System role names cannot be changed" });
    }
    if (req.body.name !== undefined) role.name = req.body.name.trim();
    if (req.body.desc !== undefined) role.desc = req.body.desc.trim();
    if (req.body.permissions !== undefined) role.permissions = req.body.permissions;
    await role.save();
    if (role.name !== previousName) await User.updateMany({ role: previousName }, { role: role.name });
    await recordActivity(req.user._id, "Updated role permissions", role.name, "Security");
    res.json({ success: true, role });
  } catch (error) {
    res.status(getErrorStatus(error)).json({
      success: false,
      message: error.code === 11000 ? "A role with this name already exists" : error.message,
    });
  }
};

const deleteRole = async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (!role) return res.status(404).json({ success: false, message: "Role not found" });
    if (role.isSystem) return res.status(400).json({ success: false, message: "System roles cannot be deleted" });
    if (await User.exists({ role: role.name })) {
      return res.status(409).json({ success: false, message: "Reassign users before deleting this role" });
    }
    await role.deleteOne();
    await recordActivity(req.user._id, "Deleted a role", role.name, "Security");
    res.json({ success: true, message: "Role deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getActivity = async (req, res) => {
  try {
    const activity = await UserActivity.find()
      .populate("actor", "name email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json({ success: true, activity });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUsers, createUser, updateUser, deleteUser, getRoles, createRole, updateRole,
  deleteRole, getActivity, ensureDefaultRoles, permissionsForRole,
};
