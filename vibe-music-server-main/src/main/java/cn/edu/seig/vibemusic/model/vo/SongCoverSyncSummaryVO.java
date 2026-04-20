package cn.edu.seig.vibemusic.model.vo;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class SongCoverSyncSummaryVO {
    private int total;
    private int successCount;
    private int failCount;
    private List<SongCoverSyncItemVO> items;
}
