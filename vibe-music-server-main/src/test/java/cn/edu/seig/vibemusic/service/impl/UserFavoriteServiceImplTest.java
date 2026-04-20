package cn.edu.seig.vibemusic.service.impl;

import static org.assertj.core.api.Assertions.assertThat;

import cn.edu.seig.vibemusic.constant.JwtClaimsConstant;
import cn.edu.seig.vibemusic.model.dto.SongDTO;
import cn.edu.seig.vibemusic.model.entity.UserFavorite;
import cn.edu.seig.vibemusic.model.vo.SongVO;
import cn.edu.seig.vibemusic.result.PageResult;
import cn.edu.seig.vibemusic.result.Result;
import cn.edu.seig.vibemusic.service.IUserFavoriteService;
import cn.edu.seig.vibemusic.util.ThreadLocalUtil;
import java.sql.PreparedStatement;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@Transactional
class UserFavoriteServiceImplTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private IUserFavoriteService userFavoriteService;

    @AfterEach
    void tearDown() {
        ThreadLocalUtil.remove();
    }

    @Test
    void getUserFavoriteSongsShouldNotDuplicateRowsWhenDifferentUsersFavoriteSameSong() {
        String suffix = String.valueOf(System.nanoTime());
        long firstUserId = insertUser("fa" + suffix.substring(suffix.length() - 6), "favt_a_" + suffix + "@example.com", "13800010001");
        long secondUserId = insertUser("fb" + suffix.substring(suffix.length() - 6), "favt_b_" + suffix + "@example.com", "13800010002");

        insertFavorite(firstUserId, 2L, LocalDateTime.now().minusMinutes(1));
        insertFavorite(secondUserId, 2L, LocalDateTime.now());

        Map<String, Object> claims = new HashMap<>();
        claims.put(JwtClaimsConstant.USER_ID, firstUserId);
        ThreadLocalUtil.set(claims);

        SongDTO songDTO = new SongDTO();
        songDTO.setPageNum(1);
        songDTO.setPageSize(10);

        Result<PageResult<SongVO>> result = userFavoriteService.getUserFavoriteSongs(songDTO);

        assertThat(result.getCode()).isEqualTo(0);
        assertThat(result.getData().getTotal()).isEqualTo(1L);
        assertThat(result.getData().getItems())
                .extracting(SongVO::getSongId)
                .containsExactly(2L);
    }

    private long insertUser(String username, String email, String phone) {
        KeyHolder keyHolder = new GeneratedKeyHolder();
        LocalDateTime now = LocalDateTime.now();
        jdbcTemplate.update(connection -> {
            PreparedStatement statement = connection.prepareStatement(
                    "INSERT INTO tb_user (username, password, phone, email, user_avatar, introduction, create_time, update_time, status) " +
                            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    new String[]{"id"}
            );
            statement.setString(1, username);
            statement.setString(2, "df10ef8509dc176d733d59549e7dbfaf");
            statement.setString(3, phone);
            statement.setString(4, email);
            statement.setString(5, null);
            statement.setString(6, "favorite query regression test");
            statement.setTimestamp(7, Timestamp.valueOf(now));
            statement.setTimestamp(8, Timestamp.valueOf(now));
            statement.setInt(9, 0);
            return statement;
        }, keyHolder);

        return keyHolder.getKey().longValue();
    }

    private void insertFavorite(long userId, long songId, LocalDateTime createTime) {
        jdbcTemplate.update(
                "INSERT INTO tb_user_favorite (user_id, type, song_id, playlist_id, create_time) VALUES (?, ?, ?, ?, ?)",
                userId,
                0,
                songId,
                null,
                Timestamp.valueOf(createTime)
        );
    }
}
