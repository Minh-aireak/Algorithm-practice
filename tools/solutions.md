# Đáp án mẫu

`tools/build.cjs` đọc code Java và dòng **Giải thích** ở đây để tạo `problems.json`.

## Số học

### 1. Số nguyên tố

```java
static boolean isPrime(int n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (int i = 3; (long) i * i <= n; i += 2)
        if (n % i == 0) return false;
    return true;
}
```

**Giải thích:** Nếu n có ước thì luôn có một ước ≤ √n, nên chỉ cần thử đến √n. Loại số chẵn trước rồi chỉ thử ước lẻ, số lần thử giảm một nửa. Ép long ở i × i để không bị tràn số khi n gần Integer.MAX_VALUE. O(√n) thời gian, O(1) bộ nhớ. Cần kiểm tra rất nhiều số thì dùng sàng Eratosthenes.

### 2. ƯCLN và BCNN

```java
static int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}

static long lcm(int a, int b) {
    return (long) a / gcd(a, b) * b;
}
```

**Giải thích:** Thuật toán Euclid: gcd(a, b) = gcd(b, a % b), dừng khi b = 0. BCNN = a / gcd × b: chia trước rồi mới nhân để số trung gian không bị tràn. O(log min(a, b)), nhanh hơn nhiều so với thử từng ước.

### 3. Số đối xứng

```java
static boolean isPalindrome(int x) {
    if (x < 0) return false;
    long r = 0;
    for (int t = x; t > 0; t /= 10) r = r * 10 + t % 10;
    return r == x;
}
```

**Giải thích:** Lật ngược các chữ số (t % 10 lấy chữ số cuối, ghép vào r × 10) rồi so với số gốc. Số âm luôn sai vì có dấu trừ. r là long vì số lật của một int có thể vượt int. O(số chữ số) = O(log x), O(1) bộ nhớ, không cần đổi sang chuỗi.

### 4. Tổng các chữ số

```java
static int digitSum(int n) {
    int s = 0;
    for (long t = Math.abs((long) n); t > 0; t /= 10) s += (int) (t % 10);
    return s;
}
```

**Giải thích:** % 10 lấy chữ số cuối, / 10 bỏ chữ số cuối, lặp đến khi hết. Đổi sang long trước khi lấy trị tuyệt đối vì Math.abs(Integer.MIN_VALUE) vẫn ra số âm. O(log n).

## Mảng 1 chiều

### 5. Số lớn thứ hai

```java
static Integer secondLargest(int[] a) {
    Integer first = null, second = null;
    for (int x : a) {
        if (first == null || x > first) {
            second = first;
            first = x;
        } else if (x < first && (second == null || x > second)) {
            second = x;
        }
    }
    return second;
}
```

**Giải thích:** Duyệt một lần, giữ số lớn nhất và lớn nhì. Gặp số lớn hơn max thì max cũ lùi xuống làm lớn nhì. Số bằng max bị bỏ qua (điều kiện x < first) nên kết quả luôn khác số lớn nhất. Dùng null thay cho 0 để đúng cả khi mảng toàn số âm. O(n), O(1); sắp xếp rồi lấy thì mất O(n log n).

### 6. Xoay trái mảng

```java
static void reverse(int[] a, int i, int j) {
    while (i < j) {
        int t = a[i];
        a[i++] = a[j];
        a[j--] = t;
    }
}

static void rotateLeft(int[] a, int k) {
    if (a.length == 0) return;
    k %= a.length;
    reverse(a, 0, k - 1);
    reverse(a, k, a.length - 1);
    reverse(a, 0, a.length - 1);
}
```

**Giải thích:** Đảo k phần tử đầu, đảo phần còn lại, rồi đảo cả mảng: [1,2|3,4,5] → [2,1|5,4,3] → [3,4,5,1,2]. k %= n vì xoay n bước là về chỗ cũ. O(n) thời gian, O(1) bộ nhớ; xoay từng bước một lần k lượt sẽ mất O(n·k).

### 7. Gộp hai mảng đã sắp xếp

```java
static int[] merge(int[] a, int[] b) {
    int[] r = new int[a.length + b.length];
    int i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length)
        r[k++] = a[i] <= b[j] ? a[i++] : b[j++];
    while (i < a.length) r[k++] = a[i++];
    while (j < b.length) r[k++] = b[j++];
    return r;
}
```

