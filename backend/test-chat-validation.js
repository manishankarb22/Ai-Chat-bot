const axios = require('axios');

async function testChatAPI() {
  try {
    // Test 1: Without authentication token (should fail with 401)
    console.log('Test 1: No authentication token');
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', {
        message: 'hello',
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct'
      }, {
        headers: { 'Content-Type': 'application/json' }
      });
      console.log('Unexpected success:', response.status);
    } catch (error) {
      console.log(`Expected error - Status: ${error.response?.status}, Message: ${error.response?.data?.error || error.message}`);
    }

    // Test 2: With fake token (should fail with 401)
    console.log('\nTest 2: Fake authentication token');
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', {
        message: 'hello',
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct'
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer fake-token-12345'
        }
      });
      console.log('Unexpected success:', response.status);
    } catch (error) {
      console.log(`Expected error - Status: ${error.response?.status}, Message: ${error.response?.data?.error || error.message}`);
    }

    // Test 3: Validation errors - empty message
    console.log('\nTest 3: Empty message validation');
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', {
        message: '',  // Empty message should fail
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct'
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer fake-token-12345'
        }
      });
      console.log('Unexpected success:', response.status);
    } catch (error) {
      console.log(`Status: ${error.response?.status}`);
      console.log(`Error data:`, JSON.stringify(error.response?.data, null, 2));
    }

    // Test 4: Validation errors - invalid mode
    console.log('\nTest 4: Invalid mode validation');
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', {
        message: 'hello',
        mode: 'invalid-mode', // Invalid mode should fail
        model: 'meta/llama-3.1-8b-instruct'
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer fake-token-12345'
        }
      });
      console.log('Unexpected success:', response.status);
    } catch (error) {
      console.log(`Status: ${error.response?.status}`);
      console.log(`Error data:`, JSON.stringify(error.response?.data, null, 2));
    }

    // Test 5: Valid payload structure but wrong auth
    console.log('\nTest 5: Perfect payload but wrong auth');
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', {
        message: 'hello world',
        conversationId: null,
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer fake-token-12345'
        }
      });
      console.log('Unexpected success:', response.status);
    } catch (error) {
      console.log(`Status: ${error.response?.status}`);
      console.log(`Error data:`, JSON.stringify(error.response?.data, null, 2));
    }

  } catch (error) {
    console.error('Test setup error:', error.message);
  }
}

testChatAPI();
