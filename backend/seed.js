const http = require('http');

const makeRequest = (options, postData) => {
    return new Promise((resolve) => {
        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
        });
        req.on('error', (err) => {
            console.error('Request failed:', err.message);
            resolve(null);
        });
        if (postData) {
            req.write(postData);
        }
        req.end();
    });
};

const run = async () => {
    console.log('Starting seed...');
    
    // 1. IP 203.0.113.89 - 8 hits to auth/login (tarpitted)
    for (let i = 0; i < 8; i++) {
        const data = JSON.stringify({ username: 'admin', password: 'password123' });
        await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': '203.0.113.89',
                'Content-Length': Buffer.byteLength(data)
            }
        }, data);
        console.log(`Auth hit ${i+1}/8 completed`);
    }

    // 2. IP 198.51.100.42 - 4 hits to wallet/balance
    for (let i = 0; i < 4; i++) {
        await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/v1/wallet/balance?account=9485739',
            method: 'GET',
            headers: {
                'X-Forwarded-For': '198.51.100.42'
            }
        });
        console.log(`Wallet hit ${i+1}/4 completed`);
    }

    // 3. IP 192.0.2.14 - 10 hits to upi/transfer (severe penalty)
    for (let i = 0; i < 10; i++) {
        const data = JSON.stringify({ upiId: 'attacker@ybl', amount: 50000 });
        await makeRequest({
            hostname: 'localhost',
            port: 3000,
            path: '/api/v1/upi/transfer',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Forwarded-For': '192.0.2.14',
                'Content-Length': Buffer.byteLength(data)
            }
        }, data);
        console.log(`UPI hit ${i+1}/10 completed`);
    }
    
    console.log('Seed completed successfully!');
};

run();
