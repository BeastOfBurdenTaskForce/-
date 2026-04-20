package cn.edu.seig.vibemusic.service.cover;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Order(1)
public class QqMusicCoverProvider extends AbstractMusicCoverProvider {

    public QqMusicCoverProvider(ObjectMapper objectMapper) {
        super(objectMapper);
    }

    @Override
    public String getSource() {
        return "qq";
    }

    @Override
    public List<CoverSearchCandidate> search(String songName, String artistName, String album) {
        String keyword = buildSearchKeyword(songName, artistName);
        String url = "https://c.y.qq.com/soso/fcgi-bin/client_search_cp?w=" + encode(keyword)
                + "&n=5&p=1&format=json";
        try {
            JsonNode songList = getJson(url, "https://y.qq.com/").path("data").path("song").path("list");
            List<CoverSearchCandidate> candidates = new ArrayList<>();
            for (JsonNode songNode : songList) {
                String albumMid = text(songNode, "albummid");
                if (albumMid.isBlank()) {
                    continue;
                }
                candidates.add(CoverSearchCandidate.builder()
                        .source(getSource())
                        .songName(text(songNode, "songname"))
                        .artistName(joinArtists(songNode.path("singer")))
                        .album(text(songNode, "albumname"))
                        .imageUrl("https://y.qq.com/music/photo_new/T002R300x300M000" + albumMid + ".jpg")
                        .build());
            }
            return candidates;
        } catch (Exception e) {
            return List.of();
        }
    }

    private String joinArtists(JsonNode singerNodes) {
        List<String> artists = new ArrayList<>();
        for (JsonNode singerNode : singerNodes) {
            String name = text(singerNode, "name");
            if (!name.isBlank()) {
                artists.add(name);
            }
        }
        return String.join("/", artists);
    }
}
