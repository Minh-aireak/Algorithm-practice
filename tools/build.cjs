// Builds problems.json. Reference solutions come from the Java blocks of solutions.md,
// statements, hints and test cases live here. Run: node tools/build.cjs
const fs = require('fs');
const path = require('path');

const mdPath = path.join(__dirname, 'solutions.md');
const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
const sol = [...md.matchAll(/```java\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n');

// [name, hint shown in practice mode]
const forms = [
  ['Số học', '% 10 lấy chữ số cuối, / 10 bỏ chữ số cuối; kiểm tra ước chỉ cần chạy đến căn n.'],
  ['Mảng 1 chiều', 'Khởi tạo max bằng phần tử đầu (hoặc null), không bằng 0; k có thể lớn hơn độ dài mảng.'],
  ['Chuỗi', 'Nối chuỗi trong vòng lặp dùng StringBuilder; so sánh chuỗi bằng equals.'],
  ['HashMap / HashSet', 'Thấy "đếm", "trùng", "đã gặp chưa", "tìm cặp" thì nghĩ đến Map/Set.'],
  ['Sắp xếp', 'Biết tự viết một thuật toán đơn giản, và biết dùng Arrays.sort, Comparator.'],
  ['Tìm kiếm', 'Mảng đã sắp xếp thì dùng tìm kiếm nhị phân, O(log n).'],
  ['Hai con trỏ / cửa sổ trượt', 'Đoạn liên tiếp: cửa sổ trượt, thêm phần tử mới, bỏ phần tử cũ.'],
  ['Stack / Linked list', 'Mở sau đóng trước là stack; đảo linked list cần giữ 3 con trỏ.'],
  ['Đệ quy / quay lui', 'Viết điều kiện dừng trước, rồi mới viết lời gọi đệ quy.'],
  ['Quy hoạch động cơ bản', 'Kết quả bước này tính từ kết quả các bước trước.'],
  ['Mảng 2 chiều', 'a.length là số hàng, a[0].length là số cột.'],
  ['In hình', 'Tìm công thức số khoảng trắng và số ký tự theo chỉ số dòng i.'],
].map(([name, hint], i) => ({ id: i + 1, name, hint }));

// Cuts one method, record or class out of the solution code, with the comments above it.
function declaration(name) {
  const re = new RegExp(`^(?:static (?:[^\\n(=]*\\s)?|record |static class )${name}\\b`, 'm');
  const m = re.exec(sol);
  if (!m) throw new Error('Không thấy lời giải: ' + name);
  let depth = 0;
  let seen = false;
  let i = m.index;
  while (i < sol.length) {
    const c = sol[i];
    if (c === '/' && sol[i + 1] === '/') {
      i = sol.indexOf('\n', i);
      continue;
    }
    if (c === '"' || c === "'") {
      for (i++; sol[i] !== c; i++) if (sol[i] === '\\') i++;
    } else if (c === '{') {
      depth++;
      seen = true;
    } else if (c === '}') {
      depth--;
    }
    i++;
    if (seen && depth === 0) break;
  }
  const code = sol.slice(m.index, i);
  const above = sol.slice(0, m.index).split('\n');
  above.pop();
  const comments = [];
  while (above.length && above[above.length - 1].startsWith('//')) comments.unshift(above.pop());
  const cleaned = comments
    .map((line) => line.replace(/^\/\/ \d+:?\s*/, '// '))
    .filter((line) => line.trim() !== '//');
  return { code, withComments: [...cleaned, code].join('\n') };
}

const indent = (text) => text.split('\n').map((l) => (l ? '    ' + l : l)).join('\n');

function emptyMethod(name) {
  const code = declaration(name).code;
  const signature = code.slice(0, code.indexOf('{')).trim();
  const type = signature.match(new RegExp(`^static\\s+(.*?)\\s+${name}\\(`))[1];
  const defaults = { void: '', boolean: 'false', int: '0', long: '0', char: "'_'" };
  const value = type in defaults ? defaults[type] : 'null';
  const body = ['    // Viết code ở đây', ...(value ? [`    return ${value};`] : [])];
  return [`${signature} {`, ...body, '}'].join('\n');
}

const wrap = (parts) => `class Solution {\n${indent(parts.join('\n\n'))}\n}\n`;

// A test is [label, java, expected]. A java without "return" is treated as one expression.
const problems = [];
function add(id, form, title, statement, tests, opts) {
  const formInfo = forms.find((f) => f.id === form);
  const types = (opts.types || []).map((t) => declaration(t).code);
  const starter = wrap([...types, ...opts.write.map(emptyMethod)]);
  const names = opts.show || opts.write;
  const solution = wrap([
    ...(opts.types || []).map((t) => declaration(t).withComments),
    ...names.map((n) => declaration(n).withComments),
  ]);
  const section = md.split(/^### /m).find((s) => s.startsWith(`${id}. `)) || '';
  const explainLine = section.split('\n').find((l) => l.startsWith('**Giải thích:**'));
  if (!explainLine) throw new Error('Thiếu giải thích cho bài ' + id);
  const explain = explainLine.replace('**Giải thích:**', '').replace(/[`*]/g, '').trim();
  const list = tests.map(([label, java, want]) => ({
    label,
    code: java.includes('return ') ? java : `return ${java};`,
    want,
  }));
  problems.push({
    id,
    form,
    formName: formInfo.name,
    hint: formInfo.hint,
    title,
    statement,
    starter,
    solution,
    explain,
    samples: 2,
    examples: list.slice(0, 2).map((t) => `${t.label}  →  ${t.want}`).join('\n'),
    tests: list,
  });
}

// One-argument-style helpers to keep the test tables short.
const ints = (a) => `new int[]{${a.join(',')}}`;
const grid = (g) => `new int[][]{${g.map((r) => `{${r.join(',')}}`).join(',')}}`;
const show = (a) => `[${a.join(',')}]`;
const str = (s) => JSON.stringify(s);
const list = (a) => `[${a.join(', ')}]`;
const call = (fn, label, args, want) => [label, `Solution.${fn}(${args})`, want];

// Dạng 1
add(1, 1, 'Số nguyên tố', 'Trả về true nếu n là số nguyên tố.',
  [7, 1, 2, 9, 4, 1000003].map((n, i) => call('isPrime', `n = ${n}`, n, ['true', 'false', 'true', 'false', 'false', 'true'][i])),
  { write: ['isPrime'] });
add(2, 1, 'ƯCLN và BCNN', 'Cho hai số nguyên dương a, b. Viết gcd trả về ước chung lớn nhất và lcm trả về bội chung nhỏ nhất.',
  [['gcd(12, 18)', 'Solution.gcd(12, 18)', '6'], ['lcm(12, 18)', 'Solution.lcm(12, 18)', '36'],
    ['gcd(7, 13)', 'Solution.gcd(7, 13)', '1'], ['lcm(100000, 99999)', 'Solution.lcm(100000, 99999)', '9999900000']],
  { write: ['gcd', 'lcm'] });
add(3, 1, 'Số đối xứng', 'Trả về true nếu x đọc xuôi và ngược giống nhau. Số âm không phải số đối xứng.',
  [[121, true], [-121, false], [10, false], [0, true], [1221, true]].map(([x, w]) => call('isPalindrome', `x = ${x}`, x, String(w))),
  { write: ['isPalindrome'] });
add(4, 1, 'Tổng các chữ số', 'Tính tổng các chữ số của n. Số âm thì tính trên các chữ số, bỏ dấu.',
  [[9875, 29], [-123, 6], [0, 0], [1000, 1]].map(([n, w]) => call('digitSum', `n = ${n}`, n, String(w))),
  { write: ['digitSum'] });

// Dạng 2
add(5, 2, 'Số lớn thứ hai', 'Tìm số lớn thứ hai, khác số lớn nhất. Không có thì trả về null.',
  [[[5, 1, 9, 9, 3], '5'], [[2, 2], 'null'], [[1, 2], '1'], [[-5, -2, -9], '-5']].map(([a, w]) => call('secondLargest', `a = ${show(a)}`, ints(a), w)),
  { write: ['secondLargest'] });
add(6, 2, 'Xoay trái mảng', 'Xoay trái mảng a đi k bước, không dùng mảng phụ (sửa trực tiếp trên mảng a). k có thể lớn hơn độ dài mảng.',
  [[[1, 2, 3, 4, 5], 2, [3, 4, 5, 1, 2]], [[1, 2, 3], 7, [2, 3, 1]], [[1, 2, 3], 3, [1, 2, 3]], [[], 1, []]].map(([a, k, w]) =>
    [`a = ${show(a)}, k = ${k}`, `int[] a = ${a.length ? ints(a) : 'new int[0]'}; Solution.rotateLeft(a, ${k}); return a;`, list(w)]),
  { write: ['rotateLeft'], show: ['reverse', 'rotateLeft'] });
add(7, 2, 'Gộp hai mảng đã sắp xếp', 'a và b đã tăng dần. Trả về một mảng tăng dần chứa mọi phần tử của cả hai.',
  [[[1, 4, 6], [2, 3, 7]], [[5], [1, 2]], [[], [1, 2]], [[1, 1], [1]]].map(([a, b]) =>
    call('merge', `a = ${show(a)}, b = ${show(b)}`, `${a.length ? ints(a) : 'new int[0]'}, ${ints(b)}`, list([...a, ...b].sort((x, y) => x - y)))),
  { write: ['merge'] });
add(8, 2, 'Xóa phần tử trùng', 'Trả về danh sách các giá trị khác nhau, giữ thứ tự xuất hiện đầu tiên.',
  [[[3, 1, 3, 2, 1], [3, 1, 2]], [[7, 7, 7], [7]], [[], []]].map(([a, w]) => call('unique', `a = ${show(a)}`, a.length ? ints(a) : 'new int[0]', list(w))),
  { write: ['unique'] });

// Dạng 3
add(9, 3, 'Đảo thứ tự từ', 'Đảo thứ tự các từ trong câu, bỏ khoảng trắng thừa.',
  [['  toi  la  dev ', 'dev la toi'], ['a b', 'b a'], ['hello', 'hello']].map(([s, w]) => call('reverseWords', `s = ${str(s)}`, str(s), w)),
  { write: ['reverseWords'] });
add(10, 3, 'Chuỗi đối xứng', 'Kiểm tra chuỗi đối xứng, chỉ xét chữ và số, không phân biệt hoa thường.',
  [['A man, a plan, a canal: Panama', 'true'], ['abca', 'false'], ['', 'true'], ['.,', 'true']].map(([s, w]) => call('isPalindromeText', `s = ${str(s)}`, str(s), w)),
  { write: ['isPalindromeText'] });
add(11, 3, 'Đảo chữ (anagram)', 'Trả về true nếu b tạo được bằng cách sắp xếp lại các ký tự của a.',
  [['listen', 'silent', 'true'], ['aab', 'abb', 'false'], ['a', 'ab', 'false'], ['abc', 'cba', 'true'], ['', '', 'true']].map(([a, b, w]) => call('isAnagram', `a = ${str(a)}, b = ${str(b)}`, `${str(a)}, ${str(b)}`, w)),
  { write: ['isAnagram'] });
add(12, 3, 'Nén chuỗi', 'Thay mỗi đoạn ký tự giống nhau liên tiếp bằng ký tự kèm số lần lặp.',
  [['aaabccd', 'a3b1c2d1'], ['abc', 'a1b1c1'], ['', ''], ['zzzzzzzzzzzz', 'z12']].map(([s, w]) => call('compress', `s = ${str(s)}`, str(s), w)),
  { write: ['compress'] });

// Dạng 4
add(13, 4, 'Ký tự đầu tiên không lặp', "Trả về ký tự đầu tiên chỉ xuất hiện một lần. Không có thì trả về '_'.",
  [['swiss', 'w'], ['aabb', '_'], ['z', 'z'], ['aabbc', 'c']].map(([s, w]) => call('firstUnique', `s = ${str(s)}`, str(s), w)),
  { write: ['firstUnique'] });
add(14, 4, 'Two Sum', 'Trả về chỉ số hai phần tử có tổng bằng target (chỉ số nhỏ trước). Không có thì trả mảng rỗng.',
  [[[2, 7, 11, 15], 9, [0, 1]], [[3, 2, 4], 6, [1, 2]], [[3, 3], 6, [0, 1]], [[1, 2], 10, []]].map(([a, t, w]) =>
    call('twoSum', `a = ${show(a)}, target = ${t}`, `${ints(a)}, ${t}`, list(w))),
  { write: ['twoSum'] });
add(15, 4, 'Phần tử xuất hiện nhiều nhất', 'Trả về giá trị xuất hiện nhiều lần nhất (đề đảm bảo chỉ có một).',
  [[[1, 3, 2, 3, 1, 3], 3], [[5], 5], [[-1, -1, 2], -1]].map(([a, w]) => call('mostFrequent', `a = ${show(a)}`, ints(a), String(w))),
  { write: ['mostFrequent'] });

// Dạng 5
add(16, 5, 'Tự viết bubble sort', 'Sắp xếp mảng tăng dần ngay trên mảng, không dùng Arrays.sort.',
  [[5, 2, 8, 1], [3, 3, 1], [-1, -5, 0], []].map((a) =>
    [`a = ${show(a)}`, `int[] a = ${a.length ? ints(a) : 'new int[0]'}; Solution.bubbleSort(a); return a;`, list([...a].sort((x, y) => x - y))]),
  { write: ['bubbleSort'] });
const students = (rows) => `List<Solution.Student> s = new ArrayList<>(); ${rows.map(([n, d]) => `s.add(new Solution.Student("${n}", ${d}));`).join(' ')} Solution.sortStudents(s); return s.stream().map(Solution.Student::name).toList();`;
add(17, 5, 'Sắp xếp sinh viên', 'Sắp xếp danh sách: điểm giảm dần, bằng điểm thì tên tăng dần.',
  [['Binh 8, An 8, Chi 9', students([['Binh', 8], ['An', 8], ['Chi', 9]]), '[Chi, An, Binh]'],
    ['Duc 5, Anh 10, Ba 10', students([['Duc', 5], ['Anh', 10], ['Ba', 10]]), '[Anh, Ba, Duc]'],
    ['Em 7', students([['Em', 7]]), '[Em]']],
  { write: ['sortStudents'], types: ['Student'] });
add(18, 5, 'Lọc và sắp xếp số đối xứng', 'Lọc các số đối xứng trong mảng rồi trả về theo thứ tự tăng dần.',
  [[[121, 10, 7, 1331, 45, 22], [7, 22, 121, 1331]], [[-11, 11], [11]], [[10, 20], []]].map(([a, w]) => call('sortedPalindromes', `a = ${show(a)}`, ints(a), list(w))),
  { write: ['sortedPalindromes'], show: ['isPalindrome', 'sortedPalindromes'] });

// Dạng 6
add(19, 6, 'Tìm kiếm nhị phân', 'Mảng a tăng dần. Trả về chỉ số của x, không có thì -1.',
  [[[1, 3, 5, 7, 9], 7, 3], [[1, 3, 5, 7, 9], 4, -1], [[1, 3, 5, 7, 9], 1, 0], [[1, 3, 5, 7, 9], 9, 4], [[], 1, -1]].map(([a, x, w]) =>
    call('binarySearch', `a = ${show(a)}, x = ${x}`, `${a.length ? ints(a) : 'new int[0]'}, ${x}`, String(w))),
  { write: ['binarySearch'] });
add(20, 6, 'Vị trí xuất hiện đầu tiên', 'Mảng a tăng dần, có thể trùng. Trả về chỉ số đầu tiên của x, không có thì -1.',
  [[[1, 2, 2, 2, 3], 2, 1], [[1, 2, 3], 5, -1], [[2, 2, 2], 2, 0]].map(([a, x, w]) => call('firstIndex', `a = ${show(a)}, x = ${x}`, `${ints(a)}, ${x}`, String(w))),
  { write: ['firstIndex'] });

// Dạng 7
add(21, 7, 'Tổng lớn nhất của k phần tử liên tiếp', 'Trả về tổng lớn nhất của một đoạn đúng k phần tử liên tiếp (1 <= k <= độ dài).',
  [[[2, 1, 5, 1, 3, 2], 3, 9], [[4, -1, 2], 1, 4], [[-5, -2, -3], 2, -5]].map(([a, k, w]) => call('maxWindowSum', `a = ${show(a)}, k = ${k}`, `${ints(a)}, ${k}`, String(w))),
  { write: ['maxWindowSum'] });
add(22, 7, 'Chuỗi con không lặp dài nhất', 'Trả về độ dài đoạn ký tự liên tiếp dài nhất không có ký tự nào lặp.',
  [['abcabcbb', 3], ['abba', 2], ['', 0], ['bbbb', 1], ['pwwkew', 3]].map(([s, w]) => call('longestUnique', `s = ${str(s)}`, str(s), String(w))),
  { write: ['longestUnique'] });

// Dạng 8
add(23, 8, 'Dãy ngoặc hợp lệ', 'Chuỗi chỉ gồm ()[]{}. Trả về true nếu các ngoặc đóng mở đúng thứ tự.',
  [['{[()]}', 'true'], ['([)]', 'false'], [']', 'false'], ['((', 'false'], ['', 'true']].map(([s, w]) => call('isValidBrackets', `s = ${str(s)}`, str(s), w)),
  { write: ['isValidBrackets'] });
const nodes = (a) => a.reduceRight((next, v) => `new Solution.Node(${v}, ${next})`, 'null');
add(24, 8, 'Đảo linked list', 'Đảo ngược danh sách liên kết đơn và trả về nút đầu mới.',
  [[1, 2, 3], [5], [4, 9], []].map((a) => [`${a.join(' → ') || 'null'}`,
    `Solution.Node h = Solution.reverseList(${nodes(a)}); List<Integer> v = new ArrayList<>(); for (; h != null && v.size() < 20; h = h.next) v.add(h.val); return v;`,
    list([...a].reverse())]),
  { write: ['reverseList'], types: ['Node'] });

// Dạng 9
add(25, 9, 'Lũy thừa nhanh', 'Tính x mũ n với n >= 0.',
  [[2, 10, '1024'], [3, 0, '1'], [5, 3, '125'], [2, 40, '1099511627776']].map(([x, n, w]) => call('power', `x = ${x}, n = ${n}`, `${x}, ${n}`, w)),
  { write: ['power'] });
add(26, 9, 'Mọi hoán vị của chuỗi', 'Trả về mọi hoán vị của s (các ký tự khác nhau). Thứ tự tùy ý.',
  [['abc', '[abc, acb, bac, bca, cab, cba]'], ['ab', '[ab, ba]'], ['a', '[a]']].map(([s, w]) =>
    [`s = ${str(s)}`, `List<String> r = new ArrayList<>(Solution.permutations(${str(s)})); Collections.sort(r); return r;`, w]),
  { write: ['permutations'], show: ['permutations', 'permute', 'swap'] });

// Dạng 10
add(27, 10, 'Leo cầu thang', 'Mỗi lần bước 1 hoặc 2 bậc. Có bao nhiêu cách leo hết n bậc (n >= 1)?',
  [[5, 8], [1, 1], [2, 2], [45, 1836311903]].map(([n, w]) => call('climbStairs', `n = ${n}`, n, String(w))),
  { write: ['climbStairs'] });
add(28, 10, 'Đoạn con có tổng lớn nhất', 'Trả về tổng lớn nhất của một đoạn liên tiếp không rỗng.',
  [[[-2, 1, -3, 4, -1, 2, 1, -5, 4], 6], [[-3, -1, -2], -1], [[5], 5], [[1, 2, 3], 6]].map(([a, w]) => call('maxSubArray', `a = ${show(a)}`, ints(a), String(w))),
  { write: ['maxSubArray'] });

// Dạng 11
const json = (g) => JSON.stringify(g);
const sample = [[1, 2, 3], [4, 5, 6]];
add(39, 11, 'Tổng từng hàng và từng cột', 'rowSums trả về tổng của mỗi hàng, colSums trả về tổng của mỗi cột.',
  [call('rowSums', `a = ${json(sample)}`, grid(sample), '[6, 15]'), call('colSums', `a = ${json(sample)}`, grid(sample), '[5, 7, 9]'),
    call('rowSums', 'a = [[7]]', grid([[7]]), '[7]'), call('colSums', 'a = [[-1,2],[3,-4]]', grid([[-1, 2], [3, -4]]), '[2, -2]')],
  { write: ['rowSums', 'colSums'] });
add(40, 11, 'Phần tử lớn nhất và vị trí', 'Trả về {hàng, cột} của phần tử lớn nhất, gặp đầu tiên khi duyệt từng hàng từ trái sang phải.',
  [[[[3, 9, 2], [9, 1, 4]], '[0, 1]'], [[[1, 2], [3, 4]], '[1, 1]'], [[[-5, -2], [-9, -2]], '[0, 1]'], [[[7]], '[0, 0]']]
    .map(([g, w]) => call('maxPosition', `a = ${json(g)}`, grid(g), w)),
  { write: ['maxPosition'] });
add(41, 11, 'Chuyển vị ma trận', 'Hàng thành cột, cột thành hàng. a có thể không vuông.',
  [[[[1, 2, 3], [4, 5, 6]], '[[1, 4], [2, 5], [3, 6]]'], [[[1, 2], [3, 4]], '[[1, 3], [2, 4]]'], [[[5]], '[[5]]'], [[[1], [2], [3]], '[[1, 2, 3]]']]
    .map(([g, w]) => call('transpose', `a = ${json(g)}`, grid(g), w)),
  { write: ['transpose'] });
add(42, 11, 'Nhân hai ma trận', 'a có kích thước m×p, b có kích thước p×n. Trả về ma trận tích a × b (m×n).',
  [[[[1, 2], [3, 4]], [[5, 6], [7, 8]], '[[19, 22], [43, 50]]'], [[[1, 2, 3]], [[4], [5], [6]], '[[32]]'], [[[2]], [[3]], '[[6]]'],
    [[[1, 0], [0, 1]], [[9, 8], [7, 6]], '[[9, 8], [7, 6]]']]
    .map(([a, b, w]) => call('multiply', `a = ${json(a)}, b = ${json(b)}`, `${grid(a)}, ${grid(b)}`, w)),
  { write: ['multiply'] });
add(29, 11, 'Tổng hai đường chéo', 'Ma trận vuông. Tính tổng hai đường chéo, phần tử ở giữa chỉ tính một lần.',
  [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]], 25], [[[1, 2], [3, 4]], 10], [[[7]], 7]].map(([g, w]) => call('diagonalSum', `a = ${json(g)}`, grid(g), String(w))),
  { write: ['diagonalSum'] });
