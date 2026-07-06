const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const XLSX = require('xlsx');
const Jimp = require('jimp');

async function main() {
  const repoRoot = path.resolve(__dirname, '..');
  const reportsDir = path.join(repoRoot, 'reports');
  if (!fs.existsSync(reportsDir)) {
    fs.mkdirSync(reportsDir, { recursive: true });
  }

  const jestBin = path.resolve(
    repoRoot,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'jest.cmd' : 'jest'
  );

  const jsonPath = path.join(reportsDir, 'e2e-result.json');
  const args = [
    '--runInBand',
    '--runTestsByPath',
    'tests/e2e-flow.test.js',
    '--json',
    `--outputFile=${jsonPath}`
  ];

  const result = spawnSync(jestBin, args, { encoding: 'utf8' });
  if (result.error) {
    console.error('Failed to start Jest:', result.error);
    process.exit(1);
  }

  if (result.status !== 0 && !fs.existsSync(jsonPath)) {
    console.error('Jest failed before writing JSON output.');
    console.error(result.stdout || result.stderr);
    process.exit(result.status || 1);
  }

  const rawJson = fs.readFileSync(jsonPath, 'utf8');
  const report = JSON.parse(rawJson);
  const testFileResults = report.testResults[0] || {};
  const summary = [
    ['Field', 'Value'],
    ['Test file', 'tests/e2e-flow.test.js'],
    ['Status', report.success ? 'passed' : 'failed'],
    ['Total test suites', report.numTotalTestSuites],
    ['Passed test suites', report.numPassedTestSuites],
    ['Total tests', report.numTotalTests],
    ['Passed tests', report.numPassedTests],
    ['Failed tests', report.numFailedTests],
    ['Start time', new Date(report.startTime).toLocaleString()],
    ['Total runtime (ms)', report.numTotalTests ? report.success ? report.startTime : report.startTime : report.startTime]
  ];

  const testRows = [['Title', 'Status', 'Duration (ms)', 'Message']];
  (testFileResults.assertionResults || []).forEach((assertion) => {
    testRows.push([
      assertion.fullName,
      assertion.status,
      assertion.duration || 0,
      assertion.status === 'failed' ? (assertion.failureMessages || []).join(' | ') : ''
    ]);
  });

  const workbook = XLSX.utils.book_new();
  const summarySheet = XLSX.utils.aoa_to_sheet(summary);
  const detailSheet = XLSX.utils.aoa_to_sheet(testRows);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');
  XLSX.utils.book_append_sheet(workbook, detailSheet, 'Details');

  const excelPath = path.join(reportsDir, 'e2e-result.xlsx');
  XLSX.writeFile(workbook, excelPath);

  await createImageReport(report, reportsDir);

  console.log('E2E report generated:');
  console.log(`- ${excelPath}`);
  console.log(`- ${path.join(reportsDir, 'e2e-result.png')}`);
  console.log(`- ${jsonPath}`);
}

async function createImageReport(report, reportsDir) {
  const width = 900;
  const height = 420;
  const image = new Jimp(width, height, report.success ? '#e6ffed' : '#ffe6e6');
  const titleFont = await Jimp.loadFont(Jimp.FONT_SANS_32_BLACK);
  const bodyFont = await Jimp.loadFont(Jimp.FONT_SANS_16_BLACK);
  const statusText = report.success ? 'PASS' : 'FAIL';

  image.print(titleFont, 24, 24, 'E2E Test Report');
  image.print(bodyFont, 24, 84, `Status: ${statusText}`);
  image.print(bodyFont, 24, 112, `Total tests: ${report.numTotalTests}`);
  image.print(bodyFont, 24, 136, `Passed tests: ${report.numPassedTests}`);
  image.print(bodyFont, 24, 160, `Failed tests: ${report.numFailedTests}`);
  image.print(bodyFont, 24, 184, `Total suites: ${report.numTotalTestSuites}`);
  image.print(bodyFont, 24, 208, `Passed suites: ${report.numPassedTestSuites}`);
  image.print(bodyFont, 24, 232, `Start time: ${new Date(report.startTime).toLocaleString()}`);
  image.print(bodyFont, 24, 256, `Test file: tests/e2e-flow.test.js`);

  if (report.numFailedTests > 0) {
    image.print(bodyFont, 24, 300, 'Failed assertions:');
    const failures = report.testResults[0]?.assertionResults?.filter((a) => a.status === 'failed') || [];
    failures.slice(0, 5).forEach((assertion, index) => {
      const text = `- ${assertion.fullName}`;
      image.print(bodyFont, 40, 330 + index * 22, text);
    });
  }

  const outPath = path.join(reportsDir, 'e2e-result.png');
  await image.writeAsync(outPath);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
