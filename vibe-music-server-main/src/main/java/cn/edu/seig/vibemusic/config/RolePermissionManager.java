package cn.edu.seig.vibemusic.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;

/**
 * 角色权限管理器
 */
@Component
public class RolePermissionManager {

    private final RolePathPermissionsConfig rolePathPermissionsConfig;

    @Autowired
    public RolePermissionManager(RolePathPermissionsConfig rolePathPermissionsConfig) {
        this.rolePathPermissionsConfig = rolePathPermissionsConfig;
    }

    // 判断当前角色是否有权限访问请求的路径
    public boolean hasPermission(String role, String requestURI) {
        if ("ROLE_ADMIN".equals(role) && requestURI.startsWith("/admin/")) {
            return true;
        }
        if ("ROLE_USER".equals(role)) {
            return requestURI.startsWith("/user/")
                    || requestURI.startsWith("/playlist/")
                    || requestURI.startsWith("/artist/")
                    || requestURI.startsWith("/song/")
                    || requestURI.startsWith("/ai/")
                    || requestURI.startsWith("/favorite/")
                    || requestURI.startsWith("/comment/")
                    || requestURI.startsWith("/banner/")
                    || requestURI.startsWith("/feedback/");
        }

        Map<String, List<String>> permissions = rolePathPermissionsConfig.getPermissions();
        List<String> allowedPaths = permissions.get(role);
        if (allowedPaths != null) {
            for (String path : allowedPaths) {
                if (requestURI.startsWith(path)) {
                    return true;
                }
            }
        }
        return false;
    }
}
