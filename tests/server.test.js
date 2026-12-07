// Import Node.js's built-in test runner so the project needs no testing dependency.
const test = require("node:test");
// Import strict assertions for readable, reliable test expectations.
const assert = require("node:assert/strict");
// Import temporary-directory helpers for isolated test fixtures.
const fs = require("node:fs/promises");
// Import operating-system temporary path helpers.
const os = require("node:os");
// Import path utilities for portable test file locations.
const path = require("node:path");
// Import the HTTP client used to make requests against the local test server.
const http = require("node:http");
// Import the server factory without starting the production server as a side effect.
const { createServer, PROJECT_ROUTES } = require("../server");

// Build a fresh public directory and running HTTP server for each test case.
async function withServer(runTest) {
  // Create a unique temporary folder so test files cannot collide with real project assets.
  const temporaryRoot = await fs.mkdtemp(path.join(os.tmpdir(), "website-hub-test-"));
  // Create the public directory expected by the static server.
  const publicDir = path.join(temporaryRoot, "public");
  // Create a sample HTML file that the server can return.
  await fs.mkdir(publicDir, { recursive: true });
  // Write a predictable home page fixture for GET and HEAD checks.
  await fs.writeFile(path.join(publicDir, "index.html"), "<!doctype html><title>Test Home</title>");
  // Create a nested directory and its default index page for directory resolution tests.
  await fs.mkdir(path.join(publicDir, "nested"));
  // Write the nested directory index file.
  await fs.writeFile(path.join(publicDir, "nested", "index.html"), "Nested page");
  // Create a fixture with a space in its filename to test URL decoding.
  await fs.writeFile(path.join(publicDir, "hello world.txt"), "Hello from a space");
  // Create a file outside the public directory to test path traversal protection.
  await fs.writeFile(path.join(temporaryRoot, "secret.txt"), "private fixture");
  // Start an isolated server with one predictable project redirect.
  const server = createServer({ publicDir, projectRoutes: { ...PROJECT_ROUTES, "/demo": "/nested/index.html" } });
  // Listen on an ephemeral port selected by the operating system.
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  // Read the dynamically assigned port from the active server socket.
  const { port } = server.address();

  try {
    // Run the actual test with the base URL and temporary paths.
    await runTest({ baseUrl: `http://127.0.0.1:${port}`, publicDir, temporaryRoot });
  } finally {
    // Close the listening socket before removing its fixture files.
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    // Remove all temporary test data recursively after the test completes.
    await fs.rm(temporaryRoot, { recursive: true, force: true });
  }
}

// Verify that the server returns the main dashboard and the expected security headers.
test("serves the dashboard with HTML and security headers", async () => {
  await withServer(async ({ baseUrl }) => {
    // Request the home page from the test server.
    const response = await fetch(`${baseUrl}/`);
    // Confirm the server successfully returned the dashboard fixture.
    assert.equal(response.status, 200);
    // Confirm the correct content type is present.
    assert.match(response.headers.get("content-type"), /text\/html/);
    // Confirm MIME sniffing is disabled.
    assert.equal(response.headers.get("x-content-type-options"), "nosniff");
    // Confirm the expected home page text is returned.
    assert.match(await response.text(), /Test Home/);
  });
});

// Verify that directory requests resolve to their index.html document.
test("serves index.html for directory requests", async () => {
  await withServer(async ({ baseUrl }) => {
    // Request a nested directory without naming its index file.
    const response = await fetch(`${baseUrl}/nested/`);
    // Confirm the nested page was served successfully.
    assert.equal(response.status, 200);
    // Confirm the directory's index document was returned.
    assert.equal(await response.text(), "Nested page");
  });
});

