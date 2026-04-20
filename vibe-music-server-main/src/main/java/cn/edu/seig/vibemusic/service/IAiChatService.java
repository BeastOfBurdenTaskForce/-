package cn.edu.seig.vibemusic.service;

import cn.edu.seig.vibemusic.model.dto.AiChatDTO;
import cn.edu.seig.vibemusic.model.vo.AiChatVO;
import cn.edu.seig.vibemusic.result.Result;
import jakarta.servlet.http.HttpServletRequest;

public interface IAiChatService {

    Result<AiChatVO> chat(AiChatDTO aiChatDTO, HttpServletRequest request);
}
