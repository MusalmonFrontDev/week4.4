import axios from 'axios';

const api = axios.create({
  baseURL: 'https://backendaijob-1.onrender.com/api',
});

async function testApi() {
  try {
    // 1. Register a test user
    const randomUser = `testuser_${Date.now()}@example.com`;
    console.log('Registering user...', randomUser);
    const regRes = await api.post('/Auth/register', {
      email: randomUser,
      password: "Password123!",
      fullName: "Test User",
      role: "Candidate"
    });
    
    const token = regRes.data?.data?.token || regRes.data?.token;
    if (!token) {
      console.log('Registration successful but no token returned. Trying login...');
      // Try login if no token
      const logRes = await api.post('/Auth/login', {
        email: randomUser,
        password: "Password123!"
      });
      console.log('Login res:', logRes.data);
    }
    
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    console.log('Got token, length:', token.length);

    let myUserId = 0;
    if (token) {
      try {
        const payload = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
        myUserId = payload.id || payload.sub || 0;
      } catch (e) {}
    }

    // 2. Fetch users to get a target userId
    console.log('Fetching posts to find a user...');
    const postRes = await api.get('/Post');
    const posts = postRes.data?.data || postRes.data || [];
    const targetUserId = posts.length > 0 ? (posts[0].authorId || posts[0].userId) : 1;
    console.log('Target User ID:', targetUserId);

    // 3. Try to create conversation with different payloads
    const payloads = [
      { participantIds: [targetUserId] },
      { userIds: [targetUserId] },
      { users: [targetUserId] },
      { ReceiverId: targetUserId },
      { senderId: myUserId, receiverId: targetUserId },
      { senderId: myUserId, targetUserId: targetUserId },
      { senderId: myUserId, user2Id: targetUserId },
      [targetUserId]
    ];

    for (const payload of payloads) {
      console.log(`\nTesting payload:`, payload);
      try {
        const res = await api.post('/Conversation', payload);
        console.log('SUCCESS! Response:', res.status, res.data);
        break; // Stop if we find the working one
      } catch (err) {
        console.log('Failed:', err.response?.status, err.response?.data);
      }
    }
    
    // Test query params
    console.log(`\nTesting query params: ?userId=${targetUserId}`);
    try {
      const res = await api.post(`/Conversation?userId=${targetUserId}`);
      console.log('SUCCESS with query param userId! Response:', res.status, res.data);
    } catch (err) {
      console.log('Failed query param userId:', err.response?.status, err.response?.data);
    }
    
    console.log(`\nTesting query params: ?receiverId=${targetUserId}`);
    try {
      const res = await api.post(`/Conversation?receiverId=${targetUserId}`);
      console.log('SUCCESS with query param receiverId! Response:', res.status, res.data);
    } catch (err) {
      console.log('Failed query param receiverId:', err.response?.status, err.response?.data);
    }
    
    console.log(`\nTesting path parameter: /Conversation/${targetUserId}`);
    try {
      const res = await api.post(`/Conversation/${targetUserId}`);
      console.log('SUCCESS with path param! Response:', res.status, res.data);
    } catch (err) {
      console.log('Failed path param:', err.response?.status, err.response?.data);
    }
    
    console.log('\nTesting POST /Message directly with receiverId...');
    try {
      const res = await api.post('/Message', {
        receiverId: targetUserId,
        content: "Hello from test!"
      });
      console.log('SUCCESS POST /Message! Response:', res.status, res.data);
    } catch (err) {
      console.log('Failed POST /Message receiverId:', err.response?.status, err.response?.data);
    }

  } catch (err) {
    console.error('Fatal Error:', err.response?.status, err.response?.data || err.message);
  }
}

testApi();
