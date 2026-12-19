
const client = require("../memory/geniffy");

async function testGeniffy() {
  const mem = client.space("mindbridge_test_user");

  try {
    console.log("Testing Geniffy...");

    const source = await mem.memories.add(
      "Test memory: The student adds fraction denominators directly instead of finding a common denominator."
    );

    await mem.sources.wait(source.id);

    const result = await mem.briefing({
      cue: "What fraction mistake did the student make?"
    });

    console.log("Geniffy memory retrieved successfully!");
    console.log(result);

    await client.forgetSpace("mindbridge_test_user");
    console.log("Test memory erased successfully.");
  } catch (error) {
    console.error("Geniffy test failed:", error.message);
    console.error("Request ID:", error.requestId || "Not available");
  }
}

testGeniffy();
