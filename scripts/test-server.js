const express = require('express');
const path = require('path');
const { execSync } = require('child_process');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Serve static files
app.use(express.static(path.join(__dirname, '../')));

/**
 * Run tests and generate JSON report
 */
function runTests() {
  try {
    const output = execSync('npm test -- --json --outputFile=test-report.json 2>&1', {
      cwd: path.join(__dirname, '..')
    });
    
    if (fs.existsSync(path.join(__dirname, '../test-report.json'))) {
      const report = JSON.parse(fs.readFileSync(path.join(__dirname, '../test-report.json'), 'utf-8'));
      return report;
    }
  } catch (error) {
    console.error('Error running tests:', error.message);
  }
  return null;
}

/**
 * Generate HTML report
 */
function generateHtmlReport(report) {
  if (!report) {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Test Results</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
            .container { max-width: 1000px; margin: 0 auto; background: white; padding: 20px; border-radius: 8px; }
            .error { color: #d32f2f; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>Test Runner</h1>
            <p class="error">Failed to run tests. Check server logs for details.</p>
            <button onclick="location.reload()">Retry</button>
          </div>
        </body>
      </html>
    `;
  }

  const { numPassedTests, numFailedTests, numTotalTests, testResults } = report;
  const success = numFailedTests === 0;

  let testRowsHtml = '';
  (testResults || []).forEach((file) => {
    testRowsHtml += `
      <tr>
        <td><strong>${file.name}</strong></td>
        <td>${file.numPassingTests}</td>
        <td>${file.numFailingTests}</td>
        <td>${file.numPendingTests}</td>
      </tr>
    `;

    (file.assertionResults || []).forEach((assertion) => {
      const statusClass = assertion.status === 'passed' ? 'pass' : assertion.status === 'pending' ? 'pending' : 'fail';
      testRowsHtml += `
        <tr class="test-row ${statusClass}">
          <td class="test-name">${assertion.fullName}</td>
          <td colspan="3"><span class="badge ${statusClass}">${assertion.status.toUpperCase()}</span></td>
        </tr>
      `;
    });
  });

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Test Results - API Testing Project</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; padding: 20px; }
          .container { max-width: 1200px; margin: 0 auto; background: white; border-radius: 12px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; }
          
          header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          header h1 { font-size: 2.5em; margin-bottom: 10px; }
          
          .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; padding: 30px; border-bottom: 1px solid #eee; }
          .summary-card { text-align: center; }
          .summary-card .number { font-size: 2.5em; font-weight: bold; }
          .summary-card .label { color: #666; font-size: 0.9em; margin-top: 5px; }
          
          .summary-card.success .number { color: #4caf50; }
          .summary-card.failed .number { color: #f44336; }
          .summary-card.skipped .number { color: #ff9800; }
          .summary-card.total .number { color: #667eea; }
          
          .status-bar { height: 8px; background: linear-gradient(to right, 
            #4caf50 0%, 
            #4caf50 ${(numPassedTests / numTotalTests) * 100}%, 
            #f44336 ${(numPassedTests / numTotalTests) * 100}%, 
            #f44336 100%); }
          
          .content { padding: 30px; }
          
          table { width: 100%; border-collapse: collapse; }
          th { background: #f5f5f5; padding: 12px; text-align: left; font-weight: 600; border-bottom: 2px solid #ddd; }
          td { padding: 12px; border-bottom: 1px solid #eee; }
          
          tr:hover { background: #fafafa; }
          .test-row { background: #fafafa; }
          .test-row.pass { border-left: 4px solid #4caf50; }
          .test-row.fail { border-left: 4px solid #f44336; }
          .test-row.pending { border-left: 4px solid #ff9800; }
          
          .test-name { color: #333; }
          .badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 0.85em; font-weight: 600; }
          .badge.pass { background: #e8f5e9; color: #2e7d32; }
          .badge.fail { background: #ffebee; color: #c62828; }
          .badge.pending { background: #fff3e0; color: #e65100; }
          
          .footer { background: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #ddd; color: #666; font-size: 0.9em; }
          
          .button { display: inline-block; margin: 10px 5px; padding: 10px 20px; background: #667eea; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.95em; text-decoration: none; }
          .button:hover { background: #764ba2; }
          .button.secondary { background: #999; }
          .button.secondary:hover { background: #777; }
        </style>
      </head>
      <body>
        <div class="container">
          <header>
            <h1>🧪 Test Results Dashboard</h1>
            <p>API Testing Project - Real-time Test Report</p>
          </header>
          
          <div class="status-bar"></div>
          
          <div class="summary">
            <div class="summary-card success">
              <div class="number">${numPassedTests}</div>
              <div class="label">Passed</div>
            </div>
            <div class="summary-card failed">
              <div class="number">${numFailedTests}</div>
              <div class="label">Failed</div>
            </div>
            <div class="summary-card skipped">
              <div class="number">${report.numPendingTests || 0}</div>
              <div class="label">Skipped</div>
            </div>
            <div class="summary-card total">
              <div class="number">${numTotalTests}</div>
              <div class="label">Total</div>
            </div>
          </div>
          
          <div class="content">
            <h2>Test Details</h2>
            <table>
              <thead>
                <tr>
                  <th>Test Name</th>
                  <th>Passed</th>
                  <th>Failed</th>
                  <th>Skipped</th>
                </tr>
              </thead>
              <tbody>
                ${testRowsHtml}
              </tbody>
            </table>
          </div>
          
          <div class="footer">
            <button class="button" onclick="location.reload()">🔄 Refresh Results</button>
            <button class="button secondary" onclick="window.close()">Close</button>
            <p style="margin-top: 15px;">Last updated: ${new Date().toLocaleString()}</p>
          </div>
        </div>
      </body>
    </html>
  `;
}

/**
 * Home route - Run tests and display report
 */
app.get('/', (req, res) => {
  console.log('Running tests...');
  const report = runTests();
  const html = generateHtmlReport(report);
  res.send(html);
});

/**
 * API route to get test data as JSON
 */
app.get('/api/test-results', (req, res) => {
  const report = runTests();
  res.json(report || { error: 'Failed to run tests' });
});

/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`\n✓ Test Report Server running on http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser to view test results\n`);
});
