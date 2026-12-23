package lab;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.BeanCurrentlyInCreationException;
import org.springframework.beans.factory.BeanNameAware;
import org.springframework.beans.factory.DisposableBean;
import org.springframework.beans.factory.InitializingBean;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.config.BeanPostProcessor;
import org.springframework.boot.WebApplicationType;
import org.springframework.boot.builder.SpringApplicationBuilder;

/** Spring Bean 生命週期順序，以及循環依賴在 Spring Boot 預設與放行設定下的結果。 */
public class SpringLab {
    static class Dep { }

    static class Life implements BeanNameAware, InitializingBean, DisposableBean {
        Life() { System.out.println("1 建構子"); }
        @Autowired void dep(Dep d) { System.out.println("2 屬性注入"); }
        @Override public void setBeanName(String n) { System.out.println("3 Aware 回呼"); }
        @PostConstruct void post() { System.out.println("5 @PostConstruct"); }
        @Override public void afterPropertiesSet() { System.out.println("6 afterPropertiesSet"); }
        @PreDestroy void pre() { System.out.println("8 @PreDestroy"); }
        @Override public void destroy() { System.out.println("9 destroy"); }
    }

    static class Watcher implements BeanPostProcessor {
        @Override public Object postProcessBeforeInitialization(Object b, String n) { if (b instanceof Life) System.out.println("4 BeanPostProcessor 前置"); return b; }
        @Override public Object postProcessAfterInitialization(Object b, String n) { if (b instanceof Life) System.out.println("7 BeanPostProcessor 後置"); return b; }
    }

    static class FieldA { @Autowired FieldB b; }
    static class FieldB { @Autowired FieldA a; }
    static class CtorA { CtorA(CtorB b) { } }
    static class CtorB { CtorB(CtorA a) { } }

    static void start(String label, boolean allow, Class<?>... beans) {
        try (var ctx = new SpringApplicationBuilder(beans).web(WebApplicationType.NONE).logStartupInfo(false)
                .properties("spring.main.banner-mode=off", "logging.level.root=off", "spring.main.allow-circular-references=" + allow).run()) {
            System.out.println(label + "：啟動成功");
        } catch (Exception e) {
            Throwable t = e;
            while (t.getCause() != null) t = t.getCause();
            System.out.println(label + "：啟動失敗 " + (t instanceof BeanCurrentlyInCreationException ? "BeanCurrentlyInCreationException" : t));
        }
    }

    public static void main(String[] args) {
        start("生命週期", false, Dep.class, Watcher.class, Life.class);
        start("欄位注入循環，預設 false", false, FieldA.class, FieldB.class);
        start("欄位注入循環，allow-circular-references=true", true, FieldA.class, FieldB.class);
        start("建構子循環，allow-circular-references=true", true, CtorA.class, CtorB.class);
    }
}
