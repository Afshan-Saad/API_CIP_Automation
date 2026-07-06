const axios = require('axios');
require('dotenv').config();

const client = axios.create({
  baseURL: process.env.TESTFAIRY_BASE_URL || 'https://api.testfairy.com',
  timeout: 10000,
  headers: {
    Authorization: `Bearer ${process.env.TESTFAIRY_API_KEY || ''}`,
    'Content-Type': 'application/json'
  }
});

module.exports = client;