**Giải thích:** Hai con trỏ ở đầu hai mảng, mỗi bước lấy số nhỏ hơn; hết một mảng thì chép nốt mảng kia. O(n + m), tối ưu vì phải ghi đủ n + m phần tử. Ghép rồi sắp xếp lại thì mất O((n + m) log(n + m)).

### 8. Xóa phần tử trùng

```java
static List<Integer> unique(int[] a) {
    Set<Integer> set = new LinkedHashSet<>();
    for (int x : a) set.add(x);
    return new ArrayList<>(set);
}
```

**Giải thích:** LinkedHashSet vừa bỏ phần tử trùng vừa giữ thứ tự thêm vào, mỗi lần thêm O(1) trung bình. O(n); dùng list.contains để kiểm tra trùng sẽ thành O(n²).

## Chuỗi

### 9. Đảo thứ tự từ

```java
static String reverseWords(String s) {
    String[] w = s.trim().split("\\s+");
    StringBuilder sb = new StringBuilder();
    for (int i = w.length - 1; i >= 0; i--) {
        sb.append(w[i]);
        if (i > 0) sb.append(' ');
    }
    return sb.toString();
}
```

**Giải thích:** trim() bỏ khoảng trắng hai đầu, split("\\s+") tách theo một hay nhiều khoảng trắng, rồi ghép ngược bằng StringBuilder. Không nối String bằng + trong vòng lặp vì mỗi lần nối tạo chuỗi mới, thành O(n²). O(n).

### 10. Chuỗi đối xứng

```java
static boolean isPalindromeText(String s) {
    int i = 0, j = s.length() - 1;
    while (i < j) {
        if (!Character.isLetterOrDigit(s.charAt(i))) i++;
        else if (!Character.isLetterOrDigit(s.charAt(j))) j--;
        else if (Character.toLowerCase(s.charAt(i++)) != Character.toLowerCase(s.charAt(j--)))
            return false;
    }
    return true;
}
```

**Giải thích:** Hai con trỏ đi từ hai đầu vào giữa, bỏ qua ký tự không phải chữ hoặc số, so sánh sau khi đổi về chữ thường. O(n) thời gian, O(1) bộ nhớ vì không tạo chuỗi đã lọc.

### 11. Đảo chữ (anagram)

```java
static boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) return false;
    Map<Character, Integer> count = new HashMap<>();
    for (char c : a.toCharArray()) count.merge(c, 1, Integer::sum);
    for (char c : b.toCharArray()) {
        Integer left = count.get(c);
        if (left == null || left == 0) return false;
        count.put(c, left - 1);
    }
    return true;
}
```

**Giải thích:** Khác độ dài thì sai ngay. Đếm từng ký tự của a, rồi trừ dần theo b; gặp ký tự đã hết lượt là sai. Hai chuỗi dài bằng nhau nên không lần nào bị âm nghĩa là khớp hoàn toàn. O(n), tốt hơn cách sắp xếp hai chuỗi O(n log n). Nếu đề chỉ có chữ thường a–z thì thay HashMap bằng int[26], cùng O(n) nhưng nhanh hơn.

### 12. Nén chuỗi

```java
static String compress(String s) {
    StringBuilder sb = new StringBuilder();
    for (int i = 0; i < s.length(); ) {
        int j = i;
        while (j < s.length() && s.charAt(j) == s.charAt(i)) j++;
        sb.append(s.charAt(i)).append(j - i);
        i = j;
    }
    return sb.toString();
}
```

**Giải thích:** Từ vị trí i, đẩy j tới hết đoạn ký tự giống nhau, ghi ký tự và độ dài j - i, rồi nhảy i = j. Hai vòng lồng nhau nhưng mỗi ký tự chỉ được xem một lần nên vẫn O(n).

## HashMap / HashSet

### 13. Ký tự đầu tiên không lặp

```java
static char firstUnique(String s) {
    Map<Character, Integer> count = new LinkedHashMap<>();
    for (char c : s.toCharArray()) count.merge(c, 1, Integer::sum);
    for (var e : count.entrySet())
        if (e.getValue() == 1) return e.getKey();
    return '_';
}
```

