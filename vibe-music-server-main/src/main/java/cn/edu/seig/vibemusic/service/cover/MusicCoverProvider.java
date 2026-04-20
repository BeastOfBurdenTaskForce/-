package cn.edu.seig.vibemusic.service.cover;

import java.util.List;

public interface MusicCoverProvider {

    String getSource();

    List<CoverSearchCandidate> search(String songName, String artistName, String album);
}
