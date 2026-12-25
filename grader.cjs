// Compiles the submitted Java together with a test harness and runs it.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

function findTool(name) {
  const exe = process.platform === 'win32' ? `${name}.exe` : name;
  const dirs = [
    process.env.JAVA_HOME && path.join(process.env.JAVA_HOME, 'bin'),
    path.join(os.homedir(), '.jdks', 'temurin-21', 'bin'),
  ].filter(Boolean);
  const found = dirs.map((d) => path.join(d, exe)).find((p) => fs.existsSync(p));
  return found || name;
}

const javac = findTool('javac');
const java = findTool('java');

const HARNESS = String.raw`import java.util.*;
import java.util.concurrent.Callable;

public class Harness {
    public static void main(String[] args) {
//TESTS
    }

    static void run(int i, Callable<Object> test) {
        String status = "OK", out;
        try {
            out = fmt(test.call());
        } catch (Throwable t) {
            status = "ERR";
            out = t.toString();
        }
        System.out.println("\n##R##\t" + i + "\t" + status + "\t" + esc(out));
        System.out.flush();
    }

    static String fmt(Object o) {
        if (o == null) return "null";
        List<Object> items = null;
        if (o.getClass().isArray()) {
            items = new ArrayList<>();
            for (int i = 0; i < java.lang.reflect.Array.getLength(o); i++)
                items.add(java.lang.reflect.Array.get(o, i));
        } else if (o instanceof Collection<?> c) {
            items = new ArrayList<>(c);
        }
        if (items == null) return String.valueOf(o);
        StringJoiner j = new StringJoiner(", ", "[", "]");
        for (Object x : items) j.add(fmt(x));
        return j.toString();
    }

    static String esc(String s) {
        return s.replace("\\", "\\\\").replace("\t", "\\t").replace("\r", "\\r").replace("\n", "\\n");
    }

    static String capture(Runnable r) {
        var old = System.out;
        var buf = new java.io.ByteArrayOutputStream();
        System.setOut(new java.io.PrintStream(buf, true));
        try {
            r.run();
        } finally {
            System.setOut(old);
        }
        return buf.toString().replace("\r", "").replaceAll("(?m)[ \t]+$", "").replaceAll("\n+$", "");
    }
}
`;

const exec = (file, args, options) =>
  new Promise((resolve) => {
    execFile(file, args, options, (error, stdout, stderr) => resolve({ error, stdout, stderr }));
  });

const unescape = (s) => s.replace(/\\(\\|t|r|n)/g, (_, c) => ({ '\\': '\\', t: '\t', r: '\r', n: '\n' })[c]);

async function grade(problem, code, samplesOnly) {
  const tests = samplesOnly ? problem.tests.slice(0, problem.samples) : problem.tests;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'algo-'));
  try {
    const calls = tests.map((t, i) => `        run(${i}, () -> { ${t.code} });`).join('\n');
    // The import shares line 1 with the user's code so compiler line numbers stay correct.
    fs.writeFileSync(path.join(dir, 'Solution.java'), `import java.util.*; ${code}`);
    fs.writeFileSync(path.join(dir, 'Harness.java'), HARNESS.replace('//TESTS', () => calls));

    const compiled = await exec(javac, ['-encoding', 'UTF-8', '-d', '.', 'Solution.java', 'Harness.java'], {
      cwd: dir,
      timeout: 30000,
    });
    if (compiled.error) {
      let message = compiled.stderr || compiled.error.message;
      if (message.includes('Harness.java')) {
        message = 'Hãy giữ nguyên class Solution cùng tên, tham số, kiểu trả về của hàm.\n\n' + message;
      }
      return { compileError: message, passed: 0, total: tests.length, results: [] };
    }

    const ran = await exec(java, ['-Xmx256m', '-Dstdout.encoding=UTF-8', '-cp', '.', 'Harness'], {
      cwd: dir,
      timeout: 5000,
      maxBuffer: 1024 * 1024,
      killSignal: 'SIGKILL',
    });
    const tooMuchOutput = ran.error?.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER';
    const timedOut = !tooMuchOutput && !!ran.error?.killed;

    const found = new Map();
    const printed = [];
    for (const line of ran.stdout.split(/\r?\n/)) {
      if (line.startsWith('##R##\t')) {
        const [, i, status, out = ''] = line.split('\t');
        found.set(+i, { status, out: unescape(out) });
      } else if (line) {
        printed.push(line);
      }
    }

    const results = tests.map((t, i) => {
      const r = found.get(i);
      let got;
      if (!r) {
        got = timedOut ? '(quá thời gian)' : tooMuchOutput ? '(in ra quá nhiều)' : '(chương trình dừng sớm)';
      } else {
        got = r.status === 'ERR' ? `Lỗi khi chạy: ${r.out}` : r.out;
      }
      return { label: t.label, want: t.want, got, pass: !!r && r.status === 'OK' && r.out === t.want };
    });

    return {
      results,
      passed: results.filter((r) => r.pass).length,
      total: results.length,
      timedOut,
      output: printed.join('\n').slice(0, 4000),
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 });
  }
}

module.exports = { grade };
