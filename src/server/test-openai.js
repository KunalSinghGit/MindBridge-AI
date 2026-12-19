
require("dotenv").config();

const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

async function testOpenAI() {
  try {
    const response = await client.responses.create({
      model: "gpt-6.3-astra",
      input: "Say: MindBridge AI is connected successfully!"
    });

    console.log(response.output_text);
  } catch (error) {
    console.error("OpenAI connection failed:", error.message);
  }
}

testOpenAI();
