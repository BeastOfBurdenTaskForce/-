package cn.edu.seig.vibemusic.service.impl;

import cn.edu.seig.vibemusic.mapper.PlaylistMapper;
import cn.edu.seig.vibemusic.mapper.SongMapper;
import cn.edu.seig.vibemusic.model.dto.AiChatDTO;
import cn.edu.seig.vibemusic.model.vo.AiChatVO;
import cn.edu.seig.vibemusic.model.vo.PlaylistVO;
import cn.edu.seig.vibemusic.model.vo.SongVO;
import cn.edu.seig.vibemusic.result.Result;
import cn.edu.seig.vibemusic.service.IAiChatService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
public class AiChatServiceImpl implements IAiChatService {

    private static final List<String> DEFAULT_SUGGESTIONS = List.of(
            "推荐几首适合晚上放松听的歌",
            "推荐一些节奏感强的歌曲",
            "给我找几个值得收藏的歌单"
    );

    private static final List<String> PLAYLIST_SUGGESTIONS = List.of(
            "再推荐几个适合通勤的歌单",
            "有没有适合学习时播放的歌单",
            "推荐一些轻松治愈的歌单"
    );

    private static final List<String> MOOD_SUGGESTIONS = List.of(
            "我现在有点累，推荐几首歌",
            "适合深夜听的歌有哪些",
            "给我一些开心一点的歌"
    );

    @Value("${ai.deepseek.base-url:https://api.deepseek.com}")
    private String deepseekBaseUrl;

    @Value("${ai.deepseek.model:deepseek-chat}")
    private String deepseekModel;

    @Value("${ai.deepseek.api-key:}")
    private String deepseekApiKey;

    @Autowired
    private SongMapper songMapper;

