package cn.edu.seig.vibemusic.service.cover;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CoverSearchCandidate {
    private String source;
    private String songName;
    private String artistName;
    private String album;
    private String imageUrl;
}