**Giải thích:** Lượt 1 đếm số lần xuất hiện; LinkedHashMap giữ thứ tự gặp đầu tiên. Lượt 2 trả về ký tự đầu tiên có đếm bằng 1. O(n); với mỗi ký tự lại đếm trong cả chuỗi thì mất O(n²).

### 14. Two Sum

```java
static int[] twoSum(int[] a, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < a.length; i++) {
        Integer j = seen.get(target - a[i]);
        if (j != null) return new int[]{j, i};
        seen.put(a[i], i);
    }
    return new int[0];
}
```

**Giải thích:** Duyệt một lần, map lưu giá trị → chỉ số đã gặp. Tại a[i], nếu số còn thiếu target - a[i] đã có trong map thì xong. Kiểm tra trước rồi mới thêm a[i], nên một phần tử không tự cộng với chính nó. O(n) thời gian, O(n) bộ nhớ; hai vòng lặp thử mọi cặp là O(n²).

### 15. Phần tử xuất hiện nhiều nhất

```java
static int mostFrequent(int[] a) {
    Map<Integer, Integer> count = new HashMap<>();
    int best = a[0], max = 0;
    for (int x : a) {
        int c = count.merge(x, 1, Integer::sum);
        if (c > max) {
            max = c;
            best = x;
        }
    }
    return best;
}
```

**Giải thích:** Đếm bằng HashMap và cập nhật số nhiều nhất ngay lúc đếm, nên chỉ cần một vòng lặp. merge trả về giá trị mới sau khi cộng. O(n).

## Sắp xếp

### 16. Tự viết bubble sort

```java
static void bubbleSort(int[] a) {
    for (int i = 0; i < a.length - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < a.length - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                int t = a[j];
                a[j] = a[j + 1];
                a[j + 1] = t;
                swapped = true;
            }
        if (!swapped) break;
    }
}
```

**Giải thích:** Mỗi lượt đổi chỗ các cặp kề nhau bị ngược, số lớn nhất "nổi" về cuối, nên lượt sau bớt một phần tử (- i). Lượt nào không đổi chỗ thì mảng đã xong, dừng sớm. O(n²) trường hợp xấu, O(n) khi mảng đã sắp xếp; bubble sort không thể nhanh hơn. Nếu đề chỉ bảo tự viết hàm sắp xếp (không bắt bubble sort) thì viết merge sort bên dưới; được dùng thư viện thì gọi Arrays.sort.

### 17. Sắp xếp sinh viên

```java
record Student(String name, double score) {}

static void sortStudents(List<Student> list) {
    list.sort(Comparator.comparingDouble(Student::score).reversed()
                        .thenComparing(Student::name));
}
```

**Giải thích:** Comparator xếp theo điểm, reversed() để giảm dần, thenComparing so tên khi bằng điểm. List.sort dùng TimSort, O(n log n), mức tối ưu của sắp xếp bằng so sánh.

### 18. Lọc và sắp xếp số đối xứng

```java
static boolean isPalindrome(int x) {
    if (x < 0) return false;
    long r = 0;
    for (int t = x; t > 0; t /= 10) r = r * 10 + t % 10;
    return r == x;
}

static int[] sortedPalindromes(int[] a) {
    return Arrays.stream(a).filter(x -> isPalindrome(x)).sorted().toArray();
}
```

**Giải thích:** Lọc trước rồi mới sắp xếp, để chỉ phải sắp xếp k số còn lại. Kiểm tra mỗi số mất O(số chữ số) (xem bài Số đối xứng), sắp xếp mất O(k log k).

## Tìm kiếm

### 19. Tìm kiếm nhị phân

```java
static int binarySearch(int[] a, int x) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}
```

**Giải thích:** So x với phần tử giữa rồi bỏ nửa không thể chứa x. Viết lo + (hi - lo) / 2 thay cho (lo + hi) / 2 để không tràn số khi mảng rất lớn. O(log n), chỉ dùng được khi mảng đã sắp xếp; duyệt tuần tự là O(n).

### 20. Vị trí xuất hiện đầu tiên

