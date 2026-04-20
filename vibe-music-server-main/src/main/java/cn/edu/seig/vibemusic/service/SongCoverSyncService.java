package cn.edu.seig.vibemusic.service;

import cn.edu.seig.vibemusic.model.vo.SongCoverSyncItemVO;
import cn.edu.seig.vibemusic.model.vo.SongCoverSyncSummaryVO;
import cn.edu.seig.vibemusic.result.Result;

public interface SongCoverSyncService {

    Result<SongCoverSyncItemVO> syncSongCover(Long songId);

    Result<SongCoverSyncSummaryVO> syncMissingSongCovers(Integer limit);
}
