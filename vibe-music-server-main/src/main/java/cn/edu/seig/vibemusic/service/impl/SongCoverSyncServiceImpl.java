package cn.edu.seig.vibemusic.service.impl;

import cn.edu.seig.vibemusic.constant.MessageConstant;
import cn.edu.seig.vibemusic.mapper.SongMapper;
import cn.edu.seig.vibemusic.model.vo.SongAdminVO;
import cn.edu.seig.vibemusic.model.vo.SongCoverSyncItemVO;
import cn.edu.seig.vibemusic.model.vo.SongCoverSyncSummaryVO;
import cn.edu.seig.vibemusic.result.Result;
import cn.edu.seig.vibemusic.service.ISongService;
import cn.edu.seig.vibemusic.service.SongCoverSyncService;
import cn.edu.seig.vibemusic.service.cover.CoverSearchCandidate;
import cn.edu.seig.vibemusic.service.cover.MusicCoverProvider;
import cn.edu.seig.vibemusic.service.cover.SongCoverMatcher;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
public class SongCoverSyncServiceImpl implements SongCoverSyncService {

    private static final double MIN_SCORE = 0.72D;
    private static final int DEFAULT_BATCH_LIMIT = 20;
    private static final int MAX_BATCH_LIMIT = 100;
    @Autowired
    private SongMapper songMapper;
    @Autowired
    private ISongService songService;
    @Autowired
    private List<MusicCoverProvider> musicCoverProviders;

    @Override
    public Result<SongCoverSyncItemVO> syncSongCover(Long songId) {
        SongAdminVO song = songMapper.getSongAdminById(songId);
        if (song == null) {
            return Result.error(MessageConstant.SONG + MessageConstant.NOT_FOUND);
        }

        SongCoverSyncItemVO item = syncSingleSong(song);
        if (!item.isSuccess()) {
            return Result.error(item.getMessage());
        }

        return Result.success("Auto sync song cover success", item);
    }

    @Override
    public Result<SongCoverSyncSummaryVO> syncMissingSongCovers(Integer limit) {
        int finalLimit = normalizeLimit(limit);
        List<SongAdminVO> songs = songMapper.getSongsMissingCover(finalLimit);
        if (songs.isEmpty()) {
            return Result.success("No missing song covers", SongCoverSyncSummaryVO.builder()
                    .total(0)
                    .successCount(0)
                    .failCount(0)
                    .items(List.of())
                    .build());
        }

        List<SongCoverSyncItemVO> items = new ArrayList<>();
        int successCount = 0;
        for (SongAdminVO song : songs) {
            SongCoverSyncItemVO item = syncSingleSong(song);
            items.add(item);
            if (item.isSuccess()) {
                successCount++;
            }
        }

        SongCoverSyncSummaryVO summary = SongCoverSyncSummaryVO.builder()
                .total(items.size())
                .successCount(successCount)
                .failCount(items.size() - successCount)
                .items(items)
                .build();
        return Result.success("Auto sync missing song covers finished", summary);
    }

    private SongCoverSyncItemVO syncSingleSong(SongAdminVO song) {
        CoverSearchCandidate bestCandidate = findBestCandidate(song);
        if (bestCandidate == null) {
            return buildFailedItem(song, "No qualified cover candidate found");
        }

        try {
            String storedUrl = bestCandidate.getImageUrl();
            Result updateResult = songService.updateSongCover(song.getSongId(), storedUrl);
            if (updateResult.getCode() != 0) {
                return buildFailedItem(song, updateResult.getMessage());
            }

            return SongCoverSyncItemVO.builder()
                    .songId(song.getSongId())
                    .songName(song.getSongName())
                    .artistName(song.getArtistName())
                    .success(true)
                    .source(bestCandidate.getSource())
                    .coverUrl(storedUrl)
                    .message("Cover synced")
                    .build();
        } catch (Exception e) {
            return buildFailedItem(song, "Sync cover failed: " + e.getMessage());
        }
    }

    private CoverSearchCandidate findBestCandidate(SongAdminVO song) {
        return musicCoverProviders.stream()
                .flatMap(provider -> provider.search(song.getSongName(), song.getArtistName(), song.getAlbum()).stream())
                .map(candidate -> new CandidateScore(candidate, SongCoverMatcher.score(
                        song.getSongName(),
                        song.getArtistName(),
                        song.getAlbum(),
                        candidate
                )))
                .filter(candidateScore -> candidateScore.score() >= MIN_SCORE)
                .max(Comparator.comparingDouble(CandidateScore::score))
                .map(CandidateScore::candidate)
                .orElse(null);
    }

    private int normalizeLimit(Integer limit) {
        if (limit == null || limit <= 0) {
            return DEFAULT_BATCH_LIMIT;
        }
        return Math.min(limit, MAX_BATCH_LIMIT);
    }

    private SongCoverSyncItemVO buildFailedItem(SongAdminVO song, String message) {
        return SongCoverSyncItemVO.builder()
                .songId(song.getSongId())
                .songName(song.getSongName())
                .artistName(song.getArtistName())
                .success(false)
                .message(message)
                .build();
    }

    private record CandidateScore(CoverSearchCandidate candidate, double score) {
    }
}
