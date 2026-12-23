import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** Java 面試題的可執行證據，語法維持 Java 8 相容，方便在 8、21、25 之間對照。用法：java Lab */
public class Lab {
    static volatile int volatileCounter;
    static final AtomicInteger FINALIZED = new AtomicInteger();

    static final class BadKey implements Comparable<BadKey> {
        final int id;
        BadKey(int id) { this.id = id; }
        @Override public int hashCode() { return 7; }
        @Override public boolean equals(Object o) { return o instanceof BadKey && ((BadKey) o).id == id; }
        @Override public int compareTo(BadKey o) { return Integer.compare(id, o.id); }
    }

    static final class BadKeyNotComparable {
        final int id;
        BadKeyNotComparable(int id) { this.id = id; }
        @Override public int hashCode() { return 7; }
        @Override public boolean equals(Object o) { return o instanceof BadKeyNotComparable && ((BadKeyNotComparable) o).id == id; }
    }

    static final class Finalizable {
        @Override protected void finalize() { FINALIZED.incrementAndGet(); }
    }

    interface Task { void run() throws Exception; }

    static double bestMs(Task task) throws Exception {
        long best = Long.MAX_VALUE;
        for (int i = 0; i < 7; i++) {
            long t = System.nanoTime();
            task.run();
            best = Math.min(best, System.nanoTime() - t);
        }
        return best / 1e6;
    }

    static void print(String topic, String format, Object... args) {
        System.out.println(topic + " | " + String.format(format, args));
    }

