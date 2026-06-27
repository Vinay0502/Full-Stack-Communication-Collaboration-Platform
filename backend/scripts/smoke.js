(async () => {
  const base = 'http://localhost:5000';
  const headers = { 'Content-Type': 'application/json' };
  const users = [
    { username: 'smoke_user_a', email: 'smoke_a@example.com', password: 'password123' },
    { username: 'smoke_user_b', email: 'smoke_b@example.com', password: 'password123' },
  ];

  const fetchOrSignup = async (u) => {
    try {
      const res = await fetch(base + '/api/auth/signup', { method: 'POST', headers, body: JSON.stringify(u) });
      const json = await res.json();
      return json;
    } catch (e) {
      return { error: e.message };
    }
  };

  // Ensure users exist
  const results = [];
  for (const u of users) {
    const r = await fetchOrSignup(u);
    results.push(r);
  }
  console.log('signup results:', JSON.stringify(results, null, 2));

  // Login user A
  const loginRes = await (await fetch(base + '/api/auth/login', { method: 'POST', headers, body: JSON.stringify({ email: users[0].email, password: users[0].password }) })).json();
  console.log('login result:', JSON.stringify(loginRes, null, 2));
  const token = loginRes?.data?.accessToken;
  if (!token) { console.error('No token from login, aborting.'); process.exit(1); }

  // Get user B id by reading signup result or logging in if user already existed
  let userBId = null;
  const signupB = results[1];
  if (signupB && signupB.data && signupB.data.user) {
    userBId = signupB.data.user._id;
  } else {
    // try to login user B to obtain id
    const loginB = await (await fetch(base + '/api/auth/login', { method: 'POST', headers, body: JSON.stringify({ email: users[1].email, password: users[1].password }) })).json();
    if (loginB && loginB.data && loginB.data.user) userBId = loginB.data.user._id;
  }
  if (!userBId) { console.error('Could not determine user B id.'); process.exit(1); }

  // Create conversation (direct) between A and B
  const convRes = await (await fetch(base + '/api/conversations/create', {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
    body: JSON.stringify({ type: 'direct', participantIds: [userBId] })
  })).json();
  console.log('create conversation:', JSON.stringify(convRes, null, 2));

  // List conversations
  const listRes = await (await fetch(base + '/api/conversations', { method: 'GET', headers: { 'Authorization': 'Bearer ' + token } })).json();
  console.log('list conversations:', JSON.stringify(listRes, null, 2));

  // Send a message in the new conversation
  const convId = convRes?.data?.conversation?._id;
  if (convId) {
    const sendRes = await (await fetch(base + '/api/messages/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ conversationId: convId, content: 'Hello from smoke test!' })
    })).json();
    console.log('send message:', JSON.stringify(sendRes, null, 2));

    // Fetch messages
    const msgs = await (await fetch(base + '/api/messages/' + convId, { method: 'GET', headers: { 'Authorization': 'Bearer ' + token } })).json();
    console.log('messages:', JSON.stringify(msgs, null, 2));
  }

  process.exit(0);
})();
