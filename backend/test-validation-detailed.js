const axios = require('axios');

async function testSpecificValidation() {
  const testCases = [
    {
      name: 'Case 1: Typical frontend payload (null conversationId)',
      payload: {
        message: 'hello',
        conversationId: null,
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    },
    {
      name: 'Case 2: Undefined conversationId',
      payload: {
        message: 'hello',
        conversationId: undefined,
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    },
    {
      name: 'Case 3: Missing conversationId',
      payload: {
        message: 'hello',
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    },
    {
      name: 'Case 4: Empty string message',
      payload: {
        message: '',
        conversationId: null,
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    },
    {
      name: 'Case 5: Whitespace only message',
      payload: {
        message: '   ',
        conversationId: null,
        mode: 'general',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    },
    {
      name: 'Case 6: Invalid mode',
      payload: {
        message: 'hello',
        conversationId: null,
        mode: 'invalid-mode',
        model: 'meta/llama-3.1-8b-instruct',
        image: null
      }
    }
  ];

  for (const testCase of testCases) {
    console.log(`\n${testCase.name}:`);
    console.log('Payload:', JSON.stringify(testCase.payload, null, 2));
    
    try {
      const response = await axios.post('http://localhost:5000/api/chat/send', testCase.payload, {
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': 'Bearer fake-token-12345'
        }
      });
      console.log('✅ Unexpected success:', response.status);
    } catch (error) {
      console.log(`❌ Status: ${error.response?.status}`);
      
      if (error.response?.data?.details) {
        console.log('Validation Errors:');
        error.response.data.details.forEach((detail, index) => {
          console.log(`  ${index + 1}. Field: ${detail.path || detail.param || 'unknown'}`);
          console.log(`     Message: ${detail.msg || detail.message}`);
          console.log(`     Value: ${JSON.stringify(detail.value)}`);
        });
      } else {
        console.log('Error:', error.response?.data?.error || error.message);
      }
    }
  }
}

testSpecificValidation();
