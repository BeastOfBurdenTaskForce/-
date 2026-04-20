package cn.edu.seig.vibemusic.service.cover;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Order(2)
public class NeteaseMusicCoverProvider extends AbstractMusicCoverProvider {

    public NeteaseMusicCoverProvider(ObjectMapper objectMapper) {
        super(objectMapper);
    }

    @Override
    public String getSource() {
        return "netease";
    }

    @Override
    public List<CoverSearchCandidate> search(String songName, String artistName, String album) {
        String keyword = buildSearchKeyword(songName, artistName);
        String url = "https://music.163.com/api/search/get/web?csrf_token=&s=" + encode(keyword)
                + "&type=1&offset=0&total=true&limit=5";
        try {
            JsonNode songs = getJson(url, "https://music.163.com/").path("result").path("songs");
            List<CoverSearchCandidate> candidates = new ArrayList<>();
            for (JsonNode songNode : songs) {
                long songId = songNode.path("id").asLong(0L);
                if (songId <= 0) {
                    continue;
                }
                String imageUrl = fetchSongImageUrl(songId);
                if (imageUrl.isBlank()) {
                    continue;
                }
                candidates.add(CoverSearchCandidate.builder()
                        .source(getSource())
                        .songName(text(songNode, "name"))
                        .artistName(joinArtists(songNode.path("artists")))
                        .album(songNode.path("album").path("name").asText(""))
                        .imageUrl(imageUrl)
                        .build());
            }
            return candidates;
        } catch (Exception e) {
            return List.of();
        }
    }

    private String fetchSongImageUrl(long songId) {
        String url = "https://music.163.com/api/song/detail/?id=" + songId + "&ids=%5B" + songId + "%5D";
        try {
            JsonNode songs = getJson(url, "https://music.163.com/").path("songs");
            if (!songs.isArray() || songs.isEmpty()) {
                return "";
            }
            return songs.get(0).path("album").path("picUrl").asText("");
        } catch (Exception e) {
            return "";
        }
    }

    private String joinArtists(JsonNode artistNodes) {
        List<String> artists = new ArrayList<>();
        for (JsonNode artistNode : artistNodes) {
            String name = text(artistNode, "name");
            if (!name.isBlank()) {
                artists.add(name);
            }
        }
        return String.join("/", artists);
    }
}
