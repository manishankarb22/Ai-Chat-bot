// NVIDIA NIM API integration test
const axios = require('axios');
require('dotenv').config();

// Use the API key from environment variables
const NVIDIA_NIM_API_KEY = process.env.NVIDIA_NIM_API_KEY;

if (!NVIDIA_NIM_API_KEY) {
  console.error('Error: NVIDIA_NIM_API_KEY is not defined in environment variables');
  process.exit(1);
}

// Create client with proper headers
const client = axios.create({
  baseURL: 'https://integrate.api.nvidia.com/v1',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${NVIDIA_NIM_API_KEY}`
  }
});

async function testNvidiaApi() {
  try {
    // List available models
    console.log('Fetching available models...');
    const modelsResponse = await client.get('/models');
    console.log(`Available models: ${modelsResponse.data.data.length} models found`);
    
    // Example of chat completion
    console.log('Testing chat completion...');
    const chatResponse = await client.post('/chat/completions', {
      model: "meta/llama-3.1-8b-instruct", // Using a supported model
      messages: [
        { role: "user", content: "Tell me a short joke" }
      ],
      temperature: 0.7,
      max_tokens: 1000,
      stream: false
    });
    
    console.log('Chat API Response:');
    console.log(`Status: ${chatResponse.status}`);
    console.log(`Model: ${chatResponse.data.model}`);
    console.log(`Response: ${chatResponse.data.choices[0].message.content}`);
    console.log(`Usage: ${JSON.stringify(chatResponse.data.usage)}`);
    
    return true;
  } catch (error) {
    console.error('Error calling NVIDIA API:');
    
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error(`Status: ${error.response.status}`);
      console.error(`Data: ${JSON.stringify(error.response.data)}`);
      console.error(`Headers: ${JSON.stringify(error.response.headers)}`);
    } else if (error.request) {
      // The request was made but no response was received
      console.error('No response received from server');
      console.error(error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error('Error setting up request:', error.message);
    }
    
    return false;
  }
}

// Run the test
testNvidiaApi()
  .then(success => {
    console.log(`NVIDIA NIM API test ${success ? 'succeeded' : 'failed'}`);
    process.exit(success ? 0 : 1);
  })
  .catch(err => {
    console.error('Unexpected error:', err);
    process.exit(1);
  });
