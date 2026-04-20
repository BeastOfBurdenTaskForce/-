package cn.edu.seig.vibemusic.mapper;

import cn.edu.seig.vibemusic.model.entity.Song;
import cn.edu.seig.vibemusic.model.vo.SongAdminVO;
import cn.edu.seig.vibemusic.model.vo.SongDetailVO;
import cn.edu.seig.vibemusic.model.vo.SongVO;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SongMapper extends BaseMapper<Song> {

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.album,",
            "    s.duration,",
            "    s.cover_url AS coverUrl,",
            "    s.audio_url AS audioUrl,",
            "    s.release_time AS releaseTime,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "WHERE",
            "    (#{songName} IS NULL OR s.name LIKE CONCAT('%', #{songName}, '%'))",
            "    AND (#{artistName} IS NULL OR a.name LIKE CONCAT('%', #{artistName}, '%'))",
            "    AND (#{album} IS NULL OR s.album LIKE CONCAT('%', #{album}, '%'))"
    })
    IPage<SongVO> getSongsWithArtist(Page<SongVO> page,
                                     @Param("songName") String songName,
                                     @Param("artistName") String artistName,
                                     @Param("album") String album);

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.artist_id AS artistId,",
            "    s.album,",
            "    s.lyric,",
            "    s.duration,",
            "    s.style,",
            "    s.cover_url AS coverUrl,",
            "    s.audio_url AS audioUrl,",
            "    s.release_time AS releaseTime,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "WHERE",
            "    (#{artistId} IS NULL OR s.artist_id = #{artistId})",
            "    AND (#{songName} IS NULL OR s.name LIKE CONCAT('%', #{songName}, '%'))",
            "    AND (#{album} IS NULL OR s.album LIKE CONCAT('%', #{album}, '%'))",
            "ORDER BY s.release_time DESC"
    })
    IPage<SongAdminVO> getSongsWithArtistName(Page<SongAdminVO> page,
                                              @Param("artistId") Long artistId,
                                              @Param("songName") String songName,
                                              @Param("album") String album);

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.album,",
            "    s.cover_url AS coverUrl,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "WHERE s.id = #{songId}",
            "LIMIT 1"
    })
    SongAdminVO getSongAdminById(@Param("songId") Long songId);

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.album,",
            "    s.cover_url AS coverUrl,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "WHERE s.cover_url IS NULL OR TRIM(s.cover_url) = ''",
            "ORDER BY s.id ASC",
            "LIMIT #{limit}"
    })
    List<SongAdminVO> getSongsMissingCover(@Param("limit") int limit);

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.album,",
            "    s.duration,",
            "    s.cover_url AS coverUrl,",
            "    s.audio_url AS audioUrl,",
            "    s.release_time AS releaseTime,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "ORDER BY RAND() LIMIT 20"
    })
    List<SongVO> getRandomSongsWithArtist();

    @Select({
            "SELECT",
            "    s.id AS songId,",
            "    s.name AS songName,",
            "    s.album,",
            "    s.duration,",
            "    s.cover_url AS coverUrl,",
            "    s.audio_url AS audioUrl,",
            "    s.release_time AS releaseTime,",
            "    a.name AS artistName",
            "FROM tb_song s",
            "LEFT JOIN tb_artist a ON s.artist_id = a.id",
            "ORDER BY s.release_time DESC, s.id DESC",
            "LIMIT #{limit}"
    })
    List<SongVO> getLatestSongsWithArtist(@Param("limit") int limit);

    SongDetailVO getSongDetailById(Long songId);

    IPage<SongVO> getSongsByIds(Page<SongVO> page,
                                @Param("userId") Long userId,
                                @Param("songIds") List<Long> songIds,
                                @Param("songName") String songName,
                                @Param("artistName") String artistName,
                                @Param("album") String album);

    List<Long> getFavoriteSongStyles(@Param("favoriteSongIds") List<Long> favoriteSongIds);

    List<SongVO> getRecommendedSongsByStyles(@Param("sortedStyleIds") List<Long> sortedStyleIds,
                                             @Param("favoriteSongIds") List<Long> favoriteSongIds,
                                             @Param("limit") int limit);
}
