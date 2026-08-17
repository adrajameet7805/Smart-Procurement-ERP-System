const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, 'prisma', 'schema.prisma');
let schema = fs.readFileSync(schemaPath, 'utf8');

// 1. Change provider
schema = schema.replace(/provider\s*=\s*"mysql"/g, 'provider = "sqlite"');

// 2. Remove all @db.* annotations
schema = schema.replace(/@db\.[A-Za-z0-9_]+\s*\([^)]*\)/g, '');
schema = schema.replace(/@db\.[A-Za-z0-9_]+/g, '');

// 3. Update env url to sqlite
const envPath = path.join(__dirname, '..', '.env');
let env = fs.readFileSync(envPath, 'utf8');
env = env.replace(/DATABASE_URL=.*/, 'DATABASE_URL="file:./dev.db"');
fs.writeFileSync(envPath, env);

// Write back
fs.writeFileSync(schemaPath, schema);
console.log('Successfully converted schema to SQLite.');
