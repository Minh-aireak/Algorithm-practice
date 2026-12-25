// Every reference solution must pass all its tests, and every starter must compile.
// Problems are checked a few at a time. Run: node tools/verify.cjs
const os = require('os');
const data = require('../problems.json');
const { grade } = require('../grader.cjs');

const WORKERS = Math.max(2, Math.min(4, Math.floor(os.cpus().length / 2)));

(async () => {
  const queue = [...data.problems];
  let failures = 0;
  async function worker() {
    for (let p = queue.shift(); p; p = queue.shift()) {
      const full = await grade(p, p.solution, false);
      if (full.compileError || full.passed !== full.total) {
        failures++;
        console.log(`Đáp án bài ${p.id} sai:`, full.compileError || full.results.filter((r) => !r.pass));
      }
      const empty = await grade(p, p.starter, true);
      if (empty.compileError) {
        failures++;
        console.log(`Khung bài ${p.id} không biên dịch được:`, empty.compileError);
      }
    }
  }
  await Promise.all(Array.from({ length: WORKERS }, worker));
  const tests = data.problems.reduce((sum, p) => sum + p.tests.length, 0);
  console.log(`${data.problems.length} bài, ${tests} test, ${failures} lỗi (${WORKERS} luồng)`);
  process.exitCode = failures ? 1 : 0;
})();
