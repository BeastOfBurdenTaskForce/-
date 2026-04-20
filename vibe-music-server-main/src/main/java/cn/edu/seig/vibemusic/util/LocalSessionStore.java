package cn.edu.seig.vibemusic.util;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

@Component
public class LocalSessionStore {

    private final Map<String, ExpiringValue> tokenStore = new ConcurrentHashMap<>();
    private final Map<String, ExpiringValue> codeStore = new ConcurrentHashMap<>();

    public void storeToken(String token, Duration ttl) {
        tokenStore.put(token, new ExpiringValue(token, Instant.now().plus(ttl)));
    }

    public boolean containsToken(String token) {
        return contains(tokenStore, token);
    }

    public boolean deleteToken(String token) {
        return tokenStore.remove(token) != null;
    }

    public void storeVerificationCode(String email, String code, Duration ttl) {
        codeStore.put(email, new ExpiringValue(code, Instant.now().plus(ttl)));
    }

    public String getVerificationCode(String email) {
        return get(codeStore, email);
    }

    public boolean deleteVerificationCode(String email) {
        return codeStore.remove(email) != null;
    }

    private boolean contains(Map<String, ExpiringValue> store, String key) {
        return get(store, key) != null;
    }

    private String get(Map<String, ExpiringValue> store, String key) {
        ExpiringValue value = store.get(key);
        if (value == null) {
            return null;
        }
        if (value.expiresAt().isBefore(Instant.now())) {
            store.remove(key);
            return null;
        }
        return value.value();
    }

    private record ExpiringValue(String value, Instant expiresAt) {
    }
}
