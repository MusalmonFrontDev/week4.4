const fs = require('fs');
const s = JSON.parse(fs.readFileSync('swagger.json', 'utf8'));

console.log('User endpoints:', Object.keys(s.paths).filter(k => k.toLowerCase().includes('user')));
console.log('Post endpoints:', Object.keys(s.paths).filter(k => k.toLowerCase().includes('post')));

console.log('Post schema:');
console.log(s.components.schemas.Post);

console.log('/api/Post:');
console.log(JSON.stringify(s.paths['/api/Post'], null, 2));

console.log('/api/Post/feed:');
console.log(JSON.stringify(s.paths['/api/Post/feed'], null, 2));

console.log('/api/User/me:');
console.log(JSON.stringify(s.paths['/api/User/me'], null, 2));