add(30, 11, 'Xoay ma trận 90°', 'Trả về ma trận mới là a xoay 90° theo chiều kim đồng hồ. a có thể không vuông.',
  [[[[1, 2], [3, 4]], '[[3, 1], [4, 2]]'], [[[1, 2, 3], [4, 5, 6], [7, 8, 9]], '[[7, 4, 1], [8, 5, 2], [9, 6, 3]]'], [[[1, 2, 3], [4, 5, 6]], '[[4, 1], [5, 2], [6, 3]]']]
    .map(([g, w]) => call('rotate90', `a = ${json(g)}`, grid(g), w)),
  { write: ['rotate90'] });
add(31, 11, 'Ma trận xoắn ốc', 'Trả về các phần tử theo đường xoắn ốc từ góc trên trái, đi theo chiều kim đồng hồ.',
  [[[[1, 2, 3], [4, 5, 6], [7, 8, 9]], [1, 2, 3, 6, 9, 8, 7, 4, 5]], [[[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]], [1, 2, 3, 4, 8, 12, 11, 10, 9, 5, 6, 7]], [[[1], [2], [3]], [1, 2, 3]]]
    .map(([g, w]) => call('spiral', `a = ${json(g)}`, grid(g), list(w))),
  { write: ['spiral'] });

// Dạng 12
const triangle = (n) => Array.from({ length: n }, (_, i) => ' '.repeat(n - i - 1) + '*'.repeat(2 * i + 1)).join('\n');
add(32, 12, 'In tam giác sao', 'In ra tam giác cân cao n dòng bằng System.out.println.',
  [3, 1, 4].map((n) => [`n = ${n}`, `capture(() -> Solution.printTriangle(${n}))`, triangle(n)]),
  { write: ['printTriangle'] });
