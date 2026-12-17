const test = require("node:test");
const assert = require("node:assert/strict");
const { permissionsForRole } = require("../api/controller/Users/users");

const actionsFor = (role, module) =>
  permissionsForRole(role).find((permission) => permission.module === module).actions;

test("Administrator roles receive every action for every module", () => {
  const permissions = permissionsForRole("Administrator");
  assert.ok(permissions.length > 0);
  assert.ok(permissions.every((permission) =>
    ["View", "Create", "Edit", "Delete", "Approve", "Export"].every((action) =>
      permission.actions.includes(action),
    ),
  ));
});

test("Manager can oversee operational modules without managing roles", () => {
  assert.ok(actionsFor("Manager", "Purchase Orders").includes("Edit"));
  assert.ok(actionsFor("Manager", "Customer & Order Management").includes("View"));
  assert.deepEqual(actionsFor("Manager", "User & Role Management"), []);
});

test("Executive permissions are limited to their assigned modules", () => {
  assert.ok(actionsFor("Inventory Executive", "Product Management").includes("Create"));
  assert.ok(actionsFor("Inventory Executive", "Stock Management").includes("Create"));
  assert.ok(actionsFor("Inventory Executive", "Purchase Orders").includes("View"));
  assert.ok(actionsFor("Inventory Executive", "Inventory Audit").includes("Create"));
  assert.ok(actionsFor("Inventory Executive", "Inventory Audit").includes("Edit"));
  assert.ok(!actionsFor("Inventory Executive", "Stock Management").includes("Delete"));
  assert.ok(actionsFor("Billing Executive", "Product Management").includes("View"));
  assert.ok(!actionsFor("Billing Executive", "Product Management").includes("Create"));
  assert.ok(actionsFor("Billing Executive", "Stock Management").includes("View"));
  assert.ok(actionsFor("Billing Executive", "Stock Management").includes("Create"));
  assert.ok(!actionsFor("Billing Executive", "Stock Management").includes("Delete"));
  assert.ok(actionsFor("Billing Executive", "Customer & Order Management").includes("Create"));
  assert.ok(actionsFor("Purchase Executive", "Purchase Orders").includes("Approve"));
  assert.deepEqual(actionsFor("Other Employee", "Product Management"), []);
});
