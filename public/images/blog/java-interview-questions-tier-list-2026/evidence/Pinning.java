import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

/** 虛擬執行緒在鎖內睡 100 ms。用法：java -Djdk.virtualThreadScheduler.parallelism=4 -Djdk.virtualThreadScheduler.maxPoolSize=4 Pinning.java */
public class Pinning {
    static long run(boolean sync) throws Exception {
        long t = System.nanoTime();
        try (var pool = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 200; i++) pool.submit(() -> {
                if (sync) {
                    synchronized (new Object()) { Thread.sleep(100); }
                } else {
                    var lock = new ReentrantLock();
                    lock.lock();
                    try { Thread.sleep(100); } finally { lock.unlock(); }
                }
                return null;
            });
        }
        return (System.nanoTime() - t) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        run(false);
        for (int i = 0; i < 3; i++)
            System.out.printf("Java %s | 200 個虛擬執行緒、4 條載體執行緒：synchronized %d ms；ReentrantLock %d ms%n",
                    Runtime.version().feature(), run(true), run(false));
    }
}