    @Autowired
    private PlaylistMapper playlistMapper;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(20))
            .build();

    @Override
    public Result<AiChatVO> chat(AiChatDTO aiChatDTO, HttpServletRequest request) {
        String userMessage = aiChatDTO.getMessage().trim();
        if (deepseekApiKey == null || deepseekApiKey.isBlank()) {
            return localResponse(userMessage, "当前未配置 DeepSeek API Key，已切换为本地推荐模式。");
        }

        try {
            String requestBody = buildRequestBody(userMessage);
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(normalizeBaseUrl(deepseekBaseUrl) + "/chat/completions"))
                    .timeout(Duration.ofSeconds(40))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + deepseekApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    httpRequest,
                    HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8)
            );
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                return localResponse(userMessage, "AI 服务暂时不可用，先给你基于站内内容的推荐。");
            }

            JsonNode rootNode = objectMapper.readTree(response.body());
            String reply = rootNode.path("choices").path(0).path("message").path("content").asText("");
            if (reply.isBlank()) {
                return localResponse(userMessage, "AI 暂时没有返回有效内容，先给你站内推荐。");
            }

            return Result.success(new AiChatVO(reply.trim(), buildSuggestions(userMessage)));
        } catch (IOException exception) {
            return localResponse(userMessage, "AI 服务请求失败，先给你站内推荐。");
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            return localResponse(userMessage, "AI 服务请求被中断，先给你站内推荐。");
        }
    }

    private Result<AiChatVO> localResponse(String userMessage, String fallbackReason) {
        List<SongVO> songs = songMapper.getLatestSongsWithArtist(5);
        List<PlaylistVO> playlists = playlistMapper.getLatestPlaylists(4);
        String reply = buildLocalReply(userMessage, songs, playlists, fallbackReason);
        return Result.success(new AiChatVO(reply, buildSuggestions(userMessage)));
    }

    private String buildRequestBody(String userMessage) throws IOException {
        String systemPrompt = buildSystemPrompt();
        return "{"
                + "\"model\":" + objectMapper.writeValueAsString(deepseekModel) + ","
                + "\"temperature\":0.7,"
                + "\"messages\":["
                + "{"
                + "\"role\":\"system\","
                + "\"content\":" + objectMapper.writeValueAsString(systemPrompt)
                + "},"
                + "{"
                + "\"role\":\"user\","
                + "\"content\":" + objectMapper.writeValueAsString(userMessage)
                + "}"
                + "]"
                + "}";
    }

    private String buildSystemPrompt() {
        return "你是 Vibe Music 平台内的 AI 音乐助手。"
                + "请始终使用简体中文回复。"
                + "优先基于站内已有歌曲和歌单进行推荐。"
                + "当用户询问推荐时，请给出 3 到 5 条具体推荐，并附上简短理由。"
                + "如果站内信息不足，可以给一般性音乐建议，但必须明确说明这是泛化建议。"
                + "回复要自然、简洁，不要使用 markdown 标题。"
                + "当前可参考的站内内容："
                + buildMusicContext();
    }

    private String buildMusicContext() {
        List<SongVO> songs = songMapper.getLatestSongsWithArtist(8);
        List<PlaylistVO> playlists = playlistMapper.getLatestPlaylists(6);

        List<String> sections = new ArrayList<>();
        if (!songs.isEmpty()) {
            sections.add("歌曲：" + songs.stream()
                    .map(song -> "%s - %s（专辑：%s）".formatted(
                            safe(song.getSongName()),
                            safe(song.getArtistName()),
                            safe(song.getAlbum())
                    ))
                    .reduce((left, right) -> left + "；" + right)
                    .orElse(""));
        }
        if (!playlists.isEmpty()) {
            sections.add("歌单：" + playlists.stream()
                    .map(playlist -> safe(playlist.getTitle()))
                    .reduce((left, right) -> left + "；" + right)
                    .orElse(""));
        }
        return sections.isEmpty() ? "当前站内还没有可用的歌曲或歌单数据。" : String.join(" | ", sections);
    }

    private String buildLocalReply(
            String userMessage,
            List<SongVO> songs,
            List<PlaylistVO> playlists,
            String fallbackReason
    ) {
        String lowered = userMessage == null ? "" : userMessage.toLowerCase(Locale.ROOT);
        boolean wantsPlaylist = lowered.contains("playlist") || userMessage.contains("歌单");
        boolean wantsMood = userMessage.contains("心情")
                || userMessage.contains("情绪")
                || userMessage.contains("放松")
                || userMessage.contains("深夜")
                || userMessage.contains("学习")
                || userMessage.contains("通勤");

        StringBuilder builder = new StringBuilder();
        builder.append(fallbackReason).append("\n");
        builder.append("我先根据当前站内曲库给你推荐：\n");

        if (wantsPlaylist && !playlists.isEmpty()) {
            builder.append("歌单推荐：\n");
            appendPlaylists(builder, playlists);
            builder.append("如果你愿意，我还可以继续按通勤、学习、深夜这些场景细分。");
            return builder.toString();
        }

        if (!songs.isEmpty()) {
            if (wantsMood) {
                builder.append("歌曲推荐：\n");
                appendSongs(builder, songs);
                builder.append("这些推荐优先基于站内现有歌曲整理，适合你继续往这个方向听。");
            } else {
                builder.append("你可以先试试这几首：\n");
                appendSongs(builder, songs);
                if (!playlists.isEmpty()) {
                    builder.append("另外也可以顺手听听这些歌单：\n");
                    appendPlaylists(builder, playlists.subList(0, Math.min(2, playlists.size())));
                }
                builder.append("如果你想更偏向某种风格、场景或情绪，可以直接继续告诉我。");
            }
            return builder.toString();
        }

        if (!playlists.isEmpty()) {
            builder.append("当前歌曲数据不足，我先给你几个歌单：\n");
            appendPlaylists(builder, playlists);
            builder.append("你也可以继续告诉我想听的风格，我再帮你细分。");
            return builder.toString();
        }

        builder.append("当前站内还没有可用的歌曲或歌单数据。你可以先导入一些音乐内容后再来问我推荐。");
        return builder.toString();
    }

    private void appendSongs(StringBuilder builder, List<SongVO> songs) {
        for (int i = 0; i < Math.min(3, songs.size()); i++) {
            SongVO song = songs.get(i);
            builder.append(i + 1)
                    .append(". ")
                    .append(safe(song.getSongName()))
                    .append(" - ")
                    .append(safe(song.getArtistName()))
                    .append("（专辑：")
                    .append(safe(song.getAlbum()))
                    .append("）\n");
        }
    }

    private void appendPlaylists(StringBuilder builder, List<PlaylistVO> playlists) {
        for (int i = 0; i < Math.min(3, playlists.size()); i++) {
            PlaylistVO playlist = playlists.get(i);
            builder.append(i + 1)
                    .append(". ")
                    .append(safe(playlist.getTitle()))
                    .append("\n");
        }
    }

    private List<String> buildSuggestions(String userMessage) {
        String lowered = userMessage == null ? "" : userMessage.toLowerCase(Locale.ROOT);
        if (lowered.contains("playlist") || userMessage.contains("歌单")) {
            return PLAYLIST_SUGGESTIONS;
        }
        if (lowered.contains("mood") || userMessage.contains("心情") || userMessage.contains("情绪")) {
            return MOOD_SUGGESTIONS;
        }
        return DEFAULT_SUGGESTIONS;
    }

    private String normalizeBaseUrl(String baseUrl) {
        return baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
    }

    private String safe(String value) {
        return value == null || value.isBlank() ? "未知" : value;
    }
}
