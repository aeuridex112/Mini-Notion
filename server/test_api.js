// Native fetch is available in Node.js v18+

const API_URL = 'http://localhost:3000/api';

async function testApi() {
  try {
    console.log('Testing Login...');
    const loginRes = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testuser' }),
    });
    if (!loginRes.ok) throw new Error(`Login failed: ${loginRes.statusText}`);
    const user = await loginRes.json();
    console.log('Login successful:', user);

    console.log('Testing Create Note...');
    const noteRes = await fetch(`${API_URL}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: user.id,
        content: 'Test note content',
        tags: ['test'],
        color: '#3b82f6',
        isPinned: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }),
    });
    if (!noteRes.ok) throw new Error(`Create note failed: ${noteRes.statusText}`);
    const note = await noteRes.json();
    console.log('Create note successful:', note);

    console.log('Testing Get Notes...');
    const getNotesRes = await fetch(`${API_URL}/notes?userId=${user.id}`);
    if (!getNotesRes.ok) throw new Error(`Get notes failed: ${getNotesRes.statusText}`);
    const notes = await getNotesRes.json();
    console.log('Get notes successful. Count:', notes.length);

    console.log('ALL TESTS PASSED');
  } catch (error) {
    console.error('TEST FAILED:', error);
    process.exit(1);
  }
}

testApi();