```java
static int firstIndex(int[] a, int x) {
    int lo = 0, hi = a.length - 1, found = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= x) {
            if (a[mid] == x) found = mid;
            hi = mid - 1;
        } else {
            lo = mid + 1;
        }
    }
    return found;
}
```

**Giải thích:** Tìm nhị phân nhưng gặp x rồi vẫn ghi lại và tìm tiếp nửa trái, vì có thể còn x đứng trước. O(log n) kể cả khi x lặp rất nhiều lần; tìm thấy rồi lùi dần sang trái thì có thể thành O(n).

## Hai con trỏ / cửa sổ trượt

### 21. Tổng lớn nhất của k phần tử liên tiếp

```java
static int maxWindowSum(int[] a, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += a[i];
    int best = sum;
    for (int i = k; i < a.length; i++) {
        sum += a[i] - a[i - k];
        best = Math.max(best, sum);
    }
    return best;
}
```

**Giải thích:** Tính tổng k phần tử đầu, rồi trượt cửa sổ sang phải: cộng phần tử mới vào, trừ phần tử vừa rời khỏi. Mỗi bước O(1) nên tổng O(n), thay vì O(n·k) khi cộng lại từ đầu cho từng cửa sổ.

### 22. Chuỗi con không lặp dài nhất

```java
static int longestUnique(String s) {
    Map<Character, Integer> last = new HashMap<>();
    int best = 0, start = 0;
    for (int i = 0; i < s.length(); i++) {
        Integer p = last.put(s.charAt(i), i);
        if (p != null && p >= start) start = p + 1;
        best = Math.max(best, i - start + 1);
    }
    return best;
}
```

**Giải thích:** Cửa sổ [start, i] luôn không có ký tự lặp. Map lưu vị trí gần nhất của mỗi ký tự (put trả về vị trí cũ). Nếu ký tự đã xuất hiện trong cửa sổ thì dời start tới ngay sau vị trí đó. Điều kiện p >= start để start không bị kéo lùi (ví dụ "abba"). Mỗi ký tự xử lý một lần: O(n).

## Stack / Linked list

### 23. Dãy ngoặc hợp lệ

```java
static boolean isValidBrackets(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') stack.push(')');
        else if (c == '[') stack.push(']');
        else if (c == '{') stack.push('}');
        else if (stack.isEmpty() || stack.pop() != c) return false;
    }
    return stack.isEmpty();
}
```

**Giải thích:** Gặp ngoặc mở thì đẩy ngoặc đóng tương ứng vào stack; gặp ngoặc đóng thì nó phải đúng bằng đỉnh stack (ngoặc mở sau cùng phải đóng trước). Hết chuỗi mà stack còn phần tử là thiếu ngoặc đóng. O(n). Dùng ArrayDeque thay cho lớp Stack cũ (chậm hơn vì có đồng bộ).

### 24. Đảo linked list

```java
static class Node {
    int val;
    Node next;
    Node(int val, Node next) { this.val = val; this.next = next; }
}

static Node reverseList(Node head) {
    Node prev = null;
    while (head != null) {
        Node next = head.next;
        head.next = prev;
        prev = head;
        head = next;
    }
    return prev;
}
```

**Giải thích:** Đi từ đầu danh sách, quay mũi tên next của từng nút về nút trước nó. Phải lưu next trước khi đổi, nếu không sẽ mất phần còn lại của danh sách. Khi xong, prev là đầu mới. O(n) thời gian, O(1) bộ nhớ.

## Đệ quy / quay lui

### 25. Lũy thừa nhanh

```java
static long power(long x, int n) {
    if (n == 0) return 1;
    long half = power(x, n / 2);
    if (n % 2 == 0) return half * half;
    return half * half * x;
}
```

**Giải thích:** Tính nửa lũy thừa rồi bình phương lên: n chẵn thì xⁿ = half², n lẻ thì xⁿ = half² · x (vì n / 2 làm tròn xuống). Ví dụ 2¹⁰ = (2⁵)², 2⁵ = (2²)² · 2, 2² = (2¹)², 2¹ = (2⁰)² · 2, 2⁰ = 1. Mỗi lần gọi n giảm một nửa nên chỉ O(log n) phép nhân thay vì n − 1 phép; O(log n) bộ nhớ stack. Phải lưu vào biến half: gọi power(x, n / 2) hai lần thì quay về O(n).

