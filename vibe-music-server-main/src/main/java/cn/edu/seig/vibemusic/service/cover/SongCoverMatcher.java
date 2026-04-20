package cn.edu.seig.vibemusic.service.cover;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

public final class SongCoverMatcher {

    private SongCoverMatcher() {
    }

    public static double score(String songName, String artistName, String album, CoverSearchCandidate candidate) {
        if (candidate == null) {
            return 0D;
        }

        double titleScore = stringScore(songName, candidate.getSongName());
        double artistScore = artistScore(artistName, candidate.getArtistName());
        double albumScore = stringScore(album, candidate.getAlbum());

        if (titleScore < 0.65D || artistScore < 0.45D) {
            return 0D;
        }

        double totalWeight = isBlank(album) ? 0.9D : 1.0D;
        double finalScore = titleScore * 0.6D + artistScore * 0.3D;
        if (!isBlank(album)) {
            finalScore += albumScore * 0.1D;
        }

        return finalScore / totalWeight;
    }

    static double stringScore(String expectedValue, String candidateValue) {
        String expected = normalize(expectedValue);
        String candidate = normalize(candidateValue);
        if (expected.isBlank() || candidate.isBlank()) {
            return 0D;
        }
        if (expected.equals(candidate)) {
            return 1D;
        }
        if (expected.contains(candidate) || candidate.contains(expected)) {
            return 0.92D;
        }

        int maxLength = Math.max(expected.length(), candidate.length());
        if (maxLength == 0) {
            return 0D;
        }
        int distance = levenshteinDistance(expected, candidate);
        return Math.max(0D, 1D - ((double) distance / maxLength));
    }

    static double artistScore(String expectedArtist, String candidateArtist) {
        List<String> expectedArtists = splitArtists(expectedArtist);
        List<String> candidateArtists = splitArtists(candidateArtist);
        if (expectedArtists.isEmpty() || candidateArtists.isEmpty()) {
            return 0D;
        }

        double bestScore = 0D;
        for (String expected : expectedArtists) {
            for (String candidate : candidateArtists) {
                bestScore = Math.max(bestScore, stringScore(expected, candidate));
            }
        }
        return bestScore;
    }

    static String normalize(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }

        String normalized = value.toLowerCase(Locale.ROOT)
                .replaceAll("\\s*[（(\\[].*?[)）\\]]\\s*$", "")
                .replaceAll("feat\\.?[^\\p{L}\\p{N}]*", "")
                .replaceAll("[^\\p{L}\\p{N}]+", "");
        return normalized.trim();
    }

    private static List<String> splitArtists(String artistName) {
        List<String> artists = new ArrayList<>();
        if (artistName == null || artistName.isBlank()) {
            return artists;
        }

        for (String artist : artistName.split("[/&、,，;；|]")) {
            String normalized = normalize(artist);
            if (!normalized.isBlank()) {
                artists.add(normalized);
            }
        }
        return artists;
    }

    private static int levenshteinDistance(String left, String right) {
        int[][] dp = new int[left.length() + 1][right.length() + 1];
        for (int i = 0; i <= left.length(); i++) {
            dp[i][0] = i;
        }
        for (int j = 0; j <= right.length(); j++) {
            dp[0][j] = j;
        }

        for (int i = 1; i <= left.length(); i++) {
            for (int j = 1; j <= right.length(); j++) {
                int cost = left.charAt(i - 1) == right.charAt(j - 1) ? 0 : 1;
                dp[i][j] = Math.min(
                        Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1),
                        dp[i - 1][j - 1] + cost
                );
            }
        }
        return dp[left.length()][right.length()];
    }

    private static boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}
