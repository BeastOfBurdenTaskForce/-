package cn.edu.seig.vibemusic.service.cover;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@Order(3)
public class KugouMusicCoverProvider extends AbstractMusicCoverProvider {

    public KugouMusicCoverProvider(ObjectMapper objectMapper) {
        super(objectMapper);
    }

    @Override
    public String getSource() {
        return "kugou";
    }

    @Override
    public List<CoverSearchCandidate> search(String songName, String artistName, String album) {
        String keyword = buildSearchKeyword(songName, artistName);
        String url = "https://songsearch.kugou.com/song_search_v2?keyword=" + encode(keyword) + "&page=1&pagesize=5";
        try {
            JsonNode listNodes = getJson(url, "https://www.kugou.com/").path("data").path("lists");
            List<CoverSearchCandidate> candidates = new ArrayList<>();
            for (JsonNode songNode : listNodes) {
                String imageUrl = text(songNode, "Image");
                if (imageUrl.isBlank()) {
                    imageUrl = songNode.path("trans_param").path("union_cover").asText("");
                }
                if (imageUrl.isBlank()) {
                    continue;
                }
                candidates.add(CoverSearchCandidate.builder()
                        .source(getSource())
                        .songName(stripSuffix(text(songNode, "SongName")))
                        .artistName(text(songNode, "SingerName"))
                        .album(text(songNode, "AlbumName"))
                        .imageUrl(imageUrl.replace("{size}", "480"))
                        .build());
            }
            return candidates;
        } catch (Exception e) {
            return List.of();
        }
    }

    private String stripSuffix(String songName) {
        return songName == null ? "" : songName.replaceAll("\\s*[（(].*?[)）]\\s*$", "").trim();
    }
}
