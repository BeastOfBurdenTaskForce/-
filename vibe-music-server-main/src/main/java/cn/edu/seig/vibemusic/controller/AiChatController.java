package cn.edu.seig.vibemusic.controller;

import cn.edu.seig.vibemusic.model.dto.AiChatDTO;
import cn.edu.seig.vibemusic.model.vo.AiChatVO;
import cn.edu.seig.vibemusic.result.Result;
import cn.edu.seig.vibemusic.service.IAiChatService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/ai")
public class AiChatController {

    @Autowired
    private IAiChatService aiChatService;

    @PostMapping("/chat")
    public Result<AiChatVO> chat(@RequestBody @Valid AiChatDTO aiChatDTO, HttpServletRequest request) {
        return aiChatService.chat(aiChatDTO, request);
    }
}