    static void inThreads(int n, Task task) throws Exception {
        List<Thread> threads = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            Thread t = new Thread(() -> { try { task.run(); } catch (Exception e) { throw new IllegalStateException(e); } });
            threads.add(t);
            t.start();
        }
        for (Thread t : threads) t.join();
    }

    static void hashMap() throws Exception {
        int n = 4000;
        Map<Object, Integer> spread = new HashMap<>(), tree = new HashMap<>(), slow = new HashMap<>();
        for (int i = 0; i < n; i++) { spread.put(i, i); tree.put(new BadKey(i), i); slow.put(new BadKeyNotComparable(i), i); }
        double a = bestMs(() -> { for (int i = 0; i < n; i++) spread.get(i); });
        double b = bestMs(() -> { for (int i = 0; i < n; i++) tree.get(new BadKey(i)); });
        double c = bestMs(() -> { for (int i = 0; i < n; i++) slow.get(new BadKeyNotComparable(i)); });
        print("HashMap", "%d 次 get：雜湊分散 %.2f ms；全部碰撞且 key 可比較 %.2f ms；全部碰撞且 key 不可比較 %.2f ms", n, a, b, c);
    }

    static void concurrentMap() throws Exception {
        Map<Integer, Integer> chm = new ConcurrentHashMap<>();
        inThreads(8, () -> { for (int i = 0; i < 50_000; i++) { Integer v = chm.get(1); chm.put(1, v == null ? 1 : v + 1); } });
        Map<Integer, Integer> merge = new ConcurrentHashMap<>();
        inThreads(8, () -> { for (int i = 0; i < 50_000; i++) merge.merge(1, 1, Integer::sum); });
        print("ConcurrentHashMap", "8 執行緒各加 50,000 次：get 再 put 得 %,d；merge 得 %,d（應為 400,000）", chm.get(1), merge.get(1));
    }

    static void threadPool() throws Exception {
        ThreadPoolExecutor pool = new ThreadPoolExecutor(2, 4, 1, TimeUnit.SECONDS, new ArrayBlockingQueue<>(3), new ThreadPoolExecutor.AbortPolicy());
        CountDownLatch hold = new CountDownLatch(1);
        StringBuilder log = new StringBuilder();
        for (int i = 1; i <= 8; i++) {
            try {
                pool.execute(() -> { try { hold.await(); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } });
                log.append(String.format("第%d個→執行緒%d/佇列%d；", i, pool.getPoolSize(), pool.getQueue().size()));
            } catch (RejectedExecutionException e) {
                log.append(String.format("第%d個→拒絕", i));
            }
        }
        hold.countDown();
        pool.shutdown();
        print("執行緒池 core=2 max=4 佇列=3", "%s", log);
    }

    static void volatileTest() throws Exception {
        AtomicInteger atomic = new AtomicInteger();
        inThreads(8, () -> { for (int i = 0; i < 100_000; i++) { volatileCounter++; atomic.incrementAndGet(); } });
        print("volatile", "8 執行緒各 ++ 100,000 次：volatile int 得 %,d；AtomicInteger 得 %,d", volatileCounter, atomic.get());
    }

    static void threadLocal() throws Exception {
        ThreadLocal<String> user = new ThreadLocal<>();
        ExecutorService one = Executors.newFixedThreadPool(1);
        one.submit(() -> user.set("A 客戶")).get();
        String leaked = one.submit(user::get).get();
        one.submit(user::remove).get();
        String clean = one.submit(user::get).get();
        one.shutdown();
        print("ThreadLocal", "同一條池內執行緒的下一個任務讀到「%s」；remove 後讀到 %s", leaked, clean);
    }

    static void loaders() {
        print("雙親委派", "String 的載入器 = %s；Lab 的載入器 = %s；上一層 = %s", String.class.getClassLoader(),
                Lab.class.getClassLoader().getClass().getSimpleName(), Lab.class.getClassLoader().getParent().getClass().getSimpleName());
    }

    static void equalsTest() {
        Integer a = 127, b = 127, c = 128, d = 128;
        String s = "java", t = new String("java");
        print("== 與 equals", "127==127 %s；128==128 %s；\"java\"==new String %s；intern 後 %s", a == b, c == d, s == t, s == t.intern());
    }

    static void strings() throws Exception {
        int n = 20_000;
        double plus = bestMs(() -> { String s = ""; for (int i = 0; i < n; i++) s += "x"; if (s.length() != n) throw new IllegalStateException(); });
        double sb = bestMs(() -> { StringBuilder s = new StringBuilder(); for (int i = 0; i < n; i++) s.append("x"); if (s.length() != n) throw new IllegalStateException(); });
        print("字串串接 " + n + " 次", "迴圈內 += %.2f ms；StringBuilder %.3f ms", plus, sb);
    }

    static void lists() throws Exception {
        int n = 100_000;
        List<Integer> array = new ArrayList<>(), linked = new LinkedList<>();
        for (int i = 0; i < n; i++) { array.add(i); linked.add(i); }
        String[] names = {"ArrayList", "LinkedList"};
        for (int k = 0; k < 2; k++) {
            List<Integer> list = k == 0 ? array : linked;
            double get = bestMs(() -> { for (int i = 0; i < 1000; i++) list.get(n / 2); });
            double mid = bestMs(() -> { for (int i = 0; i < 1000; i++) list.add(n / 2, 1); });
            double head = bestMs(() -> { for (int i = 0; i < 1000; i++) list.add(0, 1); });
            print(names[k] + " 10 萬筆，各 1,000 次", "中間 get %.2f ms；中間插入 %.2f ms；開頭插入 %.2f ms", get, mid, head);
        }
    }

    static int depth(int[] a, int lo, int hi, int d, boolean random) {
        if (lo >= hi) return d;
        if (random) { int r = ThreadLocalRandom.current().nextInt(lo, hi + 1), t = a[r]; a[r] = a[hi]; a[hi] = t; }
        int p = a[hi], i = lo;
        for (int j = lo; j < hi; j++) if (a[j] < p) { int t = a[i]; a[i++] = a[j]; a[j] = t; }
        a[hi] = a[i]; a[i] = p;
        return Math.max(depth(a, lo, i - 1, d + 1, random), depth(a, i + 1, hi, d + 1, random));
    }

    static void quicksort() {
        int n = 4000;
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = b[i] = i;
        print("快速排序", "已排序的 %d 筆：固定取尾端當基準遞迴 %d 層；隨機基準 %d 層", n, depth(a, 0, n - 1, 0, false), depth(b, 0, n - 1, 0, true));
    }

    static void legacy() throws Exception {
        Vector<Integer> v = new Vector<>();
        List<Integer> a = new ArrayList<>();
        for (int i = 0; i < 1000; i++) { v.add(i); a.add(i); }
        long[] sink = new long[1];
        Task tv = () -> inThreads(8, () -> { long s = 0; for (int r = 0; r < 500; r++) for (int i = 0; i < 1000; i++) s += v.get(i); sink[0] = s; });
        Task ta = () -> inThreads(8, () -> { long s = 0; for (int r = 0; r < 500; r++) for (int i = 0; i < 1000; i++) s += a.get(i); sink[0] = s; });
        print("Vector", "8 執行緒各讀 50 萬次：Vector %.1f ms；ArrayList %.1f ms", bestMs(tv), bestMs(ta));
    }

    static void finalizer() throws Exception {
        for (int i = 0; i < 1000; i++) new Finalizable();
        System.gc();
        Thread.sleep(300);
        print("finalize()", "建 1,000 個物件後 GC，finalize 被呼叫 %d 次", FINALIZED.get());
    }

    static int recurse(int n) { try { return recurse(n + 1); } catch (StackOverflowError e) { return n; } }

    static void memory() {
        String heap, stack;
        try { long[][] big = new long[4096][]; for (int i = 0; i < big.length; i++) big[i] = new long[1 << 20]; heap = "沒有溢出"; }
        catch (OutOfMemoryError e) { heap = e.toString(); }
        stack = "遞迴 " + (recurse(0) > 1000 ? "上萬層級後" : "很快就") + " StackOverflowError";
        print("JVM 記憶體區域", "堆：%s；堆疊：%s", heap, stack);
    }

    public static void main(String[] args) throws Exception {
        System.out.println("java.version | " + System.getProperty("java.version"));
        hashMap(); concurrentMap(); threadPool(); volatileTest(); threadLocal(); loaders(); equalsTest();
        strings(); lists(); quicksort(); legacy(); finalizer(); memory();
    }
}