### 26. Mọi hoán vị của chuỗi

```java
static List<String> permutations(String s) {
    List<String> out = new ArrayList<>();
    permute(s.toCharArray(), 0, out);
    return out;
}

static void permute(char[] c, int start, List<String> out) {
    if (start == c.length) {
        out.add(new String(c));
        return;
    }
    for (int i = start; i < c.length; i++) {
        swap(c, start, i);
        permute(c, start + 1, out);
        swap(c, start, i);
    }
}

static void swap(char[] c, int i, int j) {
    char t = c[i];
    c[i] = c[j];
    c[j] = t;
}
```

**Giải thích:** Lần lượt đưa từng ký tự lên vị trí start, hoán vị phần còn lại, rồi đổi trả lại để thử lựa chọn tiếp theo (quay lui). Làm trên cùng một mảng char[] nên không tạo chuỗi con ở mỗi bước. Có n! hoán vị, mỗi cái dài n, nên O(n·n!) là tối ưu: chỉ riêng việc tạo kết quả đã tốn chừng đó.

## Quy hoạch động cơ bản

### 27. Leo cầu thang

```java
static long climbStairs(int n) {
    long a = 1, b = 1;
    for (int i = 2; i <= n; i++) {
        long c = a + b;
        a = b;
        b = c;
    }
    return b;
}
```

**Giải thích:** Bước cuối lên bậc n xuất phát từ bậc n−1 hoặc n−2, nên f(n) = f(n−1) + f(n−2): chính là dãy Fibonacci. Chỉ cần giữ hai giá trị trước: O(n) thời gian, O(1) bộ nhớ. Đệ quy thẳng không lưu kết quả sẽ tính lặp lại, thành O(2ⁿ).

### 28. Đoạn con có tổng lớn nhất

```java
static int maxSubArray(int[] a) {
    int current = a[0], best = a[0];
    for (int i = 1; i < a.length; i++) {
        current = Math.max(a[i], current + a[i]);
        best = Math.max(best, current);
    }
    return best;
}
```

**Giải thích:** Thuật toán Kadane. current là tổng lớn nhất của đoạn kết thúc tại i: nối a[i] vào đoạn trước, hoặc bắt đầu lại từ a[i] nếu đoạn trước chỉ làm tổng nhỏ đi. best giữ giá trị lớn nhất từng gặp. Khởi tạo bằng a[0] chứ không bằng 0 để đúng khi mảng toàn số âm. O(n), O(1); thử mọi đoạn là O(n²).

## Mảng 2 chiều

### 39. Tổng từng hàng và từng cột

```java
static int[] rowSums(int[][] a) {
    int[] r = new int[a.length];
    for (int i = 0; i < a.length; i++)
        for (int x : a[i]) r[i] += x;
    return r;
}

static int[] colSums(int[][] a) {
    int[] c = new int[a[0].length];
    for (int[] row : a)
        for (int j = 0; j < row.length; j++) c[j] += row[j];
    return c;
}
```

**Giải thích:** Hai vòng lặp cộng dồn vào mảng kết quả: tổng hàng i cộng vào r[i], tổng cột j cộng vào c[j]. a.length là số hàng, a[0].length là số cột. O(m·n), tối ưu vì phải đọc mọi ô.

### 40. Phần tử lớn nhất và vị trí

```java
static int[] maxPosition(int[][] a) {
    int r = 0, c = 0;
    for (int i = 0; i < a.length; i++)
        for (int j = 0; j < a[i].length; j++)
            if (a[i][j] > a[r][c]) {
                r = i;
                c = j;
            }
    return new int[]{r, c};
}
```

**Giải thích:** Lưu vị trí (r, c) của số lớn nhất thay vì giá trị, vì từ vị trí lấy lại được giá trị. Chỉ cập nhật khi lớn hơn hẳn (>) nên giữ được vị trí gặp đầu tiên. O(m·n).

### 41. Chuyển vị ma trận

```java
static int[][] transpose(int[][] a) {
    int m = a.length, n = a[0].length;
    int[][] r = new int[n][m];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) r[j][i] = a[i][j];
    return r;
}
```

