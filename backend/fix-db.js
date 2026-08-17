const mysql = require('mysql2/promise');

async function fix() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'user',
      password: 'password'
    });

    console.log('Connected to MySQL!');
    await connection.query(`ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY '';`);
    await connection.query(`FLUSH PRIVILEGES;`);
    console.log('Successfully updated root user to mysql_native_password');

    // Also try to create the database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS smartprocurementerp;`);
    console.log('Database smartprocurementerp is ready.');
    
    await connection.end();
  } catch (err) {
    console.error('Failed to fix database:', err);
  }
}

fix();