add(33, 12, 'Tam giác Pascal', 'Trả về n dòng đầu của tam giác Pascal.',
  [['n = 4', 'Solution.pascal(4)', '[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]'], ['n = 1', 'Solution.pascal(1)', '[[1]]'],
    ['dòng thứ 6 (n = 6)', 'Solution.pascal(6).get(5)', '[1, 5, 10, 10, 5, 1]'], ['n = 0', 'Solution.pascal(0)', '[]']],
  { write: ['pascal'] });

// Logic and basic CS questions: [title, question, options, index of the right one, explanation]
const quiz = [
  ['Dãy số 2, 6, 12…', '2, 6, 12, 20, 30, … số tiếp theo là?', ['40', '42', '44', '36'], 1, 'Dãy n × (n+1): 1×2, 2×3, …, 6×7.'],
  ['Dãy số 1, 1, 2…', '1, 1, 2, 3, 5, 8, … số tiếp theo là?', ['11', '12', '13', '15'], 2, 'Mỗi số bằng tổng hai số trước.'],
  ['8 viên bi', '8 viên bi giống nhau, 1 viên nặng hơn. Dùng cân đĩa, cần ít nhất mấy lần cân để chắc chắn tìm ra?', ['1', '2', '3', '4'], 1, 'Cân 3 với 3. Bằng nhau thì cân 2 viên còn lại; lệch thì lấy 3 viên bên nặng, cân 1 với 1.'],
  ['Ốc sên leo giếng', 'Giếng sâu 10 m. Ban ngày ốc leo 3 m, ban đêm tụt 2 m. Ngày thứ mấy ốc ra khỏi giếng?', ['7', '8', '9', '10'], 1, 'Sau 7 ngày đêm còn ở 7 m; ngày thứ 8 leo 3 m là tới 10 m.'],
  ['5 máy 5 phút', '5 máy làm 5 sản phẩm trong 5 phút. 100 máy làm 100 sản phẩm trong bao lâu?', ['1 phút', '5 phút', '20 phút', '100 phút'], 1, 'Mỗi máy làm 1 sản phẩm mất 5 phút.'],
  ['Số khác loại', 'Số nào khác loại: 3, 5, 7, 9, 11?', ['5', '7', '9', '11'], 2, '9 không phải số nguyên tố.'],
  ['Bắt tay', '30 người, mỗi cặp bắt tay đúng một lần. Có bao nhiêu cái bắt tay?', ['435', '870', '450', '900'], 0, '30 × 29 / 2 = 435.'],
  ['Độ phức tạp vòng lặp', 'for i từ 0 đến n-1, for j từ i đến n-1: làm một việc O(1). Độ phức tạp là?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], 2, 'Khoảng n²/2 lần lặp.'],
  ['Tìm kiếm nhị phân', 'Độ phức tạp của tìm kiếm nhị phân trên mảng đã sắp xếp?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 1, 'Mỗi bước bỏ đi một nửa.'],
  ['HashMap.get', 'Độ phức tạp trung bình của HashMap.get trong Java?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Tính hash để đến thẳng ô chứa.'],
].map(([title, question, options, answer, explain], i) => ({ id: `q${i + 1}`, title, question, options, answer, explain }));

const usedForms = forms.filter((f) => problems.some((p) => p.form === f.id)).map(({ id, name }) => ({ id, name }));
fs.writeFileSync(path.join(__dirname, '..', 'problems.json'), JSON.stringify({ forms: usedForms, problems, quiz }, null, 1));
console.log(`${usedForms.length} dạng, ${problems.length} bài code, ${quiz.length} câu logic`);
