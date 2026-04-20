package cn.edu.seig.vibemusic.model.vo;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SongCoverSyncItemVO {
    private Long songId;
    private String songName;
    private String artistName;
    private boolean success;
    private String source;
    private String coverUrl;
    private String message;
}