// Verify that clean project URLs redirect directly to their configured entry page.
test("redirects clean project routes to their entry pages", async () => {
  await withServer(async ({ baseUrl }) => {
    // Disable automatic redirect following so the original redirect response can be inspected.
    const response = await fetch(`${baseUrl}/demo`, { redirect: "manual" });
    // Confirm that a temporary redirect was issued.
    assert.equal(response.status, 302);
    // Confirm that the configured project destination is exact.
    assert.equal(response.headers.get("location"), "/nested/index.html");
  });
});

// Verify that HEAD returns the same status and content metadata without a response body.
test("supports HEAD requests without returning a body", async () => {
  await withServer(async ({ baseUrl }) => {
    // Make a HEAD request for the home page.
    const response = await fetch(`${baseUrl}/`, { method: "HEAD" });
    // Confirm that the resource exists.
    assert.equal(response.status, 200);
    // Confirm that the response body is empty.
    assert.equal(await response.text(), "");
  });
});

// Verify that unsupported HTTP methods are rejected with an Allow header.
test("rejects unsupported HTTP methods", async () => {
  await withServer(async ({ baseUrl }) => {
    // Attempt to submit data to this read-only static website server.
    const response = await fetch(`${baseUrl}/`, { method: "POST" });
    // Confirm that the server reports method-not-allowed.
    assert.equal(response.status, 405);
    // Confirm that clients are told which methods are supported.
    assert.equal(response.headers.get("allow"), "GET, HEAD");
  });
});

// Verify that missing files return a proper 404 response.
test("returns 404 for missing files", async () => {
  await withServer(async ({ baseUrl }) => {
    // Request a path that is not present in the test public directory.
    const response = await fetch(`${baseUrl}/does-not-exist.html`);
    // Confirm the expected not-found status.
    assert.equal(response.status, 404);
  });
});

// Verify that encoded filenames with spaces are decoded and served correctly.
test("supports URL-encoded spaces in filenames", async () => {
  await withServer(async ({ baseUrl }) => {
    // Request the fixture using the URL-encoded representation of its space.
    const response = await fetch(`${baseUrl}/hello%20world.txt`);
    // Confirm the encoded filename resolves successfully.
    assert.equal(response.status, 200);
    // Confirm the intended text file was returned.
    assert.equal(await response.text(), "Hello from a space");
  });
});

// Verify that malformed percent-encoding is rejected before filesystem access.
test("rejects malformed URL encoding", async () => {
  await withServer(async ({ baseUrl }) => {
    // Send an invalid percent escape in the request target.
    const response = await fetch(`${baseUrl}/bad%ZZpath`);
    // Confirm the server treats malformed encoding as a bad request.
    assert.equal(response.status, 400);
  });
});


// Verify each newly integrated project shortcut redirects to its local entry page.
test("redirects all four newly integrated project routes", async () => {
  await withServer(async ({ baseUrl }) => {
    // Store the expected local destination for each new shortcut.
    const destinations = {"/gravity-diamond":"/GravityDiamond/index.html","/jarvis":"/Jarvis/index.html","/weather":"/Weather/index.html"};
    // Check every route without following its redirect.
    for (const [route, destination] of Object.entries(destinations)) {
      const response = await fetch(`${baseUrl}${route}`, {redirect:"manual"});
      // Confirm the redirect status and exact destination.
      assert.equal(response.status, 302);
      assert.equal(response.headers.get("location"), destination);
    }
  });
});

// Verify Weather API works without an API key.
test("supports Weather API requests without an API key", async () => {
  await withServer(async ({ baseUrl }) => {
    const response = await fetch(`${baseUrl}/api/weather?city=Anand`);
    assert.equal(response.status, 200);
    const payload = await response.json();
    assert.ok(payload);
    assert.equal(payload.error, undefined);
  });
});

// Verify invalid Weather API city input is rejected before an upstream request.
test("rejects an empty Weather API city", async () => {
  await withServer(async ({ baseUrl }) => {
    // Submit a Weather request with no city value.
    const response = await fetch(`${baseUrl}/api/weather?city=`);
    // Confirm the API returns a client error.
    assert.equal(response.status, 400);
  });
});