**Giải thích:** Ô a[i][j] chuyển sang r[j][i], nên ma trận kết quả có kích thước n×m (đổi số hàng và số cột). O(m·n).

### 42. Nhân hai ma trận

```java
static int[][] multiply(int[][] a, int[][] b) {
    int m = a.length, p = b.length, n = b[0].length;
    int[][] r = new int[m][n];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) {
            int sum = 0;
            for (int k = 0; k < p; k++) sum += a[i][k] * b[k][j];
            r[i][j] = sum;
        }
    return r;
}
```

**Giải thích:** Ô r[i][j] = hàng i của a "nhân" cột j của b: nhân từng cặp a[i][k] × b[k][j] rồi cộng lại, k từ 0 đến p−1. Ví dụ r[0][0] = 1·5 + 2·7 = 19, r[0][1] = 1·6 + 2·8 = 22. Nhân được khi số cột của a bằng số hàng của b (cùng là p), kết quả có m hàng, n cột. Hai vòng ngoài chọn ô (i, j), vòng trong tính tổng: O(m·n·p).

### 29. Tổng hai đường chéo

```java
static long diagonalSum(int[][] a) {
    int n = a.length;
    long s = 0;
    for (int i = 0; i < n; i++) {
        s += a[i][i];
        if (i != n - 1 - i) s += a[i][n - 1 - i];
    }
    return s;
}
```

**Giải thích:** Đường chéo chính là a[i][i], đường chéo phụ là a[i][n−1−i]. Khi n lẻ, hai đường chéo cắt nhau ở ô giữa (i = n−1−i) nên chỉ cộng một lần. Một vòng lặp O(n), không cần duyệt cả ma trận O(n²).

### 30. Xoay ma trận 90°

```java
static int[][] rotate90(int[][] a) {
    int m = a.length, n = a[0].length;
    int[][] r = new int[n][m];
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++) r[j][m - 1 - i] = a[i][j];
    return r;
}
```

**Giải thích:** Xoay theo chiều kim đồng hồ thì hàng i trở thành cột m−1−i: r[j][m−1−i] = a[i][j]. Ma trận m×n thành n×m, nên cần mảng mới. O(m·n). Nếu ma trận vuông và đề yêu cầu xoay tại chỗ thì chuyển vị rồi đảo từng hàng, O(n²) thời gian, O(1) bộ nhớ.

### 31. Ma trận xoắn ốc

```java
static List<Integer> spiral(int[][] a) {
    List<Integer> out = new ArrayList<>();
    int top = 0, bottom = a.length - 1, left = 0, right = a[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) out.add(a[top][j]);
        top++;
        for (int i = top; i <= bottom; i++) out.add(a[i][right]);
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) out.add(a[bottom][j]);
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) out.add(a[i][left]);
            left++;
        }
    }
    return out;
}
```

**Giải thích:** Giữ 4 biên top, bottom, left, right. Đi hết hàng trên, cột phải, hàng dưới, cột trái; đi xong cạnh nào thì thu biên đó vào. Hai điều kiện if để không đi lại khi chỉ còn một hàng hoặc một cột. Mỗi ô đi qua đúng một lần: O(m·n).

## In hình

### 32. In tam giác sao

```java
static void printTriangle(int n) {
    for (int i = 1; i <= n; i++)
        System.out.println(" ".repeat(n - i) + "*".repeat(2 * i - 1));
}
```

**Giải thích:** Dòng thứ i (đếm từ 1) có n−i khoảng trắng và 2i−1 dấu sao. O(n²), đúng bằng số ký tự phải in.

### 33. Tam giác Pascal

```java
static List<List<Long>> pascal(int n) {
    List<List<Long>> rows = new ArrayList<>();
    for (int i = 0; i < n; i++) {
        List<Long> row = new ArrayList<>();
        for (int j = 0; j <= i; j++)
            row.add(j == 0 || j == i ? 1L : rows.get(i - 1).get(j - 1) + rows.get(i - 1).get(j));
        rows.add(row);
    }
    return rows;
}
```

**Giải thích:** Hai đầu mỗi dòng là 1, mỗi ô ở giữa bằng tổng hai ô ngay phía trên ở dòng trước. Dùng Long vì các số tăng rất nhanh. O(n²), bằng số phần tử phải sinh.
