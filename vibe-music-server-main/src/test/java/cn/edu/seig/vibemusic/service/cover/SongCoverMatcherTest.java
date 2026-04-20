package cn.edu.seig.vibemusic.service.cover;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertTrue;

class SongCoverMatcherTest {

    @Test
    void shouldScoreExactSongAndArtistHighly() {
        CoverSearchCandidate candidate = CoverSearchCandidate.builder()
                .source("qq")
                .songName("稻香")
                .artistName("周杰伦")
                .album("魔杰座")
                .imageUrl("https://example.com/cover.jpg")
                .build();

        double score = SongCoverMatcher.score("稻香", "周杰伦", "魔杰座", candidate);

        assertTrue(score > 0.95D);
    }

    @Test
    void shouldAllowSuffixWhenCoreSongNameMatches() {
        CoverSearchCandidate candidate = CoverSearchCandidate.builder()
                .source("kugou")
                .songName("稻香 (现场版)")
                .artistName("周杰伦")
                .album("魔杰座")
                .imageUrl("https://example.com/cover.jpg")
                .build();

        double score = SongCoverMatcher.score("稻香", "周杰伦", "魔杰座", candidate);

        assertTrue(score >= 0.80D);
    }

    @Test
    void shouldRejectWrongArtistEvenIfSongNameMatches() {
        CoverSearchCandidate candidate = CoverSearchCandidate.builder()
                .source("netease")
                .songName("稻香")
                .artistName("Lucky小爱")
                .album("稻香(深情版)")
                .imageUrl("https://example.com/cover.jpg")
                .build();

        double score = SongCoverMatcher.score("稻香", "周杰伦", "魔杰座", candidate);

        assertTrue(score == 0D);
    }
}
