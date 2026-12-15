const test = require("node:test");
const assert = require("node:assert/strict");
const { getManagerDashboard } = require("../api/controller/Dashboard/dashboard");

test("manager dashboard rejects unsupported date ranges", async () => {
  let statusCode;
  let responseBody;
  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    },
  };

  await getManagerDashboard({ query: { days: "14" } }, response);

  assert.equal(statusCode, 400);
  assert.deepEqual(responseBody, {
    success: false,
    message: "days must be one of 7, 30, or 90.",
  });
});
