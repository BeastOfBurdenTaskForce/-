package cn.edu.seig.vibemusic.interceptor;

import cn.edu.seig.vibemusic.config.RolePermissionManager;
import cn.edu.seig.vibemusic.constant.JwtClaimsConstant;
import cn.edu.seig.vibemusic.constant.MessageConstant;
import cn.edu.seig.vibemusic.constant.PathConstant;
import cn.edu.seig.vibemusic.util.JwtUtil;
import cn.edu.seig.vibemusic.util.LocalSessionStore;
import cn.edu.seig.vibemusic.util.ThreadLocalUtil;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.util.PathMatcher;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class LoginInterceptor implements HandlerInterceptor {

    @Autowired(required = false)
    private StringRedisTemplate stringRedisTemplate;
    @Autowired
    private LocalSessionStore localSessionStore;
    @Autowired
    private RolePermissionManager rolePermissionManager;

    @Value("${app.redis.enabled:false}")
    private boolean redisEnabled;

    public void sendErrorResponse(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setCharacterEncoding("UTF-8");
        response.setContentType("application/json;charset=UTF-8");
        response.getWriter().write(message);
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        if (request.getMethod().equalsIgnoreCase("OPTIONS")) {
            response.setStatus(HttpServletResponse.SC_OK);
            return true;
        }

        String token = request.getHeader("Authorization");
        if (token != null && token.startsWith("Bearer ")) {
            token = token.substring(7);
        }
        String path = request.getRequestURI();
        PathMatcher pathMatcher = new AntPathMatcher();

        List<String> allowedPaths = Arrays.asList(
                "/admin/login",
                "/admin/logout",
                "/admin/register",
                "/user/login",
                "/user/logout",
                "/user/register",
                "/user/sendVerificationCode",
                "/user/resetUserPassword",
                "/ai/chat",
                "/error",
                "/uploads/**",
                "/banner/getBannerList",
                "/playlist/getAllPlaylists",
                "/playlist/getRecommendedPlaylists",
                PathConstant.PLAYLIST_DETAIL_PATH,
                "/artist/getAllArtists",
                PathConstant.ARTIST_DETAIL_PATH,
                PathConstant.SONG_LIST_PATH,
                "/song/getRecommendedSongs",
                PathConstant.SONG_DETAIL_PATH
        );

        boolean isAllowedPath = allowedPaths.stream().anyMatch(pattern -> pathMatcher.match(pattern, path))
                || path.startsWith("/user/sendVerificationCode")
                || path.startsWith("/user/resetUserPassword")
                || path.startsWith("/ai/chat")
                || path.startsWith("/error")
                || path.startsWith("/uploads/");
        if (token == null || token.isEmpty()) {
            if (isAllowedPath) {
                return true;
            }
            sendErrorResponse(response, 401, MessageConstant.NOT_LOGIN);
            return false;
        }

        try {
            if (!isTokenValid(token)) {
                throw new RuntimeException("Token invalid");
            }

            Map<String, Object> claims = JwtUtil.parseToken(token);
            String role = (String) claims.get(JwtClaimsConstant.ROLE);
            if (!rolePermissionManager.hasPermission(role, request.getRequestURI())) {
                sendErrorResponse(response, 403, MessageConstant.NO_PERMISSION);
                return false;
            }

            ThreadLocalUtil.set(claims);
            return true;
        } catch (Exception ignored) {
            sendErrorResponse(response, 401, MessageConstant.SESSION_EXPIRED);
            return false;
        }
    }

    private boolean isTokenValid(String token) {
        if (redisEnabled && stringRedisTemplate != null) {
            return stringRedisTemplate.opsForValue().get(token) != null;
        }
        return localSessionStore.containsToken(token);
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        ThreadLocalUtil.remove();
    }
}
